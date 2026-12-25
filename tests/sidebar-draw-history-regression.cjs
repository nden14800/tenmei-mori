// サイドバー・追加札導線・更新の軌跡参照の回帰テスト。
// 2026-12-19の左レール統一に合わせ契約を更新した（旧契約＝トグルボタン／ピン留め264px展開は
// 見本5の左レール＋分類パネル方式（7d35a67a）と矛盾し、残存しても動作しない死に仕様だった）。
// 現在の契約: PCは左レール104px、分類を押すと項目パネルが開く。ホバー／タッチで開く仕組みなし。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const htmlPath = path.resolve(__dirname, '..', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const finalStyle = html.match(/<style id="ver4-sidebar-final-overrides">([\s\S]*?)<\/style>/)?.[1] || '';
const foundationStyle = html.match(/<style id="tenmei-design-foundation">([\s\S]*?)<\/style>/)?.[1] || '';

function requireText(text, message) {
  assert(html.includes(text), message);
}

function requireStyle(text, message) {
  assert(finalStyle.includes(text), message);
}

assert(finalStyle, 'サイドバー・追加札導線・更新の軌跡の最終スタイルを抽出できません。');
assert(foundationStyle, '土台スタイルを抽出できません。');

// 旧サイドバー開閉機構の残存禁止（パネル開閉JS自体は許可する）
for (const forbidden of [
  'id="sidebar-toggle"',
  'ti-show-sidebar',
  'ti-sidebar-mini',
  'ti-sidebar-left',
  'function toggleSidebar()',
  'function updateSidebarA11y()',
  'function closeSidebarFromKeyboard()',
  '#sidebar:hover',
  '<body class="sidebar-hover-mode">',
  'settings-sidebar-toggle',
  'body.sidebar-pinned #sidebar.sidebar-v4',
  '--tm-nav-width-open',
]) {
  assert(!html.includes(forbidden), `旧サイドバー開閉機構が残っています: ${forbidden}`);
}

// 左レール＋パネル契約（外形は土台、レール表示とパネルは段階3R-2ブロックが所有）
assert(foundationStyle.includes('--tm-nav-width: 104px'), '土台のPCナビ幅がレール104pxでありません。');
assert(html.includes('#sidebar .nav-group.is-open .nav-btn'), '分類パネルの項目規則がありません。');
assert(html.includes('width:232px !important'), 'パネル項目幅232pxの規則がありません。');
assert(html.includes('max-width:none !important'), 'パネル項目幅を潰す max-width:100% の打ち消しがありません。');
assert(html.includes('function closeAll(except)'), '分類パネルの開閉JSがありません。');
assert(!finalStyle.includes('width: 76px'), 'Ver.4最終上書きに旧76px幅が残っています（土台所有と二重）。');

[
  '<a class="sidebar-v4-skip-link" href="#main-content">本文へ移動</a>',
  '<nav id="sidebar" class="sidebar-v4" aria-label="天命乃杜の主要メニュー">',
  '<div id="sidebar-navigation-list" class="sidebar-v4-scroll-area">',
  'id="nav-home" aria-current="page"',
  '<main id="main-content" tabindex="-1">',
  "btn.removeAttribute('aria-current');",
  "activeBtn.setAttribute('aria-current', 'page');",
].forEach((text) => requireText(text, `サイドバーのVer.4.0構造または操作契約が不足しています: ${text}`));

[
  '.sidebar-v4-skip-link {',
  '#main-content:focus { outline: none; }',
  '#main-content:focus-visible {',
  'outline: 3px solid color-mix(in srgb, var(--accent-gold) 84%, #fff);',
  'html.dark #main-content:focus-visible {',
  '#sidebar.sidebar-v4 {',
  '--sidebar-v4-accent: var(--tm-accent);', // 2026-12-25: 固定色から共通トークン参照へ
  '#sidebar.sidebar-v4 .sidebar-v4-scroll-area {',
  '#sidebar.sidebar-v4 .nav-btn:focus-visible {',
  '#sidebar.sidebar-v4 .nav-btn.active::before { left: 3px;', // 2026-12-25: 現在地の印はボタン左端の縦線へ
  '@media (prefers-reduced-motion: reduce) {',
].forEach((text) => requireStyle(text, `サイドバーのテーマ・フォーカス規則が不足しています: ${text}`));

[
  '.omikuji-draw-v4 #further-explore-btn {',
  'grid-template-columns: minmax(0, 1fr) auto;',
  'padding: clamp(24px, 3.5vw, 34px) !important;',
  '.omikuji-draw-v4 #further-explore-btn > div { min-width: 0; }',
  '@media (max-width: 1180px) {',
  '.omikuji-draw-v4 .omikuji-v4-more-btn { width: 100%; }',
].forEach((text) => requireStyle(text, `追加札導線の中間幅・モバイル表示規則が不足しています: ${text}`));

// 2026-12-25: ツールチップは最終上書きブロック外へ移り、明暗は--tm-*/--vh-*トークンで切替
[
  '--vh-paper: var(--tm-surface);',
  '--vh-ink: var(--tm-text);',
  '--vh-line: var(--tm-border);',
  '.ver-source-tooltip {',
  'border: 1px solid var(--tm-border); border-radius: var(--tm-radius-l);',
  'color: var(--tm-text); background: var(--tm-surface);',
  '.ver-source-tooltip-title {',
  'color: var(--tm-text-sub);',
  '.ver-source-link-title {',
  'display: block; color: var(--tm-text);',
].forEach((text) => requireText(text, `更新の軌跡の参照ツールチップ規則が不足しています: ${text}`));

console.log('サイドバー、追加札導線、更新の軌跡参照表示の回帰テストに合格しました。');
console.log(JSON.stringify({
  sidebarSemanticNavigation: true,
  sidebarLeftRail: true,
  categorySidePanel: true,
  sidebarHoverOpenRemoved: true,
  mainFocusOutlineControlled: true,
  drawExploreResponsiveLayout: true,
  historySourceTooltipDarkTheme: true,
}, null, 2));
