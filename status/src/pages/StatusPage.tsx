import { useState, useEffect, useCallback, useRef } from 'react'
import { monitors } from '../data/monitors'
import { getActiveIncidents } from '../data/incidents'
import { getRefreshInterval } from '../config/env'
import MonitorStatusHeader from '../components/MonitorStatusHeader'
import MonitorStatusHeaderSkeleton from '../components/MonitorStatusHeaderSkeleton'
import MonitorCard from '../components/MonitorCard'
import MonitorCardSkeleton from '../components/MonitorCardSkeleton'
import Incident from '../components/Incident'
import MaintenanceNotice, { MaintenanceData } from '../components/MaintenanceNotice'
import BrowserHealthNotice from '../components/BrowserHealthNotice'
import Footer from '../components/Footer'
import Header from '../components/Header'
import { Language, detectLanguage, getTranslations } from '../i18n/translations'
import { getMonitorStatus, getOverallStatus, getWorstStatus, type MonitorStatus } from '../lib/status'
import { normalizeMonitorCollection } from '../lib/monitorData'
import { cn } from '@/lib/utils'

interface RecentCheck {
  t: string // timestamp ISO
  s: MonitorStatus // status
  rt?: number // response time (ms), optionnel
}

interface DailyHistoryPoint {
  date: string // YYYY-MM-DD
  status: MonitorStatus
}

interface MonitorData {
  operational: boolean
  status?: MonitorStatus | 'unknown'
  degraded?: boolean
  lastCheck: string
  responseTime?: number
  uptime?: number
  startDate?: string
  recentChecks?: RecentCheck[] // Last 24h of checks (for 1h/24h filters)
  dailyHistory?: DailyHistoryPoint[] // Daily history from KV (max 30 days)
}

interface KVMonitors {
  [key: string]: MonitorData
}

interface LongTermSummary {
  period: string
  monitorId?: string
  monitorName?: string
  checks: number
  operational: number
  degraded: number
  down: number
  maintenance: number
  uptime: number
}

interface BrowserHealthSample {
  at: string
  overall?: string
  components?: Record<string, { state?: string }>
}

interface BrowserHealthSummaryMonthly {
  period: string
  checks: number
  operational: number
  degraded: number
  down: number
  maintenance: number
}

interface BrowserHealthSummary {
  generatedAt?: string
  latestSampleAt?: string | null
  monthly: BrowserHealthSummaryMonthly[]
  daily: DailyHistoryPoint[]
  recentSamples: BrowserHealthSample[]
}

const MONTHLY_PAGE_SIZE = 12
const INCIDENT_PAGE_SIZE = 10

interface IncidentHistoryItem {
  id: string
  monitorId: string
  monitorName: string
  startedAt: string
  resolvedAt?: string
  durationSeconds?: number
  httpStatus?: number
  responseTime?: number
  failureReason?: string
  lastCheckedAt?: string
  recoveredHttpStatus?: number
  recoveredResponseTime?: number
}

function mapBrowserOverallStatus(
  overall?: string,
  components?: Record<string, { state?: string }>,
): MonitorStatus | undefined {
  switch (overall) {
    case 'operational':
      return 'operational'
    case 'maintenance':
      return 'maintenance'
    case 'degraded':
      // Degraded is a real observed status, not missing data. Keeping it in the
      // history lets yellow timeline bars advance beyond the current 0 min bar.
      return 'degraded'
    case 'partial': {
      // "partial" is a real failed/degraded observation, not missing history.
      // Preserve the severity from component checks so red outages and
      // yellow partial interactions appear in timeline and uptime history.
      const states = Object.values(components || {}).map((component) => component?.state)
      if (states.some((state) => state === 'outage' || state === 'down')) return 'down'
      if (states.some((state) => state === 'partial' || state === 'degraded')) return 'degraded'
      return 'degraded'
    }
    case 'unknown':
      return undefined
    case 'outage':
      return 'down'
    default:
      // "external" describes an out-of-scope dependency, not a failed check.
      return undefined
  }
}

function getTokyoDateKey(timestamp: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(timestamp))
  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value
  return year && month && day ? `${year}-${month}-${day}` : new Date(timestamp).toISOString().slice(0, 10)
}

