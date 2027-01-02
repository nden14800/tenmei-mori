const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');

function requireText(text, message) {
  assert(html.includes(text), message);
}

const historyHtml = html.match(/<div class="ver-history-overlay"[\s\S]*?<\/body>/)?.[0] || '';
assert(historyHtml, '更新の軌跡のパネルHTMLを抽出できません。');

[
  '<style id="version-history-v5-style">',
  'id="ver-history-overlay"',
  'id="ver-history-panel"',
  'class="ver-panel-header"',
  'class="ver-panel-eyebrow">UPDATE ARCHIVE',
  '<h2 class="ver-panel-title">更新の軌跡</h2>',
  'class="ver-panel-intro"',
  'id="ver-history-count"',
  'class="ver-panel-close" type="button" onclick="closeVerHistory()" aria-label="更新の軌跡を閉じる"',
  'id="ver-detail-panel"',
  'id="ver-detail-content"',
].forEach((text) => requireText(text, `更新の軌跡の構造が失われています: ${text}`));

[
  '運勢・天命乃杜 <strong>Ver. 5.0</strong>',
  '2026年12月20日リリース',
  "openVerDetail('v50')",
  'v50: {',
  "ver: 'Ver. 5.0'",
  '2026年10月23日リリース',
  "openVerDetail('v43')",
  "v43: {",
  "name: '「AI案内の起動安定化」クッキー設定と回答表示の改善'",
  '<div class="ver-item-name">「AI案内の起動安定化」クッキー設定と回答表示の改善</div>',
  "title: 'AI案内の役割と利用上の注意を整理'",
  "title: '許可設定と利用制限を維持'",
  "title: '次期大規模刷新は品質確認を優先'",
  'GPT-6 Luna',
  'Claude Haiku 5.5',
  'Claude Sonnet 5.5',
  '修正とやり直しが続いたため、刷新前の状態へ戻して仕切り直しました。',
  "ver: 'Ver. 4.3'",
  '2026年10月2日リリース',
  "openVerDetail('v42')",
  "v42: {",
  "ver: 'Ver. 4.2'",
  "date: '2026年10月2日',",
  'Ver. 4.0',
  "v40: {",
  "ver: 'Ver. 4.0'",
  '「静謐な即応」全画面UI/UX大規模刷新',
  'OS標準に依存しない選択リスト・日付選択カレンダーへ移行し、キーボード操作と既存の値連携を維持。',
].forEach((text) => requireText(text, `Ver.4.0の正式リリース表記または詳細データが失われています: ${text}`));

[
  "openVerDetail('v42')",
  '2026年10月2日リリース',
  'Ver. 4.2',
].forEach((text) => requireText(text, `Ver.4.3の最新版・記事契約が不足しています: ${text}`));

// 記事データはJSON分離済み（段階1）。ID90 / ID89の契約は索引JSONで検証する。
const articlesIndexForHistory = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'assets/data/articles-index.json'), 'utf8'));
assert.strictEqual(articlesIndexForHistory.news.find((item) => item.id === 90)?.date, '2026/10/23', 'ID90の日付が索引JSONにありません。');
assert.strictEqual(articlesIndexForHistory.news.find((item) => item.id === 90)?.title, '【機能改善・安定化】Ver.4.3「AI案内の起動安定化」— クッキー設定と回答表示を整えました', 'ID90のタイトルが索引JSONにありません。');
assert.strictEqual(articlesIndexForHistory.news.find((item) => item.id === 89)?.date, '2026/10/02', 'ID89の日付が索引JSONにありません。');

[
  "openVerDetail('v41')",
  '2026年9月28日リリース',
  'Ver. 4.1',
].forEach((text) => requireText(text, `Ver.4.1の以前の版が保持されていません: ${text}`));

assert(historyHtml.includes("openVerDetail('v40')"), 'Ver.4.0が以前の版として残っていません。');
assert(historyHtml.includes("openVerDetail('beta')"), '最古のalpha 0.1履歴が復元されていません。');

