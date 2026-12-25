// 段階2（デザインの土台とナビゲーション）の契約を検証する。
// - デザイントークン（色・文字・余白・角丸・動き）と共通部品の定義があること
// - Zen Old Mincho が本体（index.htmlとassetsのcss/js）で刷新前の使い方に戻っていること（段階3Rで復元）
// - PC左ナビとモバイル下部5タブから、従来の全導線へ到達できること
// - View Transitions が未対応/動きを減らす設定で即時切替になること
// - 土台ブロックに !important を新規追加していないこと
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const foundation = html.match(/<style id="tenmei-design-foundation">([\s\S]*?)<\/style>/)?.[1] || '';
assert(foundation, '土台スタイルブロック（tenmei-design-foundation）が見つかりません。');

// トークン
for (const token of [
  // 配色は見本5の実装値が正本（2026-12-19 共通部品統一で旧指定値から移行）
  '--tm-bg: #f5f4f0', '--tm-surface: #fff', '--tm-text: #1a1a1a', '--tm-text-sub: #555',
  '--tm-accent: #b91c1c', '--tm-gold: #c5a059', '--tm-border: #e2e2e2',
  '--tm-font-heading:', '--tm-font-body:', '--tm-text-body-size: 17px', '--tm-text-sub-size: 14px',
  '--tm-line-height-body: 1.8', '--tm-space-1: 8px', '--tm-radius-s: 8px', '--tm-radius-l: 16px',
  '--tm-duration-fast: 150ms', '--tm-duration-view: 300ms', '--tm-control-height: 48px',
  // PCナビ幅は見本5の左レール（104px）に統一（2026-12-19）。分類を押すと項目パネルが開く方式。
  '--tm-nav-width: 104px', '--tm-mobile-tab-height: 64px',
]) {
  assert(foundation.includes(token), `土台トークンが不足しています: ${token}`);
}
assert(foundation.includes(':root.dark'), 'ダークモード用トークン（:root.dark）が不足しています。');
assert(foundation.includes('--tm-bg: #0d0d0d') && foundation.includes('--tm-accent: #b83b42') && foundation.includes('--tm-gold: #e2bd68'), 'ダークモードの背景・主色・金トークンが不足しています。');
assert(foundation.includes('--tm-border: rgba(226, 189, 104, .22)'), 'ダークモードの罫線トークン（見本5の罫色）が不足しています。');

// 共通部品統一（2026-12-19 ローカル準備）: 背景幕・シート影・重なり優先順位
for (const token of [
  '--tm-backdrop: rgba(26, 26, 26, .52)', '--tm-backdrop: rgba(0, 0, 0, .66)',
  '--tm-shadow-sheet:', '--tm-z-mobile-sheet: 1199', '--tm-z-mobile-bar: 1200',
  '--tm-z-rail: 1300', '--tm-z-lock: 2000', '--tm-z-modal: 10060', '--tm-z-confirm: 10070',
  '--tm-z-panel: 10000', '--tm-z-ai: 10001', '--tm-z-banner: 10002', '--tm-z-reading: 10050',
  '--tm-z-tutorial: 99999', '--tm-z-toast: 100100',
]) {
  assert(foundation.includes(token), `共通部品統一トークンが不足しています: ${token}`);
}
// モーダルはモバイルで下部シート、トーストは上部バーの下、ボタン/入力は48px
for (const token of [
  'margin: auto auto 0', 'env(safe-area-inset-bottom, 0px)',
  'top: calc(20px + env(safe-area-inset-top, 0px));', // 2026-12-25: 上部バー高さトークンは廃止、トーストはsafe-area下20pxに配置 '--tm-z-toast, 100100',
  'min-height:var(--tm-control-height,48px)',
]) {
  assert(html.includes(token), `共通部品統一の定義が不足しています: ${token}`);
}

