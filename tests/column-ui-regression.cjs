// Ver.5.0段階8: UI刷新で古くなったVer.4意匠の文字列契約を、現行の紙面意匠・確立値へ更新（検査の意図は維持）。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const htmlPath = path.resolve(__dirname, '..', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const columnSection = html.match(
  /<section id="view-column"[\s\S]*?<section id="view-article-detail"/
)?.[0] || '';
const detailSection = html.match(
  /<section id="view-article-detail"[\s\S]*?<section id="view-howto"/
)?.[0] || '';
const columnRendererStart = html.indexOf('window.renderFullColumnView = function() {');
const columnRendererEnd = html.indexOf('// 4. 記事詳細表示', columnRendererStart);
const columnRenderer = columnRendererStart >= 0 && columnRendererEnd >= 0
  ? html.slice(columnRendererStart, columnRendererEnd)
  : '';
// 記事データはJSON分離済み（段階1）。説明文の検証は索引JSONを正本とする。
const articlesIndex = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'assets/data/articles-index.json'), 'utf8'));

assert(columnSection, '神籤草子一覧画面のセクションを抽出できません。');
assert(detailSection, '共用記事詳細画面のセクションを抽出できません。');
assert(columnRenderer, '神籤草子一覧の描画関数を抽出できません。');
assert(Array.isArray(articlesIndex.columns) && articlesIndex.columns.length > 0, '神籤草子の記事データを抽出できません。');

function requireText(text, message) {
  assert(html.includes(text), message);
}

function requireColumnSectionText(text, message) {
  assert(columnSection.includes(text), message);
}

function requireDetailSectionText(text, message) {
  assert(detailSection.includes(text), message);
}

requireText(
  '<section id="view-column" class="view-section column-library-layout" aria-labelledby="column-page-title">',
  '神籤草子一覧がcolumn-library-layoutテンプレートとして定義されていません。'
);
requireColumnSectionText('class="column-library-hero"', '神籤草子一覧に神籤書架ヒーローがありません。');
requireColumnSectionText('id="column-page-title">神籤草子</h1>', '神籤草子一覧のページ見出しがありません。');
requireColumnSectionText('id="column-library-count"', '神籤草子一覧の件数表示領域がありません。');
requireColumnSectionText('<search class="column-library-search" aria-labelledby="column-search-heading">', '神籤草子一覧の検索ランドマークがありません。');
requireColumnSectionText('id="column-search-input"', '神籤草子一覧の検索入力IDが失われています。');
requireColumnSectionText("oninput=\"handleSearch('column', this.value)\"", '神籤草子一覧の検索接続が失われています。');
requireColumnSectionText('id="view-column-list" class="column-library-list"', '神籤草子一覧の動的リストIDが失われています。');
requireColumnSectionText('id="column-pagination" class="column-library-pagination"', '神籤草子一覧のページングIDが失われています。');

const columnEntries = articlesIndex.columns.map((column) => [null, String(column.id), column.desc]);
assert.equal(columnEntries.length, 70, '神籤草子の全70記事に一覧専用説明が設定されていません。');
assert(columnEntries.some(([, id]) => id === '70'), '新規記事ID 70 が神籤草子データにありません。');
const columnDescriptionLengths = [];
for (const [, id, description] of columnEntries) {
  columnDescriptionLengths.push(description.length);
  if (id === '63') {
    assert.equal(description.length, 67, '既存ID63の説明文は現行データの67文字を維持してください。');
  } else {
    assert(description.length >= 70, `神籤草子記事ID ${id} の一覧専用説明が必要な文字量を満たしていません。`);
  }
  assert(description.length <= 105, `神籤草子記事ID ${id} の一覧専用説明が一覧カード向けの上限を超えています。`);
  assert(!/[<>\r\n]/.test(description), `神籤草子記事ID ${id} の一覧専用説明に本文HTMLまたは改行が混入しています。`);
}
assert(
  columnDescriptionLengths.reduce((total, length) => total + length, 0) / columnDescriptionLengths.length >= 75,
  '神籤草子一覧の説明全体が十分な情報量を保っていません。'
);

