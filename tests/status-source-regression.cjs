const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const cron = read('status/functions/api/cron/check.ts');
const failsafe = read('.github/workflows/status-cron-failsafe.yml');
const vite = read('status/vite.config.ts');
const statusPage = read('status/src/pages/StatusPage.tsx');
const browserHealthNotice = read('status/src/components/BrowserHealthNotice.tsx');
const monitorStatusHeader = read('status/src/components/MonitorStatusHeader.tsx');
const publishHealthHistory = read('tests/publish-health-history.cjs');
const statusIndexHtml = read('status/index.html');
const statusIndexCss = read('status/src/index.css');
const jaLocale = read('status/src/i18n/locales/ja.ts');
const enLocale = read('status/src/i18n/locales/en.ts');
const packageJson = JSON.parse(read('status/package.json'));
const statusApi = read('status/functions/api/monitors/status.ts');
const mcpServer = read('workers/tenmei-mori-mcp.js');
const packageLock = JSON.parse(read('status/package-lock.json'));

assert.doesNotMatch(cron, /tenmei-mori-github-failsafe-v1/, 'A public hard-coded failsafe token must never be accepted.');
const authSection = cron.slice(cron.indexOf('const isPrimaryAuthorized'), cron.indexOf('if (!isPrimaryAuthorized'));
assert.doesNotMatch(authSection, /isInternalCronAuthorized|CF-Worker|X-Cron-Worker/, 'Worker marker headers must not bypass secret authentication.');
assert.match(cron, /CRON_SECRET && authHeader && timingSafeEqualStr\(authHeader, CRON_SECRET\)/, 'Primary cron requests must require CRON_SECRET.');
assert.match(cron, /FAILSAFE_CRON_TOKEN &&\s*FAILSAFE_CRON_TOKEN\.length >= 32 &&\s*failsafeAuthHeader &&\s*timingSafeEqualStr\(failsafeAuthHeader, FAILSAFE_CRON_TOKEN\)/, 'Failsafe requests must require a long private FAILSAFE_CRON_TOKEN.');
assert.match(failsafe, /secrets\.FAILSAFE_CRON_TOKEN/, 'GitHub failsafe must read a repository secret.');
assert.doesNotMatch(failsafe, /X-Failsafe-Cron-Auth: tenmei-mori-github-failsafe-v1/, 'GitHub workflow must not send a public token.');
assert.match(vite, /base: mainSiteBuild \? '\/status\/' : '\/'/, 'The nested and standalone status builds need separate public base paths.');
assert.match(vite, /outDir: mainSiteBuild \? 'dist-main' : 'dist'/, 'The main-site build must not overwrite the standalone build.');
assert.match(statusPage, /import\.meta\.env\.BASE_URL\}api\/monitors\/status/, 'Status API URL must respect Vite base path.');
assert.match(statusPage, /case 'degraded':[\s\S]*?return 'degraded'/, 'Degraded browser observations must be retained for timeline history instead of being discarded as unknown.');
assert.match(statusPage, /case 'partial':[\s\S]*?return 'down'[\s\S]*?return 'degraded'/, 'Partial browser observations must be retained and mapped to outage/degraded history based on component states.');
assert.match(statusPage, /components: sample\.components/, 'Browser health history must retain component states to classify partial observations correctly.');
assert.match(statusPage, /httpFresh[\s\S]*?Math\.max\(5, checkIntervalMinutes \* 3\)/, 'A stale HTTP result must not pin the current row to degraded while fresh browser observations are available.');
assert.ok(fs.existsSync(path.join(root, 'functions/status/api/monitors/status.ts')), 'The main site needs a /status/api/monitors/status route.');
assert.ok(fs.existsSync(path.join(root, 'status/public/logo-192.png')), 'The status app must publish its favicon/logo from Vite public assets.');
assert.ok(fs.existsSync(path.join(root, 'status/public/logo-512.png')), 'The status app must publish its large PWA icon from Vite public assets.');
assert.ok(fs.existsSync(path.join(root, 'status/public/manifest.json')), 'The status app must publish its manifest from Vite public assets.');

const statusManifest = JSON.parse(read('status/public/manifest.json'));
assert.ok(statusIndexHtml.includes('<link rel="icon" type="image/svg+xml" href="%BASE_URL%favicon.svg" />'),
  'The standalone status page must use the same canonical SVG favicon as the main site.');
