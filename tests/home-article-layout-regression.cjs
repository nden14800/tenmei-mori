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
  'border-radius: var(--ver4-card-radius);',
  'html.dark #view-home.view-section {',
  '@media (max-width: 768px) {',
  '#view-home .home-v4-side { grid-column: 1;',
].forEach((text) => requireText(text, `ホームのVer.4.0意匠規則が失われています: ${text}`));

[
  '.news-bulletin-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: auto; align-items: stretch;',
  '.column-library-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: auto; align-items: stretch;',
  '.news-bulletin-card {\n    position: relative;\n    display: flex;\n    flex-direction: column;\n    min-width: 0;\n    min-height: 0;',
  '.column-library-card {\n    position: relative;\n    display: flex;\n    flex-direction: column;\n    min-width: 0;\n    min-height: 0;',
  'margin-top: auto;',
  '#view-article-detail.news-chronicle-layout .news-chronicle-frame,',
  '#view-article-detail.column-reader-layout .column-reader-frame { width: 100%; }',
  '#view-article-detail.news-chronicle-layout .news-chronicle-document,',
  '#view-article-detail.column-reader-layout .column-reader-document { border: 1px solid var(--news-line, var(--column-line));',
  '#view-article-detail.news-chronicle-layout .news-chronicle-title,',
  '#view-article-detail.column-reader-layout .column-reader-title { max-width: 760px; font-size: clamp(1.5rem, 2.5vw, 2.25rem) !important;',
  '#view-article-detail.news-chronicle-layout .news-chronicle-body,',
  '#view-article-detail.column-reader-layout .column-reader-body { padding: clamp(1.35rem, 3.3vw, 2.5rem); }',
  '--article-max-width: 820px;',
  '--article-support-max-width: 820px;',
  "const widthMap = { standard: '820px', wide: '100%' };",
  "const supportWidthMap = { standard: '820px', wide: '100%' };",
  "root.style.setProperty('--article-support-max-width', supportWidthMap[settings.contentWidth] || supportWidthMap.standard);",
  "toc.style.maxWidth = 'var(--article-support-max-width, 820px)';",
  '.news-chronicle-body .article-content .article-toc-unified { width: 100% !important; max-width: var(--article-support-max-width, 820px) !important;',
  '.column-reader-body .article-content .article-toc-unified { width: 100% !important; max-width: var(--article-support-max-width, 820px) !important;',
  'html:not(.dark) #view-column .column-library-category {',
  'background: rgba(255, 255, 255, 0.62);',
  'html.dark #view-column .column-library-category {',
  'background: rgba(24, 21, 36, 0.78);',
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