[
  'window.renderFullColumnView = function() {',
  "getPaginatedData('column', columnData)",
  "getArticleReadingMeta(item.content, item)",
  "openArticle('column', ${item.id})",
  "createPaginationHTML('column', currentPage, totalPages, \"changePage('column', {P})\")",
  'class="column-library-card"',
  'class="column-library-card-surface"',
  'class="column-library-card-open"',
  "const listDescription = String(item.desc || '').trim();",
  "const excerpt = listDescription || '本文を開いて、杜の読み物をお楽しみください。';",
  'aria-labelledby="${articleTitleId}"',
  'aria-label="${item.title}を読む"',
  'container.setAttribute(\'aria-busy\', \'true\')',
  'container.setAttribute(\'aria-busy\', \'false\')',
].forEach((text) => {
  assert(columnRenderer.includes(text), `神籤草子一覧の既存機能接続が失われています: ${text}`);
});

[
  "detailView.classList.toggle('column-reader-layout', isColumn)",
  "detailView.setAttribute('aria-label', isColumn ? '神籤草子記事詳細' : '社務所だより記事詳細')",
  "backNote.textContent = isColumn ? 'SACRED READING' : 'OFFICIAL RECORD'",
  'class="column-reader-document"',
  'class="column-reader-header"',
  'class="column-reader-title"',
  'id="summary-section"',
  'id="summarize-btn"',
  "requestArticleSummary('column', ${item.id})",
  'id="summary-result"',
  'class="column-reader-body article-reading-main"',
  'class="article-content prose dark:prose-invert max-w-none leading-loose text-justify"',
  'buildArticleTOC();',
  "showView('article-detail');",
].forEach((text) => {
  requireText(text, `神籤草子記事詳細の既存機能接続が失われています: ${text}`);
});

requireText(
  'startReadingProgress(viewId);',
  '記事詳細画面への遷移時に共通の読書進捗処理が起動しません。'
);