// 共通部品
for (const cls of ['.tm-btn', '.tm-btn-primary', '.tm-input', '.tm-card', '.tm-heading', '.tm-list-row', '.tm-tab', '.tm-badge', '.tm-empty', '.tm-loading']) {
  assert(foundation.includes(cls), `共通部品が不足しています: ${cls}`);
}
assert.strictEqual(foundation.includes('!important'), false, '土台ブロックに !important を追加しないでください。');

// Zen Old Mincho 復元（段階3R。本体側。status/ の別サイトは対象外）
assert(html.includes("'Zen Old Mincho'"), 'index.htmlに見出し・記事用のZen Old Minchoがありません。');
assert(html.includes('Zen+Old+Mincho'), 'Google Fontsの読込にZen Old Minchoがありません。');
assert(html.includes("--article-font-family: 'Zen Old Mincho', 'Shippori Mincho', serif"), '記事本文フォント（--article-font-family）が刷新前の指定に戻っていません。');
for (const relative of ['assets/css/tenmei-ai-agent.css', 'assets/js/tenmei-mini-games.js']) {
  const content = fs.readFileSync(path.join(root, relative), 'utf8');
  assert(content.includes('Zen Old Mincho'), `${relative}にZen Old Minchoが復元されていません。`);
}
assert(foundation.includes("--tm-font-heading: 'Shippori Mincho'"), '見出しフォントがShippori Minchoに統一されていません。');
assert(foundation.includes("--tm-font-body: 'Zen Kaku Gothic New'"), '本文フォントがZen Kaku Gothic Newに統一されていません。');

// 5分類（PCナビのグループ見出し）
for (const category of ['ホーム', '占う', '読む', '記録', 'その他']) {
  assert(html.includes(`<div class="nav-group-title">${category}</div>`), `PCナビの分類見出しがありません: ${category}`);
}

// 従来サイドバーの全導線がPCナビに残っていること（idと接続先ハンドラ）
const pcDestinations = [
  ['nav-home', "showView('home')"],
  ['nav-omikuji', 'startOmikuji()'],
  ['nav-zodiac', "showView('zodiac')"],
  ['nav-stats', "showView('stats')"],
  ['nav-omamori', "showView('omamori')"],
  ['nav-dream', "showView('dream')"],
  ['nav-lab', "showView('lab')"],
  ['nav-history', "showView('history')"],
  ['nav-prefecture', "showView('prefecture')"],
  ['nav-site-history', "showView('site-history')"],
  ['nav-news', "showView('news')"],
  ['nav-column', "showView('column')"],
  ['nav-login-btn', 'handleProfileClick()'],
  ['nav-settings', "showView('settings')"],
  ['nav-language', 'openTranslationPanel()'],
  ['nav-status', 'https://tenmei-mori-status.pages.dev'],
  ['nav-developer', "showView('developer')"],
  ['nav-about', "showView('about')"],
  ['nav-privacy', "showView('privacy')"],
  ['nav-howto', "showView('howto')"],
];
for (const [id, handler] of pcDestinations) {
  const pattern = new RegExp(`<(?:button|a)[^>]*\\bid="${id}"`);
  assert(pattern.test(html), `PCナビの導線が失われています: ${id}`);
  const element = html.match(new RegExp(`<(?:button|a)[^>]*\\bid="${id}"[^>]*>`))?.[0] || '';
  assert(element.includes(handler) || html.includes(handler), `PCナビ ${id} の接続先が失われています: ${handler}`);
}

