const fs=require('node:fs');
const HEALTH='status/public/health.json',HISTORY='status/health-history.json',PUBLIC_HISTORY='status/public/health-history.json',PUBLIC_SUMMARY='status/public/health-summary.json';
const retentionMs=90*24*60*60*1000;
const health=JSON.parse(fs.readFileSync(HEALTH,'utf8'));
let history;
try {
  history = JSON.parse(fs.readFileSync(HISTORY, 'utf8'));
} catch (error) {
  if (error && error.code === 'ENOENT') {
    console.warn('History file is missing; initializing an empty 90-day history.');
    history = { samples: [], incidents: [] };
  } else {
    throw error;
  }
}
if(!Array.isArray(history.samples))history.samples=[];
if(!Array.isArray(history.incidents))history.incidents=[];
const checkedAtMs = Date.parse(health.checkedAt);
if (!Number.isFinite(checkedAtMs)) throw new Error('health.json has an invalid checkedAt timestamp');
const at = new Date(checkedAtMs).toISOString();
const overall=health.overall?.state||'unknown';
// 新規sampleはcomponentsのstateだけを保存する。detail等の長い文字列を
// 毎回積むと履歴が肥大するため。既存samplesは書き換えない。
const components=Object.fromEntries(
  Object.entries(health.components||{}).map(([key,item])=>[key,{state:item?.state||'unknown'}])
);
const latest=history.samples[history.samples.length-1];
const fingerprint=value=>JSON.stringify({overall:value?.overall||'unknown',components:Object.fromEntries(Object.entries(value?.components||{}).map(([key,item])=>[key,item?.state||'unknown']).sort((a,b)=>a[0].localeCompare(b[0])))});
const currentSample={at,overall,components};
// Keep every scheduled observation so the browser-monitor timeline reflects checks,
// not only state transitions. The retention window bounds storage to 90 days.
history.samples = history.samples.filter(sample => sample.at !== at);
history.samples.push(currentSample);
const open=history.incidents.find(x=>x.status==='open');
const incidentState=['degraded','partial','outage','unknown'].includes(overall)?overall:null;
if(!incidentState){
  if(open){open.status='resolved';open.end=at;open.durationMinutes=Math.max(0,Math.round((Date.parse(at)-Date.parse(open.start))/60000));}
}else if(!open){
  const titles={degraded:'Degraded Performanceを検知',partial:'一部サービスの障害を検知',outage:'主要サービスの障害を検知',unknown:'監視状態を確認できません'};
  history.incidents.unshift({
    id:`incident-${at.replace(/[:.]/g,'-')}`,start:at,end:null,status:'open',severity:incidentState,
    title:titles[incidentState],detail:health.overall?.detail||'監視結果から異常を検知しました。'
  });
}
const cutoff=Date.now()-retentionMs;
history.samples=history.samples.filter(x=>Date.parse(x.at)>=cutoff);
history.incidents=history.incidents.filter(x=>Date.parse(x.start)>=cutoff);

// --- health-summary.json -------------------------------------------------
// StatusPageが60秒ごとに全量history（MB級）を取得しなくて済むよう、
// 月別・日別集計と直近48時間分だけを切り出した軽量summaryを生成する。
// status判定はStatusPageのmapBrowserOverallStatusと同じ規則:
// partialはcomponentsでdown/degradedを判定し、unknown/externalは除外する。
function mapBrowserOverallStatus(sampleOverall, sampleComponents) {
  switch (sampleOverall) {
    case 'operational':
      return 'operational';
    case 'maintenance':
      return 'maintenance';
    case 'degraded':
      return 'degraded';
    case 'partial': {
      const states = Object.values(sampleComponents || {}).map((component) => component?.state);
      if (states.some((state) => state === 'outage' || state === 'down')) return 'down';
      if (states.some((state) => state === 'partial' || state === 'degraded')) return 'degraded';
      return 'degraded';
    }
    case 'outage':
      return 'down';
    default:
      // 'unknown' と 'external'（対象外依存）は集計から除外する。
      return null;
  }
}

const tokyoFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
function tokyoPeriodAndDate(timestamp) {
  const ms = Date.parse(timestamp);
  if (!Number.isFinite(ms)) return null;
  const parts = tokyoFormatter.formatToParts(new Date(ms));
  const year = parts.find((part) => part.type === 'year')?.value;
  const month = parts.find((part) => part.type === 'month')?.value;
  const day = parts.find((part) => part.type === 'day')?.value;
  if (!year || !month || !day) return null;
  return { period: `${year}-${month}`, date: `${year}-${month}-${day}` };
}

const statusPriority = { operational: 1, maintenance: 2, degraded: 3, down: 4 };
const monthlyByPeriod = new Map();
const dailyByDate = new Map();
let latestSampleAt = null;
let latestSampleMs = Number.NEGATIVE_INFINITY;
for (const sample of history.samples) {
  const sampleMs = Date.parse(sample?.at);
  if (Number.isFinite(sampleMs) && sampleMs > latestSampleMs) {
    latestSampleMs = sampleMs;
    latestSampleAt = sample.at;
  }
  const status = mapBrowserOverallStatus(sample?.overall, sample?.components);
  if (!status) continue;
  const tokyo = tokyoPeriodAndDate(sample.at);
  if (!tokyo) continue;
  const monthly = monthlyByPeriod.get(tokyo.period) || {
    period: tokyo.period, checks: 0, operational: 0, degraded: 0, down: 0, maintenance: 0,
  };
  monthly.checks += 1;
  monthly[status] += 1;
  monthlyByPeriod.set(tokyo.period, monthly);
  const previousDaily = dailyByDate.get(tokyo.date);
  if (!previousDaily || statusPriority[status] > statusPriority[previousDaily]) {
    dailyByDate.set(tokyo.date, status);
  }
}

const recentCutoff = Date.now() - 48 * 60 * 60 * 1000;
const recentSamples = history.samples
  .filter((sample) => {
    const sampleMs = Date.parse(sample?.at);
    return Number.isFinite(sampleMs) && sampleMs >= recentCutoff;
  })
  .slice()
  .sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
  .map((sample) => ({
    at: sample.at,
    overall: sample.overall || 'unknown',
    components: Object.fromEntries(
      Object.entries(sample.components || {}).map(([key, item]) => [key, { state: item?.state || 'unknown' }])
    ),
  }));

const summary = {
  generatedAt: new Date().toISOString(),
  latestSampleAt,
  monthly: [...monthlyByPeriod.values()].sort((a, b) => a.period.localeCompare(b.period)),
  daily: [...dailyByDate.entries()]
    .map(([date, status]) => ({ date, status }))
    .sort((a, b) => a.date.localeCompare(b.date)),
  recentSamples,
};

const serialized=JSON.stringify(history,null,2)+'\n';
fs.writeFileSync(HISTORY,serialized);
fs.writeFileSync(PUBLIC_HISTORY,serialized);
fs.writeFileSync(PUBLIC_SUMMARY, JSON.stringify(summary, null, 2) + '\n');