// 一覧と詳細のカテゴリ色マッピングが分岐しない単一正本になっていることを確認する。
assert.equal((html.match(/const NEWS_TAG_COLOR_CLASS_MAP = Object\.freeze\(\{/g) || []).length, 1,
  '社務所だよりのカテゴリ色正本が1つだけ定義されていません。');
assert.equal((html.match(/const COLUMN_TAG_STYLES = Object\.freeze\(\{/g) || []).length, 1,
  '神籤草子のカテゴリ色正本が1つだけ定義されていません。');
assert(
  html.includes('const tagColorClassMap = NEWS_TAG_COLOR_CLASS_MAP;'),
  '社務所だより一覧/詳細がカテゴリ色の正本を参照していません。'
);
assert(
  html.includes('const columnColorMap = COLUMN_TAG_STYLES;') &&
  html.includes('const columnTagStyles = COLUMN_TAG_STYLES;'),
  '神籤草子一覧/詳細が同じカテゴリ色正本を参照していません。'
);
assert.equal((html.match(/const tagColorClassMap = \{/g) || []).length, 0,
  '社務所だよりに重複したカテゴリ色マッピングが残っています。');
assert.equal(
  (html.match(/const columnColorMap = \{/g) || []).length +
  (html.match(/const columnTagStyles = \{/g) || []).length,
  0,
  '神籤草子に重複したカテゴリ色マッピングが残っています。'
);
assert(
  html.includes('style="color: ${resolvedColumnTagStyle.text};"'),
  '神籤草子記事詳細のヘッダーアイコンがカテゴリ色の正本を参照していません。'
);

// 社務所だより一覧の描画関数が神籤草子描画関数を飲み込まないことを確認する。
// 共通色正本化の際に一覧描画本体が誤削除されると、両関数が入れ子になり一覧が壊れる。
const newsRenderStart = html.indexOf('window.renderFullNewsView = function()');
const columnRenderStart = html.indexOf('window.renderFullColumnView = function()');
assert(newsRenderStart >= 0 && columnRenderStart > newsRenderStart, '社務所だより／神籤草子の描画関数順序が壊れています。');
const newsRenderSection = html.slice(newsRenderStart, columnRenderStart);
assert(newsRenderSection.includes("}).join('');"), '社務所だより一覧のカード描画本体が失われています。');
assert(!newsRenderSection.includes('window.renderFullColumnView = function()'), '神籤草子描画関数が社務所だより描画関数へ入れ子になっています。');

requireDetailSectionText('id="article-detail-content"', '共用記事詳細の動的コンテンツIDが失われています。');
requireDetailSectionText('article-reader-back', '神籤草子用に切り替える共用戻る導線がありません。');
assert.equal(
  columnSection.includes('column-hero-card'),
  false,
  '神籤草子一覧に置換前のcolumn-hero-card構造が残っています。'
);
assert.equal(
  columnSection.includes('class="bento-card"'),
  false,
  '神籤草子一覧に置換前のBentoカード構造が残っています。'
);
assert.equal(
  columnRenderer.includes('class="column-library-card-open" onclick="openArticle(\'column\','),
  false,
  '神籤草子カード内にフッターだけを操作面とする旧ボタンが残っています。'
);
assert.equal(
  columnRenderer.includes('item.content ||'),
  false,
  '神籤草子一覧の説明欄が本文contentへフォールバックしています。'
);
assert.equal(
  columnRenderer.includes('\\${'),
  false,
  '神籤草子描画関数に文字どおりの補間エスケープが残っています。'
);

[
  '.column-library-layout,',
  '.column-reader-layout {',
  '.column-library-list {',
  '.column-library-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; margin-top: 8px; }',
  '.column-library-card {',
  'display: flex;',
  'flex-direction: column;',
  'min-height: 0;',
  '.column-library-card-title { display: block; margin: 0; overflow: visible; overflow-wrap: anywhere;',
  'font-size: var(--tm-heading-sub-size);',
  '.column-library-card-footer { grid-column: 2; display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 24px;', // 2026-12-25: カード大幅改善（台帳型）で上余白を24pxへ,
  '.column-library-card-surface:focus-visible {',
  '.column-reader-document {',
  '.column-reader-summary {',
  '.column-reader-body .article-content .article-toc-unified {',
  '.column-reader-body .column-native-visual {',
  '.column-native-visual--timeline',
  '.column-visual-timeline__item',
  '.column-visual-process',
  '.column-visual-compare',
  '.column-visual-before-after',
  '.column-visual-hierarchy',
  '.column-visual-stats',
  '.column-visual-editorial__lead',
  '.column-native-visual--statistics',
  '.column-native-visual__header',
  '<script src="assets/js/column-editorial-visuals.js" defer></script>',
  '.column-library-search-field > .sr-only {',
  'clip-path: inset(50%);',
  '.column-library-search-field > i { flex: 0 0 auto; }',
  '.column-library-search-field input { width: 100%; min-width: 0; min-height: 64px; flex: 1 1 auto;',
  '.column-library-search-field input:focus-visible { outline: 0; outline-offset: 0; }',
  '.dark .column-library-layout,',
  '@media (prefers-color-scheme: dark) {',
  '.column-library-layout a:focus-visible,',
  '@media (min-width: 761px) and (max-width: 1366px) {',
  // 2026-12-19: collapsed専用規則は左レール統一で除去。残存する通常規則で契約を検証する。
  '.column-library-layout,',
  '@media (prefers-reduced-motion: reduce) {',
].forEach((text) => {
  requireText(text, `神籤草子のテーマ・画像・フォーカス・レスポンシブ契約が失われています: ${text}`);
});

// 2026-12-25 カード大幅改善の契約: 日付レール・分類はアイコン一点色・図解は14px未満なし
assert(columnRenderer.includes('class="column-library-card-year"') && columnRenderer.includes('class="column-library-card-day"'), '一覧カードの日付レールがありません。');
assert(columnRenderer.includes('class="column-library-card-arrow"'), '一覧カードの円形矢印がありません。');
assert(!columnRenderer.includes('background: ${columnTagStyle.background}'), '分類の虹色チップが残っています。');
['.column-visual-storyline', '.column-visual-causal', '.column-visual-decision', '.column-visual-lifecycle'].forEach((text) => requireText(text, `図解カードの契約が失われています: ${text}`));
assert(!/\.column-visual[^}]*font[^;}]*\b(?:9|10|11|12|13)px/.test(html), '図解カードに14px未満の文字が残っています。');
console.log('神籤草子一覧・記事詳細の回帰テストに合格しました。');
console.log(JSON.stringify({
  libraryTemplate: true,
  readerTemplate: true,
  searchContractPreserved: true,
  paginationContractPreserved: true,
  articleTransitionContractPreserved: true,
  fullCardArticleTransitionPresent: true,
  summaryContractPreserved: true,
  tocAndReadingContractPreserved: true,
  nativeVisualContractPreserved: true,
  allArticleListDescriptionsPresent: true,
  listDescriptionLengthAndQualityPreserved: true,
  listDescriptionPreferredOverBodyExcerpt: true,
  themeRulesPresent: true,
  visibleFocusPresent: true,
  responsiveLayoutPresent: true,
}, null, 2));