assert.ok(statusIndexHtml.includes('<link rel="icon" type="image/png" sizes="192x192" href="%BASE_URL%logo-192.png" />'),
  'The status page must retain a PNG favicon fallback using the correctly branded image.');
assert.deepEqual(
  fs.readFileSync(path.join(root, 'status/public/favicon.svg')),
  fs.readFileSync(path.join(root, 'favicon/favicon.svg')),
  'The status favicon must be an exact copy of the main site favicon.'
);
assert.deepEqual(
  fs.readFileSync(path.join(root, 'status/public/logo-192.png')),
  fs.readFileSync(path.join(root, 'favicon/web-app-manifest-192x192.png')),
  'The status PWA 192px icon must use the main Tenmei Mori app artwork, not inherited UptimeWorker branding.'
);
assert.deepEqual(
  fs.readFileSync(path.join(root, 'status/public/logo-512.png')),
  fs.readFileSync(path.join(root, 'favicon/web-app-manifest-512x512.png')),
  'The status PWA 512px icon must use the main Tenmei Mori app artwork, not inherited UptimeWorker branding.'
);
assert.ok(statusManifest.icons.some((icon) => icon.src === 'logo-192.png' && icon.sizes === '192x192'), 'Status manifest must retain its branded 192px PWA icon.');
assert.ok(statusManifest.icons.some((icon) => icon.src === 'logo-512.png' && icon.sizes === '512x512'), 'Status manifest must retain its branded 512px PWA icon.');
assert.equal(statusManifest.theme_color, '#f5f4f0', 'Status manifest theme must match the main site.');
assert.equal(statusManifest.background_color, '#f5f4f0', 'Status manifest background must match the main site.');
// maskable/OGP専用PNGはバイナリpush不可のため未着地。実在ファイルのみ参照する。
assert.ok(statusManifest.icons.every((icon) => icon.purpose === 'any'), 'Status manifest must only reference existing any-purpose icons.');
assert.ok(statusManifest.icons.every((icon) => fs.existsSync(path.join(root, 'status/public', icon.src))),
  'Every status manifest icon must exist in the repository.');
assert.ok(statusIndexHtml.includes('<link rel="apple-touch-icon" sizes="192x192" href="%BASE_URL%logo-192.png" />'),
  'Status apple-touch-icon must reference the existing logo-192.png.');
assert.ok(statusIndexHtml.includes('property="og:image" content="https://tenmei-mori-status.pages.dev/logo-512.png"'),
  'Status og:image must reference the existing logo-512.png.');
assert.ok(statusIndexHtml.includes('property="og:image:width" content="512"')
  && statusIndexHtml.includes('property="og:image:height" content="512"'),
  'Status og:image dimensions must match logo-512.png.');
assert.ok(!/og-image\.png|apple-touch-icon\.png|logo-maskable/.test(statusIndexHtml + JSON.stringify(statusManifest)),
  'Status must not reference unlanded binary assets.');
assert.ok(!fs.existsSync(path.join(root, 'status/logo-192.png')) && !fs.existsSync(path.join(root, 'status/logo-512.png')), 'Inherited root-level status logos must stay removed (public/ copies are the published ones).');
const statusFooter = read('status/src/components/Footer.tsx');
assert.ok(statusFooter.includes('brand/github-mark-black.svg') && statusFooter.includes('brand/github-mark-white.svg'), 'Status footer must use the official GitHub Invertocat, not a Lucide outline.');
assert.doesNotMatch(statusFooter, /buymeacoffee|Buy me a coffee/, 'The dead Buy me a coffee footer action must stay removed.');
assert.doesNotMatch(read('status/404.html') + read('status/service-worker-index.html'), /upptime-icon/, 'Legacy status pages must not reference the Upptime logo.');


assert.ok(!fs.existsSync(path.join(root, 'status/js/static-translation.js')), 'The retired Bergamot translator must not remain alongside the current bilingual status app.');
assert.ok(!fs.existsSync(path.join(root, 'status/data/static-translations/manifest.json')), 'The retired Argos/OpenCC translation manifest must not remain in the active status project.');

