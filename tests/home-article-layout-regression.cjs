const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const htmlPath = path.resolve(__dirname, '..', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const homeSection = html.match(/<section id="view-home"[\s\S]*?<section id="view-omikuji-mindset"/)?.[0] || '';

assert(homeSection, 'ホーム画面のセクションを抽出できません。');

function requireText(text, message) {
  assert(html.includes(text), message);
}

function requireHomeText(text, message) {
  assert(homeSection.includes(text), message);
}

[
  'class="home-v4-shell"',
  'class="home-v4-hero"',
  'data-ver4-hero-emblem',
  'class="home-v4-seal"',
  'id="home-anim-container"',
  'id="welcome-date"',
  'id="welcome-username"',
  'id="home-description-area"',
  'onclick="toggleHomeDescription()"',
  'onclick="startOmikuji()"',
  'onclick="openDiscordInvite()"',
  'id="worshipper-counter"',
  'id="live-counter"',
  'class="counter-update-time"',
  'id="today-anniv-card"',
  'id="today-anniv-date"',
  'id="today-anniv-body"',
  'id="home-tab-news-btn"',
  'id="home-tab-column-btn"',
  'id="home-tab-more-btn"',
  'id="home-news-list" class="home-v4-article-list"',
  'id="home-column-list" class="home-v4-article-list"',
  'onclick="openVerHistory()"',
].forEach((text) => requireHomeText(text, `ホームの既存操作またはVer.4.0構造が失われています: ${text}`));

[
  'window.renderHomeLists = function() {',
  'class="home-v4-article-entry"',
  "newsData.slice(0, 4)",
  "columnData.slice(0, 4)",
  "openArticle('${kind}', ${item.id})",
  'window.toggleHomeDescription = function() {',
  "toggle.setAttribute('aria-expanded', String(isHidden))",
  'window.switchHomeTab = function(tab) {',
  "newsBtn.setAttribute('aria-selected', String(isNews))",
  "colBtn.setAttribute('aria-selected', String(!isNews))",
  "moreBtn.setAttribute('onclick', isNews ? \"showView('news')\" : \"showView('column')\")",
].forEach((text) => requireText(text, `ホームの既存機能接続が失われています: ${text}`));

[
  '#view-home.view-section {',
  'width:min(100%,960px) !important;', // 2026-12-20: --ver4-content-width経由の旧幅宣言は後段の960px指定に上書きされる死に宣言だったため実効値で検査
  '#view-home .home-v4-hero {',
  // 2026-12-20: 旧#view-status上書き規則の削除で当該宣言が消えたため、紙面化したホームヒーローの実宣言で検査する。
  'padding:clamp(48px,8vw,80px) 0 40px; overflow:visible; display:grid;',
  '#view-home .home-v4-hero::before { position: absolute; inset: var(--ver4-hero-inner-inset);',
  '#view-home .home-v4-animation .home-v4-seal[data-ver4-hero-emblem] { display:none !important; }', // 2026-12-20: 印章の表示規則は非表示指定に上書きされる死に宣言だったため実効規則で検査
  '#view-home .home-v4-side { display: grid; grid-column: 2;',
  '#view-home .home-v4-counter {', // 2026-12-20: 死に宣言削除で複合セレクタ規則が消えたため実効規則で検査
  '#view-home .home-v4-section-card, #view-home .home-v4-anniv {', // 2026-12-20: 同上、紙面化した実効規則で検査
  '--ver4-card-radius: var(--tm-radius-l);', // 2026-12-25: Ver.5.0紙面化でカード面の角丸宣言は廃止、半径トークンの実効定義で検査
  'html.dark #view-home.view-section {',
  '@media (max-width: 768px) {',
  '#view-home .home-v4-side { grid-column: 1;',
].forEach((text) => requireText(text, `ホームのVer.4.0意匠規則が失われています: ${text}`));

[
  '.news-bulletin-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; margin-top: 8px; }', // 2026-12-25: Ver.5.0で2列カードから1列の紙面リストへ
  '.column-library-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; margin-top: 8px; }',
  '.news-bulletin-card { position: relative; display: grid; grid-template-columns: 168px minmax(0, 1fr); column-gap: 40px; min-width: 0; padding: 32px 0; border: 0; border-bottom: 1px solid var(--tm-border);',
  '.column-library-card { position: relative; display: grid; grid-template-columns: 144px minmax(0, 1fr); column-gap: 40px; min-width: 0; padding: 40px 16px; border: 0; border-bottom: 1px solid var(--tm-border);', // 2026-12-25: 台帳型カードへ,
  'margin-top: auto;',
  '#view-article-detail.news-chronicle-layout .news-chronicle-frame,',
  '#view-article-detail.column-reader-layout .column-reader-frame { width: 100%; }',
  '#view-article-detail.news-chronicle-layout .news-chronicle-document,',
  '#view-article-detail.column-reader-layout .column-reader-document { border: 0; border-radius: 0; background: transparent; box-shadow: none; }', // 2026-12-25: 枠付き文書面から紙面（枠なし）へ
  '#view-article-detail.news-chronicle-layout .news-chronicle-title,',
  '#view-article-detail.column-reader-layout .column-reader-title { max-width: 22em; font-size: var(--tm-heading-main-size) !important;',
  '#view-article-detail.news-chronicle-layout .news-chronicle-body,',
  '#view-article-detail.column-reader-layout .column-reader-body { padding: 40px 0 64px; }',
  '--article-max-width: 820px;',
  '--article-support-max-width: 820px;',
  "const widthMap = { standard: '820px', wide: '100%' };",
  "const supportWidthMap = { standard: '820px', wide: '100%' };",
  "root.style.setProperty('--article-support-max-width', supportWidthMap[settings.contentWidth] || supportWidthMap.standard);",
  "container.classList.add('article-toc-unified');", // 2026-12-25: 目次幅はCSSのmax-width: var(--article-support-max-width)で制御（下の2件で検査）
  '.news-chronicle-body .article-content .article-toc-unified { width: 100% !important; max-width: var(--article-support-max-width, 820px) !important;',
  '.column-reader-body .article-content .article-toc-unified { width: 100% !important; max-width: var(--article-support-max-width, 820px) !important;',
  '.column-library-category { display: inline-flex; min-height: 32px;', // 2026-12-25: 明暗はトークンで切替（個別のhtml.dark規則は廃止）
  'border: 0; border-radius: 0; color: var(--tm-text-sub); background: transparent;', // 2026-12-25: 分類チップ廃止、アイコン一点色のみ
  '.result-v4-action-group .action-card-btn {',
  'grid-template-rows: 30px auto auto;',
  '.result-v4-action-group .action-card-btn i,',
  '#view-zodiac .zodiac-large-calendar {',
  'box-sizing: border-box;',
  '#view-zodiac .zodiac-large-calendar h4 {',
].forEach((text) => requireText(text, `記事一覧・詳細の幅または文字階層の修正規則が失われています: ${text}`));

console.log('ホーム画面・記事表示のVer.4.0回帰テストに合格しました。');
console.log(JSON.stringify({
  homeHeroContract: true,
  homeActionsAndCountersPreserved: true,
  homeArticleTabsAndTransitionsPreserved: true,
  homeLightDarkResponsiveRulesPresent: true,
  articleCardPaddingConflictFixed: true,
  articleReaderFrameUnified: true,
  articleTitleScaleBounded: true,
  lightAndDarkColumnCategoryThemed: true,
  resultActionContentSeparated: true,
  zodiacCalendarWidthBounded: true,
  standardReadingSupportBalanced: true,
}, null, 2));