export default function StatusPage() {
  const [kvMonitors, setKvMonitors] = useState<KVMonitors>({})
  const [activeMaintenances, setActiveMaintenances] = useState<MaintenanceData[]>([])
  const [lastUpdate, setLastUpdate] = useState<string>('')
  const [checkIntervalMinutes, setCheckIntervalMinutes] = useState<number>(1)
  const [incidentHistory, setIncidentHistory] = useState<IncidentHistoryItem[]>([])
  const [longTermHistory, setLongTermHistory] = useState<LongTermSummary[]>([])
  const [browserHealthSamples, setBrowserHealthSamples] = useState<BrowserHealthSample[]>([])
  const [browserHealthSummary, setBrowserHealthSummary] = useState<BrowserHealthSummary | null>(null)
  const [statusFetchFailed, setStatusFetchFailed] = useState(false)
  const [hasLoadedStatus, setHasLoadedStatus] = useState(false)
  const [showAllHistoryYears, setShowAllHistoryYears] = useState(false)
  const [visibleMonthlyCount, setVisibleMonthlyCount] = useState(MONTHLY_PAGE_SIZE)
  const [visibleIncidentCount, setVisibleIncidentCount] = useState(INCIDENT_PAGE_SIZE)
  const [selectedHistoryYear, setSelectedHistoryYear] = useState<string>('all')
  const [selectedHistoryMonitor, setSelectedHistoryMonitor] = useState<string>('all')
  const [expandedIncidentDetails, setExpandedIncidentDetails] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [browserHealthStatus, setBrowserHealthStatus] = useState<MonitorStatus | null>(null)
  const [browserHealthFresh, setBrowserHealthFresh] = useState(false)
  const [language, setLanguage] = useState<Language>('en')

  const t = getTranslations(language)
  const handleBrowserHealthStatus = useCallback((status: MonitorStatus | null, fresh: boolean) => {
    setBrowserHealthStatus(status)
    setBrowserHealthFresh(fresh)
  }, [])

  const lastUpdateRef = useRef('')
  useEffect(() => {
    lastUpdateRef.current = lastUpdate
  }, [lastUpdate])

  useEffect(() => {
    const detectedLang = detectLanguage()
    setLanguage(detectedLang)
  }, [])

  const fetchStatus = useCallback(async () => {
    const startTime = Date.now()

    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/monitors/status`)
      if (!response.ok) {
        throw new Error(`Monitor status HTTP ${response.status}`)
      }
      const data = await response.json()

      const elapsed = Date.now() - startTime
      const minDelay = 300

      if (elapsed < minDelay) {
        await new Promise(resolve => setTimeout(resolve, minDelay - elapsed))
      }

      setKvMonitors(normalizeMonitorCollection(data.monitors))
      setActiveMaintenances(data.maintenances || [])
      setLastUpdate(typeof data.lastUpdate === 'string' && Number.isFinite(Date.parse(data.lastUpdate)) ? data.lastUpdate : '')
      setCheckIntervalMinutes(data.checkIntervalMinutes || 1)
      setIncidentHistory(Array.isArray(data.incidentHistory) ? data.incidentHistory : [])
      setLongTermHistory(Array.isArray(data.longTermHistory) ? data.longTermHistory : [])
      setHasLoadedStatus(true)
      setStatusFetchFailed(false)
    } catch (error) {
      // 無言で古い表示を続けず、警告バナーで取得失敗を知らせる。
      console.error('Failed to fetch monitor status:', error)
      setStatusFetchFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStatus()
    const refreshInterval = getRefreshInterval()
    const interval = setInterval(fetchStatus, refreshInterval)
    return () => clearInterval(interval)
  }, [fetchStatus])

  useEffect(() => {
    let active = true
    const prefix = window.location.pathname.startsWith('/status') ? '/status' : ''
    const summaryUrl = `${prefix}/health-summary.json`
    const historyUrl = `${prefix}/health-history.json`
    const sanitizeSamples = (samples: Array<{ at?: string; overall?: string; components?: Record<string, { state?: string }> }> | undefined): BrowserHealthSample[] =>
      Array.isArray(samples)
        ? samples
            .filter((sample) => typeof sample.at === 'string' && Number.isFinite(Date.parse(sample.at)))
            .map((sample) => ({ at: sample.at!, overall: sample.overall, components: sample.components }))
        : []
    const loadBrowserHistory = async () => {
      // 軽量な集計済みsummaryを優先し、無い環境では従来の全量historyへ
      // フォールバックする。cacheはdefaultにしてETag再検証に任せ、
      // 60秒ごとの全量再取得を避ける。
      try {
        const response = await fetch(summaryUrl, { cache: 'default' })
        if (!response.ok) throw new Error(`Health summary HTTP ${response.status}`)
        const data = await response.json() as Partial<BrowserHealthSummary>
        if (!Array.isArray(data.monthly) || !Array.isArray(data.daily) || !Array.isArray(data.recentSamples)) {
          throw new Error('Health summary has an unexpected shape')
        }
        const monthly = data.monthly
          .filter((item) => typeof item?.period === 'string' && /^\d{4}-\d{2}$/.test(item.period))
          .map((item) => ({
            period: item.period,
            checks: Math.max(0, Number(item.checks) || 0),
            operational: Math.max(0, Number(item.operational) || 0),
            degraded: Math.max(0, Number(item.degraded) || 0),
            down: Math.max(0, Number(item.down) || 0),
            maintenance: Math.max(0, Number(item.maintenance) || 0),
          }))
        const daily = data.daily
          .filter((item) => typeof item?.date === 'string' && ['operational', 'maintenance', 'degraded', 'down'].includes(item.status))
          .map((item) => ({ date: item.date, status: item.status }))
        if (active) {
          setBrowserHealthSummary({
            generatedAt: typeof data.generatedAt === 'string' ? data.generatedAt : undefined,
            latestSampleAt: typeof data.latestSampleAt === 'string' ? data.latestSampleAt : null,
            monthly,
            daily,
            recentSamples: sanitizeSamples(data.recentSamples),
          })
          setBrowserHealthSamples([])
        }
        return
      } catch {
        // summaryが無い・壊れている環境では従来経路へ進む。
      }
      try {
        const response = await fetch(historyUrl, { cache: 'default' })
        if (!response.ok) return
        const data = await response.json() as { samples?: Array<{ at?: string; overall?: string; components?: Record<string, { state?: string }> }> }
        if (active) {
          setBrowserHealthSummary(null)
          setBrowserHealthSamples(sanitizeSamples(data.samples))
        }
      } catch {
        // Keep the normal uptime history available if browser history cannot be loaded.
      }
    }
    loadBrowserHistory()
    const interval = window.setInterval(loadBrowserHistory, 60_000)
    return () => { active = false; window.clearInterval(interval) }
  }, [])

  // 月別フィルタを変えたら表示件数を初期値へ戻す。
  useEffect(() => {
    setVisibleMonthlyCount(MONTHLY_PAGE_SIZE)
  }, [selectedHistoryYear, selectedHistoryMonitor])

  useEffect(() => {
    const STALE_MS = 60 * 1000
    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return
      const last = lastUpdateRef.current
      if (!last || Date.now() - new Date(last).getTime() > STALE_MS) {
        fetchStatus()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [fetchStatus])

  const handleLanguageChange = (newLang: Language) => {
    setLanguage(newLang)
    localStorage.setItem('language', newLang)
  }

  const monitorsInMaintenance = new Set(activeMaintenances.flatMap((maintenance) => maintenance.affectedServices))
  const fallbackTimestamp = lastUpdate || new Date().toISOString()
  // summary取得時は直近48時間分だけが手元にある。月別・日別は集計済み値を
  // 使い、直近表示はrecentSamplesから従来どおり組み立てる。
  const effectiveBrowserSamples = browserHealthSummary ? browserHealthSummary.recentSamples : browserHealthSamples
  const orderedBrowserSamples = [...effectiveBrowserSamples].sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
  const recognizedBrowserSamples: Array<{ at: string; overall?: string; components?: Record<string, { state?: string }>; status: MonitorStatus }> = orderedBrowserSamples.flatMap((sample) => {
    const status = mapBrowserOverallStatus(sample.overall, sample.components)
    return status ? [{ ...sample, status }] : []
  })
  const latestBrowserSample = recognizedBrowserSamples[recognizedBrowserSamples.length - 1]
  const browserRecentChecks: RecentCheck[] = recognizedBrowserSamples
    .filter((sample) => {
      const timestamp = Date.parse(sample.at)
      const now = Date.now()
      return timestamp >= now - 24 * 60 * 60 * 1000 && timestamp <= now
    })
    .map((sample) => ({ t: sample.at, s: sample.status }))
  const browserDailyHistory = browserHealthSummary
    ? Object.values(browserHealthSummary.daily.reduce<Record<string, DailyHistoryPoint>>((acc, day) => {
        const previous = acc[day.date]
        acc[day.date] = previous ? { date: day.date, status: getWorstStatus(previous.status, day.status) } : { date: day.date, status: day.status }
        return acc
      }, {})).sort((a, b) => a.date.localeCompare(b.date))
    : Object.values(recognizedBrowserSamples.reduce<Record<string, DailyHistoryPoint>>((acc, sample) => {
        const date = getTokyoDateKey(sample.at)
        const previous = acc[date]
        acc[date] = previous ? { date, status: getWorstStatus(previous.status, sample.status) } : { date, status: sample.status }
        return acc
      }, {})).sort((a, b) => a.date.localeCompare(b.date))

  // Ignore legacy combined totals: their checks cannot be attributed to a monitor.
  // Keep only the most complete cumulative snapshot for each monitor/month.
  const perMonitorLongTermHistory = Object.values(longTermHistory
    .filter((item) => typeof item.monitorId === 'string' && typeof item.monitorName === 'string')
    .reduce<Record<string, LongTermSummary>>((acc, item) => {
      const key = `${item.monitorId}:${item.period}`
      const countFor = (entry: LongTermSummary) =>
        Math.max(0, Number(entry.operational) || 0) +
        Math.max(0, Number(entry.degraded) || 0) +
        Math.max(0, Number(entry.down) || 0) +
        Math.max(0, Number(entry.maintenance) || 0)
      const current = acc[key]
      if (!current || countFor(item) >= countFor(current)) {
        const checks = countFor(item)
        const operational = Math.max(0, Number(item.operational) || 0)
        const degraded = Math.max(0, Number(item.degraded) || 0)
        const down = Math.max(0, Number(item.down) || 0)
        const maintenance = Math.max(0, Number(item.maintenance) || 0)
        acc[key] = { ...item, checks, operational, degraded, down, maintenance,
          uptime: checks > 0 ? ((operational + maintenance) / checks) * 100 : 100 }
      }
      return acc
    }, {}))

  // Browser observations belong to the existing public-site monitor, not a new row.
  // summaryのmonthlyは全量samplesから集計済みのため、そのまま月別・年別に使う。
  const browserHistorySummaries: LongTermSummary[] = browserHealthSummary
    ? browserHealthSummary.monthly.map((item) => ({
        period: item.period,
        monitorId: 'tenmei-mori',
        monitorName: language === 'ja' ? '運勢・天命乃杜' : 'Tenmei no Mori public website',
        checks: item.checks,
        operational: item.operational,
        degraded: item.degraded,
        down: item.down,
        maintenance: item.maintenance,
        uptime: item.checks > 0 ? ((item.operational + item.maintenance) / item.checks) * 100 : 100,
      }))
    : Object.values(recognizedBrowserSamples.reduce<Record<string, LongTermSummary>>((acc, sample) => {
    const dateParts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit' }).formatToParts(new Date(sample.at))
    const yearPart = dateParts.find((part) => part.type === 'year')?.value
    const monthPart = dateParts.find((part) => part.type === 'month')?.value
    if (!yearPart || !monthPart) return acc
    const period = `${yearPart}-${monthPart}`
    const item = acc[period] || {
      period, monitorId: 'tenmei-mori',
      monitorName: language === 'ja' ? '運勢・天命乃杜' : 'Tenmei no Mori public website',
      checks: 0, operational: 0, degraded: 0, down: 0, maintenance: 0, uptime: 100,
    }
    item.checks += 1
    item[sample.status] += 1
    item.uptime = item.checks > 0 ? (item.operational + item.maintenance) / item.checks * 100 : 100
    acc[period] = item
    return acc
  }, {}))

  const historyForDisplay = Object.values(
    [...perMonitorLongTermHistory, ...browserHistorySummaries].reduce<Record<string, LongTermSummary>>((acc, item) => {
      if (!item.monitorId || !item.monitorName) return acc
      const key = `${item.monitorId}:${item.period}`
      const current = acc[key]
      if (!current) { acc[key] = { ...item }; return acc }
      const checks = current.checks + item.checks
      const operational = current.operational + item.operational
      const degraded = current.degraded + item.degraded
      const down = current.down + item.down
      const maintenance = current.maintenance + item.maintenance
      acc[key] = { ...current, checks, operational, degraded, down, maintenance,
        uptime: checks > 0 ? ((operational + maintenance) / checks) * 100 : 100 }
      return acc
    }, {})
  ).sort((a, b) => b.period.localeCompare(a.period) || (a.monitorName || '').localeCompare(b.monitorName || ''))

  const yearlyHistoryForDisplay: Array<LongTermSummary & { year: string; monitorId: string; monitorName: string }> = Object.values(
    historyForDisplay.reduce<Record<string, LongTermSummary & { year: string; monitorId: string; monitorName: string }>>((acc, item) => {
      if (!item.monitorId || !item.monitorName) return acc
      const year = item.period.slice(0, 4)
      const key = `${item.monitorId}:${year}`
      const current = acc[key] || { period: year, year, monitorId: item.monitorId, monitorName: item.monitorName,
        checks: 0, operational: 0, degraded: 0, down: 0, maintenance: 0, uptime: 100 }
      const checks = current.checks + item.checks
      const operational = current.operational + item.operational
      const degraded = current.degraded + item.degraded
      const down = current.down + item.down
      const maintenance = current.maintenance + item.maintenance
      acc[key] = { ...current, checks, operational, degraded, down, maintenance,
        uptime: checks > 0 ? ((operational + maintenance) / checks) * 100 : 100 }
      return acc
    }, {})
  ).sort((a, b) => b.year.localeCompare(a.year) || a.monitorName.localeCompare(b.monitorName))
  const availableHistoryYears = [...new Set(yearlyHistoryForDisplay.map((item) => item.year))].sort((a, b) => b.localeCompare(a))

  // 全件描画でページが無限に伸びないよう、初期表示に上限を付ける。
  // 年別は最新年のカードのみ、月別は12件ずつ、過去の障害は10件ずつ開く。
  const latestHistoryYear = availableHistoryYears[0]
  const visibleYearlyHistory = showAllHistoryYears
    ? yearlyHistoryForDisplay
    : yearlyHistoryForDisplay.filter((item) => item.year === latestHistoryYear)
  const filteredMonthlyHistory = historyForDisplay
    .filter((item) => (selectedHistoryYear === 'all' || item.period.startsWith(selectedHistoryYear)) && (selectedHistoryMonitor === 'all' || item.monitorId === selectedHistoryMonitor))
    .slice()
    .sort((a, b) => b.period.localeCompare(a.period))
  const visibleMonthlyHistory = filteredMonthlyHistory.slice(0, visibleMonthlyCount)
  const visibleIncidentHistory = incidentHistory.slice(0, visibleIncidentCount)
  const showMoreButtonClass = 'inline-flex min-h-12 items-center justify-center rounded-lg border border-border bg-card px-5 py-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:border-foreground/30 hover:bg-muted/50'

  const getDisplayMonitorData = (monitorId: string): MonitorData | undefined => {
    const monitorData = kvMonitors[monitorId]
    if (monitorsInMaintenance.has(monitorId)) {
      return { ...(monitorData || {}), operational: false, status: 'maintenance', lastCheck: monitorData?.lastCheck || fallbackTimestamp }
    }
    if (monitorId !== 'tenmei-mori') return monitorData

    // Do not let an old HTTP check pin the current row to "degraded" forever.
    // The browser monitor is independently refreshed; an HTTP status is combined with it
    // only while that HTTP observation is still recent.
    const httpCheckAt = monitorData?.lastCheck ? Date.parse(monitorData.lastCheck) : Number.NaN
    const httpFresh = Number.isFinite(httpCheckAt) &&
      Date.now() - httpCheckAt >= -60_000 &&
      Date.now() - httpCheckAt <= Math.max(5, checkIntervalMinutes * 3) * 60 * 1000
    const httpStatus = httpFresh ? getMonitorStatus(monitorData) : 'unknown'
    // If the browser snapshot is stale, the full user journey is unconfirmed.
    let status: MonitorStatus | 'unknown' = 'unknown'
    if (browserHealthFresh && browserHealthStatus) {
      status = httpStatus === 'unknown' ? browserHealthStatus : getWorstStatus(httpStatus, browserHealthStatus)
    }

    const recentCheckMap = new Map<string, RecentCheck>()
    for (const check of [...(monitorData?.recentChecks || []), ...browserRecentChecks]) {
      if (Number.isFinite(Date.parse(check.t))) recentCheckMap.set(`${check.t}:${check.s}`, check)
    }
    const recentChecks = [...recentCheckMap.values()].sort((a, b) => Date.parse(a.t) - Date.parse(b.t))
    const dailyMap = new Map<string, DailyHistoryPoint>()
    for (const day of monitorData?.dailyHistory || []) dailyMap.set(day.date, day)
    for (const day of browserDailyHistory) {
      const previous = dailyMap.get(day.date)
      dailyMap.set(day.date, previous ? { ...previous, status: getWorstStatus(previous.status, day.status) } : day)
    }
    const dailyHistory = [...dailyMap.values()].sort((a, b) => a.date.localeCompare(b.date))
    if (!monitorData && status === 'unknown') return undefined
    return {
      ...(monitorData || {}),
      operational: status === 'operational', status,
      lastCheck: monitorData?.lastCheck || (browserHealthFresh ? latestBrowserSample?.at : undefined) || fallbackTimestamp,
      recentChecks, dailyHistory,
      startDate: monitorData?.startDate || recognizedBrowserSamples[0]?.at,
    }
  }

  const knownStatuses = monitors
    .map((monitor) => getMonitorStatus(getDisplayMonitorData(monitor.id)))
    .filter((status): status is MonitorStatus => status !== 'unknown')
  const configuredStatus = getOverallStatus(knownStatuses)
  // When the browser snapshot is stale, valid HTTP/API checks still exist.
  // Show degraded rather than "no data"; the separate stale notice explains what's unconfirmed.
  const overallStatus = (!browserHealthFresh || !browserHealthStatus) && configuredStatus === 'operational'
    ? 'degraded'
    : configuredStatus
  const activeIncidents = getActiveIncidents()
  const formatIncidentDate = (value: string) => new Date(value).toLocaleString(
    language === 'ja' ? 'ja-JP' : 'en-US',
    { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
  )
  const formatIncidentDuration = (seconds?: number) => {
    if (typeof seconds !== 'number') return t.incidentOngoing
    if (seconds < 60) return language === 'ja' ? `${seconds}秒` : `${seconds}s`
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return language === 'ja' ? `${minutes}分` : `${minutes} min`
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    return language === 'ja'
      ? `${hours}時間${remainingMinutes ? ` ${remainingMinutes}分` : ''}`
      : `${hours}h${remainingMinutes ? ` ${remainingMinutes}m` : ''}`
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header language={language} onLanguageChange={handleLanguageChange} />

      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-12">
          <div className="mb-8">
            {loading ? (
              <MonitorStatusHeaderSkeleton />
            ) : (
              <MonitorStatusHeader
                overallStatus={overallStatus}
                lastUpdate={lastUpdate}
                language={language}
                checkIntervalMinutes={checkIntervalMinutes}
              />
            )}
          </div>

          <BrowserHealthNotice language={language} onStatusChange={handleBrowserHealthStatus} />

          {!loading && statusFetchFailed && (
            <section role="alert" aria-live="polite" className="mb-8 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-sm dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100 sm:p-5">
              <h2 className="font-semibold">
                {language === 'ja' ? '最新のステータスを取得できませんでした' : 'The latest status could not be loaded'}
              </h2>
              <p className="mt-1 text-sm opacity-90">
                {hasLoadedStatus
                  ? (language === 'ja'
                      ? '前回取得したデータを表示しています。自動で再取得を試みます。'
                      : 'Showing the data from the last successful load. Retrying automatically.')
                  : (language === 'ja'
                      ? '初回の取得に失敗しました。自動で再取得を試みます。'
                      : 'The first load failed. Retrying automatically.')}
              </p>
            </section>
          )}

          {!loading && activeMaintenances.length > 0 && (
            <div className="mb-8 space-y-4">
              {activeMaintenances.map((maintenance) => (
                <MaintenanceNotice key={maintenance.id} maintenance={maintenance} language={language} />
              ))}
            </div>
          )}

          {!loading && activeIncidents.length > 0 && (
            <div className="mb-8 space-y-4">
              {activeIncidents.map((incident) => (
                <Incident key={incident.id} incident={incident} language={language} />
              ))}
            </div>
          )}

          <div className="mb-8">
            <h2 className="status-section-heading mb-5 text-lg font-semibold text-foreground sm:text-xl">
              {t.uptimeTitle}
            </h2>

            <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
              {loading ? (
                <>
                  {monitors.map((monitor) => (
                    <MonitorCardSkeleton key={monitor.id} />
                  ))}
                </>
              ) : (
                <>
                  {monitors.map((monitor) => (
                    <MonitorCard
                      key={monitor.id}
                      monitor={monitor}
                      data={getDisplayMonitorData(monitor.id)}
                      language={language}
                      checkIntervalMinutes={checkIntervalMinutes}
                    />
                  ))}
                </>
              )}
            </div>
          </div>

          <section className="mb-8">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="status-section-heading text-lg font-semibold text-foreground">{language === 'ja' ? '年別稼働履歴' : 'Yearly uptime history'}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{language === 'ja' ? 'カードを押すと、対象サービス・年で月別履歴を絞り込んで移動します。' : 'Select a card to filter monthly history by monitor and year.'}</p>
              </div>
              <span className="text-xs text-muted-foreground">
                {availableHistoryYears.length} {language === 'ja' ? '年分' : 'years'}
                {'・'}
                {language === 'ja' ? `全${yearlyHistoryForDisplay.length}件中${visibleYearlyHistory.length}件表示` : `Showing ${visibleYearlyHistory.length} of ${yearlyHistoryForDisplay.length}`}
              </span>
            </div>
            {yearlyHistoryForDisplay.length > 0 ? (
              <>
              <div className="grid gap-3 sm:grid-cols-2">
                {visibleYearlyHistory.map((item) => {
                  const isSelected = selectedHistoryYear === item.year && selectedHistoryMonitor === item.monitorId
                  const yearMonths = historyForDisplay.filter((month) => month.monitorId === item.monitorId && month.period.startsWith(item.year))
                  const totalDown = yearMonths.reduce((sum, month) => sum + month.down, 0)
                  const totalOperational = yearMonths.reduce((sum, month) => sum + month.operational, 0)
                  const totalDegraded = yearMonths.reduce((sum, month) => sum + month.degraded, 0)
                  const totalMaintenance = yearMonths.reduce((sum, month) => sum + month.maintenance, 0)
                  return (
                    <button
                      key={`${item.monitorId}-${item.year}`}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setSelectedHistoryYear('all')
                          setSelectedHistoryMonitor('all')
                        } else {
                          setSelectedHistoryYear(item.year)
                          setSelectedHistoryMonitor(item.monitorId)
                          document.getElementById('monthly-uptime-history')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                        }
                      }}
                      aria-pressed={isSelected}
                      className={cn(
                        "rounded-xl border bg-card p-4 text-left shadow-sm transition-colors sm:p-5",
                        isSelected ? "border-foreground/50 ring-1 ring-foreground/20" : "border-border hover:border-foreground/30"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-base font-semibold text-foreground">{item.year}</span>
                          <p className="mt-1 text-sm font-medium text-muted-foreground">{item.monitorName}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{yearMonths.length} {language === 'ja' ? 'か月の記録' : 'months recorded'}</p>
                        </div>
                        <span className="text-lg font-semibold tabular-nums text-foreground">{item.uptime.toFixed(2)}%</span>
                      </div>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted" aria-label={language === 'ja' ? '年別稼働率' : 'Yearly uptime'}>
                        <div className="h-full rounded-full bg-green-500 transition-[width]" style={{ width: `${Math.max(0, Math.min(100, item.uptime))}%` }} />
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span>{language === 'ja' ? `${item.checks.toLocaleString()} 回確認` : `${item.checks.toLocaleString()} checks`}</span>
                        <span className="text-green-700 dark:text-green-400">{language === 'ja' ? `正常 ${totalOperational}` : `Up ${totalOperational}`}</span>
                        {totalDegraded > 0 && <span className="text-yellow-700 dark:text-yellow-400">{language === 'ja' ? `低下 ${totalDegraded}` : `Degraded ${totalDegraded}`}</span>}
                        {totalMaintenance > 0 && <span className="text-blue-700 dark:text-blue-400">{language === 'ja' ? `保守 ${totalMaintenance}` : `Maintenance ${totalMaintenance}`}</span>}
                        <span className="text-red-700 dark:text-red-400">{language === 'ja' ? `停止 ${totalDown}` : `Down ${totalDown}`}</span>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs font-medium">
                        <span className="text-muted-foreground">{isSelected ? (language === 'ja' ? 'この条件で絞り込み中' : 'Filter active') : (language === 'ja' ? 'この対象・年で絞り込む' : 'Filter by this monitor and year')}</span>
                        <span className="text-foreground">{isSelected ? '✓' : '→'}</span>
                      </div>
                    </button>
                  )
                })}
              </div>
              {availableHistoryYears.length > 1 && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-muted-foreground">
                    {language === 'ja' ? `全${yearlyHistoryForDisplay.length}件中${visibleYearlyHistory.length}件表示` : `Showing ${visibleYearlyHistory.length} of ${yearlyHistoryForDisplay.length}`}
                  </span>
                  <button
                    type="button"
                    aria-expanded={showAllHistoryYears}
                    onClick={() => setShowAllHistoryYears((current) => !current)}
                    className={showMoreButtonClass}
                  >
                    {showAllHistoryYears
                      ? (language === 'ja' ? '折りたたむ' : 'Show fewer years')
                      : (language === 'ja' ? 'すべての年を表示' : 'Show all years')}
                  </button>
                </div>
              )}
              </>
            ) : (
              <div className="rounded-xl border border-border bg-card px-4 py-5 text-sm text-muted-foreground sm:px-6">
                {language === 'ja' ? '年別履歴はまだありません。監視結果が保存されると、ここに集計されます。' : 'No yearly history yet. Saved monitoring results will be summarized here.'}
              </div>
            )}
          </section>

          <section id="monthly-uptime-history" className="mb-8 scroll-mt-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="status-section-heading text-lg font-semibold text-foreground">{language === 'ja' ? '月別稼働履歴' : 'Monthly uptime history'}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{language === 'ja' ? 'HTTP応答と実ブラウザでの操作確認を、実際の確認回数ベースで集計します。未確認の時間を推定で補完しません。' : 'HTTP responses and real-browser interaction checks are counted as observed checks; periods without data are not inferred.'}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="history-monitor-filter" className="text-xs text-muted-foreground">{language === 'ja' ? '監視対象' : 'Monitor'}</label>
                <select
                  id="history-monitor-filter"
                  value={selectedHistoryMonitor}
                  onChange={(event) => setSelectedHistoryMonitor(event.target.value)}
                  className="min-h-12 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground shadow-sm"
                >
                  <option value="all">{language === 'ja' ? 'すべての監視対象' : 'All monitors'}</option>
                  {monitors.map((monitor) => <option key={monitor.id} value={monitor.id}>{monitor.name}</option>)}
                </select>
                <label htmlFor="history-year-filter" className="text-xs text-muted-foreground">{language === 'ja' ? '表示する年' : 'Year'}</label>
                <select
                  id="history-year-filter"
                  value={selectedHistoryYear}
                  onChange={(event) => setSelectedHistoryYear(event.target.value)}
                  className="min-h-12 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground shadow-sm"
                >
                  <option value="all">{language === 'ja' ? 'すべて' : 'All years'}</option>
                  {availableHistoryYears.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </div>
            </div>
            {historyForDisplay.length > 0 ? (
              <div className="space-y-3">
                {visibleMonthlyHistory.map((item) => {
                    const total = Math.max(0, item.checks)
                    const segments = [
                      { key: 'operational', label: language === 'ja' ? '正常' : 'Operational', value: item.operational, color: 'bg-green-500', text: 'text-green-700 dark:text-green-400' },
                      { key: 'degraded', label: language === 'ja' ? '低下' : 'Degraded', value: item.degraded, color: 'bg-yellow-500', text: 'text-yellow-700 dark:text-yellow-400' },
                      { key: 'down', label: language === 'ja' ? '停止' : 'Down', value: item.down, color: 'bg-red-500', text: 'text-red-700 dark:text-red-400' },
                      { key: 'maintenance', label: language === 'ja' ? '保守' : 'Maintenance', value: item.maintenance, color: 'bg-blue-500', text: 'text-blue-700 dark:text-blue-400' },
                    ]
                    return (
                      <article key={`${item.monitorId}-${item.period}`} className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold text-foreground">{item.period}</h3>
                            <p className="mt-1 text-sm text-muted-foreground">{item.monitorName}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{item.checks.toLocaleString()} {language === 'ja' ? '回の監視チェック' : 'monitoring checks'}</p>
                          </div>
                          <div className="text-right">
                            <div className="text-xl font-semibold tabular-nums text-foreground">{item.uptime.toFixed(2)}%</div>
                            <div className="text-xs text-muted-foreground">{language === 'ja' ? '稼働率' : 'Uptime'}</div>
                          </div>
                        </div>
                        <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-muted" role="img" aria-label={segments.map((segment) => `${segment.label}: ${segment.value}`).join(', ')}>
                          {segments.map((segment) => segment.value > 0 && (
                            <div key={segment.key} className={cn(segment.color, "h-full")} style={{ width: `${total > 0 ? segment.value / total * 100 : 0}%` }} title={`${segment.label}: ${segment.value}`} />
                          ))}
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {segments.map((segment) => (
                            <div key={segment.key} className="rounded-lg bg-muted/50 px-3 py-2">
                              <div className={cn("text-xs", segment.text)}>{segment.label}</div>
                              <div className="mt-1 font-semibold tabular-nums text-foreground">{segment.value.toLocaleString()}</div>
                              <div className="text-[11px] text-muted-foreground">{total > 0 ? `${(segment.value / total * 100).toFixed(2)}%` : '—'}</div>
                            </div>
                          ))}
                        </div>
                      </article>
                    )
                  })}
                {filteredMonthlyHistory.length === 0 && (
                  <div className="rounded-xl border border-border bg-card px-4 py-5 text-sm text-muted-foreground">
                    {language === 'ja' ? 'この年の月別履歴はありません。' : 'No monthly history is available for this year.'}
                  </div>
                )}
                {filteredMonthlyHistory.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="text-xs text-muted-foreground">
                      {language === 'ja' ? `全${filteredMonthlyHistory.length}件中${visibleMonthlyHistory.length}件表示` : `Showing ${visibleMonthlyHistory.length} of ${filteredMonthlyHistory.length}`}
                    </span>
                    {visibleMonthlyHistory.length < filteredMonthlyHistory.length && (
                      <button
                        type="button"
                        onClick={() => setVisibleMonthlyCount((current) => current + MONTHLY_PAGE_SIZE)}
                        className={showMoreButtonClass}
                      >
                        {language === 'ja' ? 'さらに表示' : 'Show more'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-card px-4 py-5 text-sm text-muted-foreground sm:px-6">
                {language === 'ja' ? '監視対象ごとの月別履歴は、修正後のチェック結果が蓄積されると表示されます。過去の合算データは正確に分割できないため、誤解を招かないよう除外しています。' : 'Per-monitor monthly history will appear as new checks are collected. Older combined totals are excluded because they cannot be accurately split by monitor.'}
              </div>
            )}
          </section>

          <section className="mb-8">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 className="status-section-heading text-lg font-semibold text-foreground">{t.incidentHistoryTitle}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t.incidentHistoryDescription}</p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {incidentHistory.length} {t.incidentCountLabel}
                {'・'}
                {language === 'ja' ? `全${incidentHistory.length}件中${visibleIncidentHistory.length}件表示` : `Showing ${visibleIncidentHistory.length} of ${incidentHistory.length}`}
              </span>
            </div>
            {incidentHistory.length > 0 ? (
              <>
              <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
                {visibleIncidentHistory.map((incident) => (
                  <article key={incident.id} className="relative overflow-hidden border-b border-border px-4 py-4 last:border-0 sm:px-5">
                    <div className={cn("absolute inset-y-0 left-0 w-1", incident.resolvedAt ? "bg-green-500" : "bg-red-500")} />
                    <div className="pl-2">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className={cn("h-2.5 w-2.5 rounded-full", incident.resolvedAt ? "bg-green-500" : "bg-red-500")} />
                          <h3 className="font-semibold text-foreground">{incident.monitorName}</h3>
                        </div>
                        <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", incident.resolvedAt ? "bg-green-500/10 text-green-700 dark:text-green-400" : "bg-red-500/10 text-red-700 dark:text-red-400")}>
                          {incident.resolvedAt ? t.incidentResolved : t.incidentOngoing}
                        </span>
                      </div>
                      <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-3">
                        <span>{t.incidentStarted}: {formatIncidentDate(incident.startedAt)}</span>
                        <span>{incident.resolvedAt ? t.incidentResolvedAt + ': ' + formatIncidentDate(incident.resolvedAt) : t.incidentStillDown}</span>
                        <span>{t.incidentDuration}: {formatIncidentDuration(incident.durationSeconds)}</span>
                      </div>
                      <div className="mt-4">
                        <button
                          type="button"
                          aria-expanded={Boolean(expandedIncidentDetails[incident.id])}
                          onClick={() => setExpandedIncidentDetails((current) => ({ ...current, [incident.id]: !current[incident.id] }))}
                          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                        >
                          {expandedIncidentDetails[incident.id]
                            ? (language === 'ja' ? '詳細を閉じる' : 'Hide details')
                            : (language === 'ja' ? '障害の詳細を表示' : 'Show incident details')}
                          <span aria-hidden="true">{expandedIncidentDetails[incident.id] ? '−' : '+'}</span>
                        </button>
                        {expandedIncidentDetails[incident.id] && (
                          <div className="mt-3 rounded-xl border border-border bg-muted/30 p-3 sm:p-4">
                            <h4 className="text-sm font-semibold text-foreground">{language === 'ja' ? '監視診断情報' : 'Monitoring diagnostics'}</h4>
                            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                              <div>
                                <dt className="text-xs text-muted-foreground">{language === 'ja' ? '障害の原因・応答内容' : 'Failure reason'}</dt>
                                <dd className="mt-1 break-words text-sm text-foreground">{incident.failureReason || (language === 'ja' ? 'この障害は詳細情報の記録開始前に発生したため、原因は保存されていません。' : 'Diagnostic details were not recorded for this older incident.')}</dd>
                              </div>
                              <div>
                                <dt className="text-xs text-muted-foreground">{language === 'ja' ? '障害発生時の HTTP ステータス' : 'HTTP status at outage'}</dt>
                                <dd className="mt-1 text-sm font-medium tabular-nums text-foreground">{typeof incident.httpStatus === 'number' ? incident.httpStatus : '—'}</dd>
                              </div>
                              <div>
                                <dt className="text-xs text-muted-foreground">{language === 'ja' ? '障害時の応答時間' : 'Response time during outage'}</dt>
                                <dd className="mt-1 text-sm font-medium tabular-nums text-foreground">{typeof incident.responseTime === 'number' ? `${incident.responseTime} ms` : '—'}</dd>
                              </div>
                              <div>
                                <dt className="text-xs text-muted-foreground">{language === 'ja' ? '最終確認時刻' : 'Last check'}</dt>
                                <dd className="mt-1 text-sm text-foreground">{incident.lastCheckedAt ? formatIncidentDate(incident.lastCheckedAt) : '—'}</dd>
                              </div>
                              {incident.resolvedAt && (
                                <>
                                  <div>
                                    <dt className="text-xs text-muted-foreground">{language === 'ja' ? '復旧確認時の HTTP ステータス' : 'HTTP status on recovery'}</dt>
                                    <dd className="mt-1 text-sm font-medium tabular-nums text-foreground">{typeof incident.recoveredHttpStatus === 'number' ? incident.recoveredHttpStatus : '—'}</dd>
                                  </div>
                                  <div>
                                    <dt className="text-xs text-muted-foreground">{language === 'ja' ? '復旧確認時の応答時間' : 'Response time on recovery'}</dt>
                                    <dd className="mt-1 text-sm font-medium tabular-nums text-foreground">{typeof incident.recoveredResponseTime === 'number' ? `${incident.recoveredResponseTime} ms` : '—'}</dd>
                                  </div>
                                </>
                              )}
                            </dl>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">
                  {language === 'ja' ? `全${incidentHistory.length}件中${visibleIncidentHistory.length}件表示` : `Showing ${visibleIncidentHistory.length} of ${incidentHistory.length}`}
                </span>
                {visibleIncidentHistory.length < incidentHistory.length && (
                  <button
                    type="button"
                    onClick={() => setVisibleIncidentCount((current) => current + INCIDENT_PAGE_SIZE)}
                    className={showMoreButtonClass}
                  >
                    {language === 'ja' ? 'さらに表示' : 'Show more'}
                  </button>
                )}
              </div>
              </>
            ) : (
              <div className="rounded-lg border border-border bg-card px-4 py-5 text-sm text-muted-foreground sm:px-6">
                {language === 'ja' ? '記録されている障害はまだありません。今後発生したダウンはここに保存されます。' : 'No incidents have been recorded yet. Future outages will be saved here.'}
              </div>
            )}
          </section>

          <div className="mt-8 border-t border-border pt-6 sm:mt-10">
            <h3 className="status-section-heading mb-2 text-base font-semibold text-foreground">
              {t.aboutTitle}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t.aboutDescription}
              <a
                href="https://github.com/UptimeWorker/UptimeWorker"
                className="text-foreground hover:underline font-medium"
                target="_blank"
                rel="noopener noreferrer"
              >
                UptimeWorker
              </a>
            </p>
          </div>
        </div>
      </main>

      <Footer language={language} />
    </div>
  )
}