assert.ok(read('status/index.html').includes('%BASE_URL%manifest.json'), 'The manifest link must respect standalone and nested base paths.');
assert.ok(fs.existsSync(path.join(root, 'functions/_middleware.js')), 'The main site middleware must remain available for the same-origin API proxy and security headers.');
assert.equal(packageLock.lockfileVersion, 3, 'The status app must keep an npm v3 lockfile.');
assert.deepEqual(packageLock.packages[''].dependencies, packageJson.dependencies, 'Lockfile runtime dependencies must match package.json.');
assert.deepEqual(packageLock.packages[''].devDependencies, packageJson.devDependencies, 'Lockfile development dependencies must match package.json.');
for (const name of ['test', 'build:main', 'typecheck:functions']) {
  assert.equal(typeof packageJson.scripts[name], 'string', `Missing status npm script: ${name}`);
}
for (const script of Object.values(packageJson.scripts)) {
  for (const missing of ['scripts/test-kv-accumulation.mjs', 'tests/monitorEvents.test.ts', 'tests/monitorSecurity.test.ts', 'tests/monitorTimeline.test.ts', 'tsconfig.functions.json']) {
    if (script.includes(missing)) assert.ok(fs.existsSync(path.join(root, 'status', missing)), `Script references missing file: ${missing}`);
  }
}

assert.match(statusApi, /This endpoint is intentionally public and read-only/, 'The documented public status endpoint must explain its public read-only contract.');
assert.ok(statusApi.includes("'Access-Control-Allow-Origin': '*'"), 'The public status endpoint must permit cross-origin read-only requests.');
assert.match(statusApi, /if \(request\.method === 'OPTIONS'\)/, 'The public status endpoint must answer CORS preflight requests.');
assert.match(statusApi, /if \(request\.method !== 'GET'\)/, 'The public status endpoint must reject non-GET operations.');
assert.doesNotMatch(statusApi, /isSuspiciousUA|secFetchSite|secFetchMode|Sec-Fetch/, 'The public status endpoint must not block server-side MCP/API clients using browser-only request metadata.');
assert.match(mcpServer, /const STATUS_URL = SITE \+ "\/status\/api\/monitors\/status"/, 'MCP must use the documented public status endpoint.');
assert.match(mcpServer, /name === "get_service_status"/, 'MCP must continue exposing the read-only service status tool.');