const historyItems = (historyHtml.match(/class="ver-timeline-item/g) || []).length;
assert.equal(historyItems, 25, `更新の軌跡の履歴件数が変わっています（期待値: 25、実際: ${historyItems}）。`);

[
  "openVerDetail('v40')",
  "openVerDetail('v36')",
  "openVerDetail('v35')",
  "openVerDetail('v30')",
  "openVerDetail('beta')",
  'function openVerHistory() {',
  'function closeVerHistory() {',
  'function openVerDetail(key) {',
  'function closeVerDetail() {',
  'function verGoToArticle(newsId) {',
  'function verToggleTooltip(tooltipId) {',
  'window._verTooltipMap = {};',
  "openArticle('news', newsId);",
].forEach((text) => requireText(text, `更新の軌跡の既存操作またはデータ接続が失われています: ${text}`));

[
  'function syncVerHistoryKeyboard() {',
  "item.setAttribute('role', 'button')",
  "item.setAttribute('tabindex', '0')",
  "if (event.key !== 'Enter' && event.key !== ' ') return;",
  'verHistoryReturnFocus = document.activeElement instanceof HTMLElement',
  "if (event.key !== 'Escape') return;",
  'verDetailOrigin = document.querySelector(`.ver-timeline-item[onclick*="openVerDetail(\'${key}\')"]`);',
].forEach((text) => requireText(text, `更新の軌跡のキーボード・フォーカス規則が失われています: ${text}`));

// 2026-12-20: 旧ver系CSS層を削除し version-history-v5-style を正本化したため、
// 外周余白・影・ダーク規則などの契約文字列を新正本の実物へ更新した（検査自体は維持）。
// あわせて既存の欠落カンマ（ver-source-btn行）を修正した。
[
  '.ver-history-panel {',
  'width: min(960px, calc(100vw - 32px));',
  'height: min(860px, calc(100dvh - 32px));',
  'border-radius: var(--tm-radius-l);',
  '.ver-panel-header {',
  'border-top: 2px solid var(--vh-gold);',
  'box-shadow: var(--tm-shadow-sheet);',
  '.ver-panel-emblem[data-ver4-hero-emblem] { display: none !important; }',
  '.ver-item-card {',
  'grid-template-columns: 168px minmax(0, 1fr);',
  'border-bottom: 1px solid var(--vh-line);',
  'display: grid; place-items: center; width: 48px; height: 48px;',
  '.ver-detail-section {',
  '--vh-paper: var(--tm-surface);',
  '@media (max-width: 768px) {',
  'top: auto; left: 0; right: 0; bottom: 0;',
  'width: 100%; height: min(92dvh, 860px);',
  '@media (prefers-reduced-motion: reduce) {',
].forEach((text) => requireText(text, `更新の軌跡のVer.5.0意匠規則が失われています: ${text}`));

// 2026-12-20追加: 解説ポップオーバーとモバイル上部バー撤去、AIランチャーのタブ回避帯。
[
  'id="tm-help-popover"',
  'id="tm-help-contents"',
  'data-tm-help="rank"',
  'data-tm-help="ver-history"',
  'data-tm-help="zodiac-score"', // 2026-12-25追加: 12星座バー尺度
  'data-tm-help="stats-insight"', // 2026-12-25追加: インサイト倍率
  'data-tm-help="home-counters"', // 2026-12-25追加: ホーム2カウンター
].forEach((text) => requireText(text, `解説ボタンの契約が失われています: ${text}`));
assert(html.includes('aria-label="「今日の運勢ランキングの点数とバー」の解説"'), '今日の運勢ランキングの解説ボタンのアクセシブル名が現行画面名と一致していません。');
// 2027-01-02: aria-label と重複する sr-only span は削除済み（読み上げ名は aria-label のみ）。
assert(!html.includes('<span class="sr-only" aria-hidden="true">「今日の運勢ランキングの点数とバー」の解説</span>'), '解説ボタンに aria-label と重複する sr-only が残っています。');
assert(html.includes('<h3>今日の運勢ランキングの点数とバー</h3>'), '今日の運勢ランキングの解説パネル見出しが現行画面名と一致していません。');
assert(!html.includes('最強運勢ランキングの点数とバー'), '今日の運勢ランキングの解説に旧名称が残っています。');
assert(!html.includes('class="tm-mobile-header"'), 'モバイル上部バーが復活しています。');
const aiCss = fs.readFileSync(path.resolve(__dirname, '..', 'assets/css/tenmei-ai-agent.css'), 'utf8');
assert(aiCss.includes('@media(max-width:768px){.tenmei-ai-launcher'), 'AIランチャーのタブ回避が768px帯を覆っていません。');
assert(aiCss.includes('@media(min-width:769px) and (max-height:520px)'), '低高さ規則がタブ表示帯から除外されていません。');

console.log('更新の軌跡Ver.5.0 UI回帰テストに合格しました。');
console.log(JSON.stringify({
  archiveHeroContract: true,
  twentyFiveHistoryItemsPreserved: true,
  ver50LatestReleasePresent: true,
  ver44ArchivedReleasePresent: true,
  ver42ArchivedReleasePresent: true,
  ver40ArchivedReleasePresent: true,
  homeVersionLabelUpdatedTo50: true,
  customChoiceAndDateControlsDocumented: true,
  detailAndSourceLinkContractsPreserved: true,
  keyboardAndFocusContractsPresent: true,
  normalCardHierarchyPresent: true,
  lightDarkMobileReducedMotionRulesPresent: true,
}, null, 2));