// モバイル下部タブとシート
for (const [tabId, category] of [['mtab-home', 'home'], ['mtab-fortune', 'fortune'], ['mtab-read', 'read'], ['mtab-record', 'record'], ['mtab-other', 'other']]) {
  assert(html.includes(`id="${tabId}"`) && html.includes(`data-mobile-nav="${category}"`), `モバイルタブが不足しています: ${tabId}`);
}
const mobileSheetDestinations = [
  'mnav-omikuji', 'mnav-zodiac', 'mnav-dream', 'mnav-omamori',
  'mnav-news', 'mnav-column',
  'mnav-history', 'mnav-stats', 'mnav-prefecture', 'mnav-site-history',
  'mnav-login', 'mnav-settings', 'mnav-language', 'mnav-status',
  'mnav-developer', 'mnav-about', 'mnav-privacy', 'mnav-howto', 'mnav-lab',
];
for (const id of mobileSheetDestinations) {
  assert(html.includes(`id="${id}"`), `モバイルシートの導線が不足しています: ${id}`);
}
assert(html.includes('function toggleMobileNavSheet(category)'), 'モバイルシート開閉関数がありません。');
assert(html.includes('function syncMobileNavActive(viewId)'), 'モバイルタブのアクティブ同期関数がありません。');

// 下部タブとの重なり回避（土台側のオフセット定義）
for (const token of [
  'padding-bottom: env(safe-area-inset-bottom',
  '.cookie-banner.cookie-banner',
  '--tm-mobile-tab-height) + env(safe-area-inset-bottom, 0px) + 12px',
]) {
  assert(foundation.includes(token) || html.includes(token), `下部タブとの重なり回避定義が不足しています: ${token}`);
}

// View Transitions（未対応/減少設定では即時切替）
assert(html.includes("typeof document.startViewTransition === 'function'"), 'View Transitions の対応判定がありません。');
assert(html.includes("classList.contains('reduce-motion')"), 'サイトの「動きを減らす」設定の判定がありません。');
assert(html.includes("matchMedia('(prefers-reduced-motion: reduce)')"), 'prefers-reduced-motion の判定がありません。');
assert(html.includes('::view-transition-old(root)'), '遷移時間のCSSがありません。');

// サイドバー完全統一＋FOUC対策（2026-12-19）
// - 土台・段階3Rブロックはhead内にある（旧UIの一瞬表示防止）
// - トグルボタン・開閉マーク・ホバー展開・開閉方式設定は残っていない
// - 初回描画前にテーマを確定するスクリプトがhead内にある
const foundationPos = html.indexOf('<style id="tenmei-design-foundation">');
const stage3rPos = html.indexOf('<style id="tenmei-stage3r-refresh">');
const headEndPos = html.indexOf('</head>');
assert(foundationPos > 0 && foundationPos < headEndPos, '土台ブロックがhead内にありません（FOUCの原因になります）。');
assert(stage3rPos > 0 && stage3rPos < headEndPos, '段階3Rブロックがhead内にありません（FOUCの原因になります）。');
assert(!html.includes('id="sidebar-toggle"'), '不要なサイドバートグルボタンが残っています。');
assert(!html.includes('ti-show-sidebar') && !html.includes('ti-sidebar-mini') && !html.includes('ti-sidebar-left'), '不要な開閉マーク（ti-*）が残っています。');
assert(!html.includes('<body class="sidebar-hover-mode">'), '旧ホバーモードのbodyクラスが残っています。');
assert(!html.includes('function toggleSidebar()'), '旧トグルJSが残っています。');
assert(!html.includes('#sidebar:hover'), 'サイドバーへのホバーで開くCSSが残っています。');
assert(!html.includes('settings-sidebar-toggle'), '旧サイドバー開閉設定が残っています。');
const themeBootPos = html.indexOf('初回描画前のテーマ確定');
assert(themeBootPos > 0 && themeBootPos < headEndPos, '初回描画前のテーマ確定スクリプトがhead内にありません。');

console.log('ナビゲーション土台（段階2）の回帰テストに合格しました。');
console.log(JSON.stringify({
  categories: ['ホーム', '占う', '読む', '記録', 'その他'],
  pcDestinations: pcDestinations.length,
  mobileSheetDestinations: mobileSheetDestinations.length,
  zenOldMinchoRemoved: true,
  foundationImportant: 0,
}, null, 2));