assert.match(mcpServer, /const monitors = Object\.fromEntries\(/, 'MCP must project monitor state into a compact summary.');
assert.match(mcpServer, /const recentIncidents =/, 'MCP must expose a bounded recent incident summary.');
assert.doesNotMatch(mcpServer, /toolResult\(await result\.json\(\)\)/, 'MCP must not return the full UI history payload to agents.');


// --- 表示上限（全件描画でページが無限に伸びないこと） ---
assert.match(statusPage, /const MONTHLY_PAGE_SIZE = 12/, 'Monthly history must initially show at most 12 entries.');
assert.match(statusPage, /const INCIDENT_PAGE_SIZE = 10/, 'Incident history must initially show at most 10 entries.');
assert.match(statusPage, /filteredMonthlyHistory\.slice\(0, visibleMonthlyCount\)/, 'Monthly history rendering must be capped by the visible count.');
assert.match(statusPage, /incidentHistory\.slice\(0, visibleIncidentCount\)/, 'Incident history rendering must be capped by the visible count.');
assert.match(statusPage, /current \+ MONTHLY_PAGE_SIZE/, 'Monthly "show more" must reveal 12 more entries at a time.');
assert.match(statusPage, /current \+ INCIDENT_PAGE_SIZE/, 'Incident "show more" must reveal 10 more entries at a time.');
assert.ok(statusPage.includes('さらに表示'), 'Capped lists need a "さらに表示" control.');
assert.match(statusPage, /yearlyHistoryForDisplay\.filter\(\(item\) => item\.year === latestHistoryYear\)/, 'Yearly history must initially show only the latest year.');
assert.ok(statusPage.includes('すべての年を表示') && statusPage.includes('折りたたむ'), 'Yearly history needs expand/collapse controls for all years.');
assert.match(statusPage, /setVisibleMonthlyCount\(MONTHLY_PAGE_SIZE\)[\s\S]*?\[selectedHistoryYear, selectedHistoryMonitor\]/, 'Changing the monthly filter must reset the visible count.');
assert.ok(statusPage.includes('件中') && statusPage.includes('件表示'), 'Capped lists must state how many of the total are shown.');

// --- health-summary優先取得とフォールバック ---
assert.ok(
  statusPage.indexOf('/health-summary.json') !== -1 &&
    statusPage.indexOf('/health-summary.json') < statusPage.indexOf('/health-history.json'),
  'StatusPage must try health-summary.json before the full health-history.json.'
);
assert.doesNotMatch(statusPage, /cache: 'no-store'/, 'Browser history must use default cache (ETag revalidation), not no-store full downloads.');
assert.match(statusPage, /cache: 'default'/, 'Browser history fetch must explicitly use default cache.');
assert.ok(statusPage.includes('browserHealthSummary.monthly'), 'Monthly/yearly history must be built from summary monthly data when present.');
assert.ok(statusPage.includes('browserHealthSummary.daily'), 'Daily history must be built from summary daily data when present.');
assert.ok(statusPage.includes('browserHealthSummary.recentSamples'), 'Recent checks must be built from summary recentSamples when present.');
assert.ok(publishHealthHistory.includes("status/public/health-summary.json"), 'Publish script must generate status/public/health-summary.json.');
for (const field of ['generatedAt', 'latestSampleAt', 'monthly', 'daily', 'recentSamples']) {
  assert.ok(publishHealthHistory.includes(field), `health-summary.json must contain ${field}.`);
}
assert.match(publishHealthHistory, /48 \* 60 \* 60 \* 1000/, 'Summary recentSamples must cover the last 48 hours.');
assert.match(publishHealthHistory, /timeZone: 'Asia\/Tokyo'/, 'Summary monthly/daily buckets must use Asia/Tokyo.');
assert.match(publishHealthHistory, /function mapBrowserOverallStatus/, 'Summary status mapping must mirror StatusPage mapBrowserOverallStatus.');
assert.match(publishHealthHistory, /state:item\?\.state\|\|'unknown'/, 'New history samples must store component state only, without detail payloads.');
assert.match(publishHealthHistory, /90\*24\*60\*60\*1000/, 'Full health history must keep its 90-day retention.');

// --- 鮮度表示とAPI取得失敗の可視化 ---
assert.doesNotMatch(browserHealthNotice, /if \(state === 'operational'\) return null/, 'Fresh operational browser health must still show its last check time.');
assert.ok(browserHealthNotice.includes('実ブラウザ監視：正常'), 'Operational browser health must show a small normal-status line.');
assert.ok(browserHealthNotice.includes('約${elapsedMinutes}分前'), 'Browser health notice must show elapsed minutes, including when stale.');
assert.match(monitorStatusHeader, /checkIntervalMinutes\?: number/, 'MonitorStatusHeader must accept an optional expected check interval.');
assert.match(monitorStatusHeader, /Math\.max\(expectedIntervalMinutes \* 5, 10\)/, 'Stale threshold must be max(expected interval x5, 10 minutes).');
assert.ok(monitorStatusHeader.includes('約${elapsedMinutes}分前'), 'Header last update must include relative elapsed time.');
assert.ok(monitorStatusHeader.includes('データが古くなっています'), 'Header must warn when the data is stale.');
assert.ok(statusPage.includes('checkIntervalMinutes={checkIntervalMinutes}'), 'StatusPage must pass the expected interval to MonitorStatusHeader.');
assert.ok(statusPage.includes('statusFetchFailed'), 'Status API failures must be tracked instead of staying silent.');
assert.ok(statusPage.includes('前回取得したデータを表示しています'), 'API failure banner must say previous data is being shown.');
assert.ok(statusPage.includes('初回の取得に失敗しました'), 'API failure banner must cover the first-load failure case.');

// --- Ver.5.0紙面意匠と文字サイズ下限 ---
for (const family of ['Shippori+Mincho', 'Zen+Kaku+Gothic+New', 'Zen+Old+Mincho', 'display=swap']) {
  assert.ok(statusIndexHtml.includes(family), `Status index.html must load ${family}.`);
}
assert.ok(statusIndexCss.includes('--background: 48 20% 95.1%'), 'Light background must use the Ver.5.0 paper token (#f5f4f0).');
assert.ok(statusIndexCss.includes('--gold:'), 'Paper design gold token must exist for rules/marks.');
assert.match(statusIndexCss, /h1, h2, h3 \{[\s\S]*?Shippori Mincho/, 'Headings must use Shippori Mincho.');
assert.match(statusIndexCss, /\.text-xs \{[\s\S]*?font-size: 14px/, 'text-xs must be raised to the 14px floor.');
assert.ok(jaLocale.includes('直近10件を表示し') && jaLocale.includes('さらに表示'), 'Japanese incident description must explain the 10-item initial view.');
assert.ok(enLocale.includes('10 most recent incidents') && enLocale.includes('Show more'), 'English incident description must explain the 10-item initial view.');

console.log('Status source/security/build regression checks passed.');
