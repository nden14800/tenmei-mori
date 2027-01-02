import { cn } from '@/lib/utils'
import { CircleCheck, TriangleAlert, CircleX, Wrench, CircleQuestionMark } from 'lucide-react'
import { Language, getTranslations } from '../i18n/translations'
import { type StatusLike } from '../lib/status'

interface MonitorStatusHeaderProps {
  overallStatus: StatusLike
  lastUpdate?: string
  language: Language
  /** 想定チェック間隔（分）。省略時は従来どおり表示し、古さ判定は10分を下限にする。 */
  checkIntervalMinutes?: number
}

export default function MonitorStatusHeader({
  overallStatus,
  lastUpdate,
  language,
  checkIntervalMinutes,
}: MonitorStatusHeaderProps) {
  const t = getTranslations(language)
  const locale = language === 'fr' ? 'fr-FR' : language === 'uk' ? 'uk-UA' : language === 'ja' ? 'ja-JP' : 'en-US'
  const isOperational = overallStatus === 'operational'
  const isMaintenance = overallStatus === 'maintenance'
  const isDegraded = overallStatus === 'degraded'
  const isDown = overallStatus === 'down'

  const title = isOperational
    ? t.allOperational
    : isMaintenance
      ? t.maintenance
    : isDegraded
      ? t.degraded
      : isDown
        ? t.notAllOperational
        : t.noData

  // Icône large par statut (modèle UptimeFlare : lecture immédiate du statut global)
  const StatusIcon = isOperational
    ? CircleCheck
    : isMaintenance
      ? Wrench
      : isDegraded
        ? TriangleAlert
        : isDown
          ? CircleX
          : CircleQuestionMark

  const lastUpdateMs = lastUpdate ? Date.parse(lastUpdate) : Number.NaN
  const elapsedMinutes = Number.isFinite(lastUpdateMs)
    ? Math.max(0, Math.round((Date.now() - lastUpdateMs) / 60_000))
    : null
  const expectedIntervalMinutes =
    typeof checkIntervalMinutes === 'number' && Number.isFinite(checkIntervalMinutes) && checkIntervalMinutes > 0
      ? checkIntervalMinutes
      : 1
  // 想定間隔の5倍と10分の大きい方を超えたら、古いデータとして警告する。
  const staleThresholdMinutes = Math.max(expectedIntervalMinutes * 5, 10)
  const isStale = elapsedMinutes !== null && elapsedMinutes > staleThresholdMinutes
  const elapsedLabel = elapsedMinutes === null
    ? null
    : language === 'ja'
      ? (elapsedMinutes === 0 ? '1分未満前' : `約${elapsedMinutes}分前`)
      : language === 'fr'
        ? (elapsedMinutes === 0 ? "il y a moins d'une minute" : `il y a environ ${elapsedMinutes} min`)
        : language === 'uk'
          ? (elapsedMinutes === 0 ? 'менше хвилини тому' : `приблизно ${elapsedMinutes} хв тому`)
          : (elapsedMinutes === 0 ? 'less than 1 min ago' : `about ${elapsedMinutes} min ago`)
  const staleLabel = language === 'ja'
    ? `データが古くなっています（想定間隔 ${expectedIntervalMinutes}分）`
    : language === 'fr'
      ? `Données anciennes (intervalle attendu : ${expectedIntervalMinutes} min)`
      : language === 'uk'
        ? `Дані застаріли (очікуваний інтервал: ${expectedIntervalMinutes} хв)`
        : `Data is stale (expected interval: ${expectedIntervalMinutes} min)`

  return (
    <div className={cn(
      "rounded-lg border p-5 shadow-sm sm:p-6",
      isOperational && "border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-950/20",
      isMaintenance && "border-blue-200 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/20",
      isDegraded && "border-yellow-200 dark:border-yellow-900 bg-yellow-50/60 dark:bg-yellow-950/20",
      isDown && "border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20",
      overallStatus === 'unknown' && "border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-900/40"
    )}>
      <div className="flex items-center gap-3 mb-2">
        <StatusIcon className={cn(
          "w-7 h-7 shrink-0",
          isOperational && "text-green-600 dark:text-green-500",
          isMaintenance && "text-blue-600 dark:text-blue-500",
          isDegraded && "text-yellow-600 dark:text-yellow-500",
          isDown && "text-red-600 dark:text-red-500",
          overallStatus === 'unknown' && "text-gray-400"
        )} />
        <h2 className={cn(
          "text-base sm:text-lg font-semibold",
          isOperational && "text-green-900 dark:text-green-100",
          isMaintenance && "text-blue-900 dark:text-blue-100",
          isDegraded && "text-yellow-900 dark:text-yellow-100",
          isDown && "text-red-900 dark:text-red-100",
          overallStatus === 'unknown' && "text-gray-900 dark:text-gray-100"
        )}>
          {title}
        </h2>
      </div>
      {lastUpdate && (
        <p className={cn(
          "text-xs sm:text-sm text-muted-foreground ml-10",
          isStale && "font-medium text-amber-700 dark:text-amber-400"
        )}>
          {t.lastChecked} {new Date(lastUpdate).toLocaleString(locale, {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
          {elapsedLabel && (language === 'ja' ? `（${elapsedLabel}）` : ` (${elapsedLabel})`)}
          {isStale && ` — ${staleLabel}`}
        </p>
      )}
    </div>
  )
}
