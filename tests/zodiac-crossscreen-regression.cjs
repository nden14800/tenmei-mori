const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const htmlPath = path.resolve(__dirname, '..', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

function requireText(text, message) {
  assert(html.includes(text), message);
}

const zodiacSection = html.match(
  /<section id="view-zodiac"[\s\S]*?<\/section>\s*<\/div>\s*<\/div>\s*<!-- ビュー: TENMEI Labs -->/
)?.[0] || '';
assert(zodiacSection, '最強運勢ランキング画面のセクションを抽出できません。');

[
  '<section id="view-zodiac" class="view-section zodiac-oracle-layout" aria-labelledby="zodiac-page-title">',
  '<header class="zodiac-oracle-hero">',
  '<h1 id="zodiac-page-title" class="zodiac-oracle-title">今日の運勢ランキング</h1>',
  'class="zodiac-oracle-mark" data-ver4-hero-emblem',
  '<span>FORTUNE</span>',
  'id="current-date-display"',
  '※日付をもとに結果を決める、天命乃杜オリジナルの娯楽コンテンツです。実際の星の配置を計算する占星術や、血液型による性格・相性の診断ではありません。',
  'class="zodiac-ranking-panel" aria-labelledby="zodiac-check-title"',
  '<h2 id="zodiac-check-title">あなたの順位をチェック</h2>',
  '<div class="tenmei-choice" data-control-kind="choice" data-control-id="user-sign"',
  '<div class="tenmei-choice" data-control-kind="choice" data-control-id="user-blood"',
  'data-control-label="星座を選ぶ"',
  'data-control-label="血液型を選ぶ"',
  'id="user-sign-trigger" aria-haspopup="listbox"',
  'id="user-blood-trigger" aria-haspopup="listbox"',
  'id="user-sign-options" role="listbox"',
  'id="user-blood-options" role="listbox"',
  'onclick="findMyRank()" class="modern-search-btn zodiac-rank-submit"',
  'id="my-rank-result" class="hidden zodiac-rank-result"',
  '<section id="favorites-section" class="zodiac-ranking-panel zodiac-favorites-panel hidden"',
  'id="fav-status-badge" class="zodiac-favorite-status" aria-live="polite"',
  'id="favorites-list" class="zodiac-ranking-stack"',
  '<h2 id="zodiac-ranking-title">本日の順位</h2>',
  'id="ranking-list" class="zodiac-ranking-stack"',
  'onclick="showFullRanking()" class="zodiac-ranking-toggle" aria-controls="full-ranking-list" aria-expanded="false"',
  'id="show-ranking-icon" class="bi bi-chevron-down" aria-hidden="true"',
  'id="full-ranking-list" class="hidden zodiac-ranking-stack"',
].forEach((text) => requireText(text, `最強運勢ランキングのVer.4.0構造または既存機能IDが不足しています: ${text}`));


assert(html.includes('#main-content #view-zodiac .tenmei-choice__trigger { grid-template-columns: 32px minmax(0, 1fr) 24px; min-height: 64px;'), '星座・血液型の選択欄を大きくする意図的な画面スコープ上書きがありません。');
assert(!html.includes("state.root.dataset.valueDisplay === 'label'"), 'ランキングだけの選択中表示モードが残っています。');
assert(!html.includes('data-value-display="label"'), 'ランキングだけの選択中表示属性が残っています。');
assert(!html.includes('#view-zodiac .tenmei-choice { --tenmei-control-accent: var(--zodiac-accent); }'), 'ランキングだけの金色アクセントが残っています。');
assert(!html.includes('class="zodiac-input-field'), 'ランキングだけの選択欄ラベル用ラッパーが残っています。');
assert(!html.includes('class="zodiac-input-select-wrap'), 'ランキングだけの選択欄ラッパーが残っています。');
assert(html.includes('#main-content .tenmei-choice__trigger'), 'ランキングを含む全画面で使う共通トリガーのスタイルがありません。');
assert(html.includes('#main-content .tenmei-choice__option'), '候補一覧の共通スタイルがありません。');

assert.equal(zodiacSection.includes('max-w-5xl mx-auto'), false, '最強運勢ランキングに旧来の1125pxコンテナが残っています。');
assert.equal(zodiacSection.includes('class="bento-card mb-6'), false, '最強運勢ランキングに旧来のBentoヒーローまたはフォームカードが残っています。');
assert.equal(zodiacSection.includes('class="zodiac-oracle-title"><i'), false, '最強運勢ランキングのヒーロータイトル左にアイコンが残っています。');
assert.equal(zodiacSection.includes('id="zodiac-check-title"><i'), false, '最強運勢ランキングの通常カード見出し左にアイコンが残っています。');

[
  '<style id="zodiac-ver4-ui-style">',
  '#view-zodiac.zodiac-oracle-layout {',
  '#view-zodiac.zodiac-oracle-layout { width: min(100% - 32px, 960px) !important;', // 2026-12-20: --ver4-content-width経由の旧幅宣言は960px指定に上書きされる死に宣言だったため実効値で検査
  '.zodiac-oracle-hero {',
  'grid-template-columns: minmax(0, 1fr) auto;',
  // 2026-12-20: 旧#view-status上書き規則の削除で当該宣言が消えたため、紙面化した星座ヒーローの実宣言で検査する。
  'margin: 0; padding: clamp(48px, 8vw, 80px) 0 40px;',
  'border-top: 2px solid var(--tm-gold);',
  'border-radius: 0; background: transparent; box-shadow: none;',
  '.zodiac-oracle-hero { position: relative; display: block;',
  'inset: var(--ver4-hero-inner-inset);',
  'border-radius: var(--ver4-hero-inner-radius);',
  '.zodiac-oracle-mark[data-ver4-hero-emblem] {',
  'box-shadow: inset 0 0 0 7px',
  '.zodiac-ranking-panel {',
  '#view-zodiac .zodiac-ranking-panel.is-control-expanded {',
  'z-index: 160;',
  'overflow: visible;',
  '.zodiac-ranking-stack.hidden { display: none !important; }',
  'padding: 40px 0;', // 2026-12-20: --ver4-card-padding経由の旧余白は後段40px指定に上書きされる死に宣言だったため実効値で検査
  '.zodiac-ranking-panel { position: relative; overflow: visible; padding: 40px 0;',
  '.zodiac-input-grid {',
  '.zodiac-input-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));',
  '.zodiac-input-grid > .tenmei-choice { min-width: 0; }',
  '.zodiac-input-grid__action { display: flex; min-width: 0; grid-column: 1 / -1; }',
  'min-height: var(--ver4-control-height);',
  'border-radius: var(--ver4-control-radius)',
  '#view-zodiac .zodiac-card-box::before {',
  '#view-zodiac .zodiac-card-box { position: relative; overflow: visible;',
  'html.dark #view-zodiac.zodiac-oracle-layout {',
  '@media (max-width: 768px) {',
  '.zodiac-oracle-mark[data-ver4-hero-emblem] { display: none !important; }',
  '@media (prefers-reduced-motion: reduce) {',
].forEach((text) => requireText(text, `最強運勢ランキングの共通意匠・テーマ・レスポンシブ規則が不足しています: ${text}`));

[
  ':root {',
  '--ver4-content-width: 960px;',
  '--ver4-hero-radius: var(--tm-radius-l);',
  '--ver4-hero-inner-inset: 12px;',
  '--ver4-hero-min-height: 258px;',
  '--ver4-hero-padding: clamp(28px, 5vw, 48px);',
  '--ver4-card-radius: var(--tm-radius-l);',
  '--ver4-card-padding: 24px;',
  '--ver4-control-height: 48px;',
  '--ver4-control-radius: var(--tm-radius-s);',
  '#view-zodiac.zodiac-oracle-layout { width: min(100% - 32px, 960px) !important;',
  '#view-stats.stats-record-layout {',
  '.auth-passport-hero,',
  '.news-bulletin-hero,',
  '.column-library-hero,',
  '.prefecture-observatory-hero,',
  '.history-ledger-hero {',
  '.labs-observatory-hero {',
  '.dream-oracle-hero {',
  '.omamori-sanctuary-hero {',
  '.stats-record-hero',
  '.zodiac-oracle-kicker,\n        .zodiac-panel-kicker { display: none; }',
].forEach((text) => requireText(text, `横断統一の共通トークンまたは対象セレクタが不足しています: ${text}`));

[
  'function findMyRank()',
  'function toggleFavorite(',
  'function showFullRanking()',
  "fullList.classList.toggle('hidden', !isCollapsed);",
  "button.setAttribute('aria-expanded', String(isCollapsed));",
  "icon.setAttribute('class', isCollapsed ? 'bi bi-chevron-up' : 'bi bi-chevron-down');",
  'function renderRanking()',
  'function createCardHTML(data)',
].forEach((text) => requireText(text, `最強運勢ランキングの既存操作ロジックが失われています: ${text}`));


// 星座×血液型の読み解き文は、順位別に自然で実用的な表現を用意する。
const commentDb = html.match(/const luckComments = \{([\s\S]*?)\n    \};\s*\n\s*function calculateScoresForDate/)?.[1] || '';

const zodiacItems = html.match(/const zodiacItemsList = \[([\s\S]*?)\n    \];/)?.[1] || '';
const zodiacColors = html.match(/const zodiacColorsList = \[([\s\S]*?)\n    \];/)?.[1] || '';
const extractQuoted = (source) => [...source.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
const itemEntries = extractQuoted(zodiacItems);
const colorEntries = extractQuoted(zodiacColors);
assert.equal(itemEntries.length, 72, '星座ランキングのラッキーアイテムは72候補に整理してください。');
assert.equal(new Set(itemEntries).size, itemEntries.length, '星座ランキングのラッキーアイテムに重複があります。');
assert.equal(colorEntries.length, 48, '星座ランキングのラッキーカラーは48候補に整理してください。');
assert.equal(new Set(colorEntries).size, colorEntries.length, '星座ランキングのラッキーカラーに重複があります。');
for (const item of ['目印チャーム', 'スマホグリップ', 'トレカケース', '有線イヤホン', 'スクイーズ']) {
  assert(itemEntries.includes(item), `現在の生活に合うラッキーアイテムが不足しています: ${item}`);
}
for (const color of ['ミントグリーン', 'バターイエロー', 'グレージュ', 'スモーキーブルー']) {
  assert(colorEntries.includes(color), `色の候補に現代的な色名が不足しています: ${color}`);
}
for (const outdated of ['切手', '泥パック洗顔', 'マッサージガン']) {
  assert(!itemEntries.includes(outdated), `今回の候補整理で除外した項目が残っています: ${outdated}`);
}
assert(commentDb, '星座ランキングの読み解きコメントデータを抽出できません。');

const shortCommentKeys = ['loveShorts', 'moneyShorts', 'workShorts'];
for (const key of shortCommentKeys) {
  const section = commentDb.match(new RegExp(key + ': \\{([\\s\\S]*?)\\n        \\}'))?.[1] || '';
  assert(section, `星座ランキングの短文データがありません: ${key}`);
  for (const rank of ['S', 'A', 'B', 'C']) {
    const rankMatch = section.match(new RegExp(rank + ': \\[([\\s\\S]*?)\\]'));
    assert(rankMatch, `${key} に ${rank} ランクの短文がありません。`);
    const entries = [...rankMatch[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);
    assert.equal(entries.length, 5, `${key} の ${rank} ランクは5種類必要です。`);
    assert.equal(new Set(entries).size, 5, `${key} の ${rank} ランクに重複があります。`);
  }
}
for (const reference of ['luckComments.loveShorts[lR]', 'luckComments.moneyShorts[mR]', 'luckComments.workShorts[wR]']) {
  assert(html.includes(reference), `星座ランキングの短文参照がありません: ${reference}`);
}
[
  'mainIntro:', 'mainConclusion:', 'loveDetail:', 'moneyDetail:', 'workDetail:',
  'high:', 'mid:', 'low:',
  '買い物や支払いを見直すと', '提出前や送信前にチェックリスト',
  '相手の都合にも目を向けて', '分からない箇所は早めに質問'
].forEach((text) => assert(commentDb.includes(text), `星座ランキングの読み解き文に必要な内容がありません: ${text}`));
[
  '宇宙のすべての理', '星々の配置は完璧', '運命の女神', '確変',
  '魂の共鳴', 'あなたの望みは天に届きやすく', '何をやっても上手くいく',
  '将来的に大きな実を結ぶことが約束'
].forEach((phrase) => assert(!commentDb.includes(phrase), `古い誇張表現が残っています: ${phrase}`));
for (const category of ['loveDetail', 'moneyDetail', 'workDetail']) {
  const categoryBlock = commentDb.match(new RegExp(category + ': \\{([\\s\\S]*?)\\n        \\}'))?.[1] || '';
  assert(categoryBlock, `${category} のコメントを抽出できません。`);
  for (const rank of ['high', 'mid', 'low']) {
    assert(categoryBlock.includes(rank + ':'), `${category} に ${rank} のコメントがありません。`);
  }
}


// The ranking generator calls getRank for category and total scores; keep its
// original score bands present so a missing helper cannot break page startup.
assert.match(html, /function getRank\\(score\\) \\{\\s*if \\(score >= 90\\) return 'S';\\s*if \\(score >= 75\\) return 'A';\\s*if \\(score >= 50\\) return 'B';\\s*return 'C';\\s*\\}/,
  '星座ランキングのスコアランク判定関数 getRank と閾値が必要です。');

console.log('最強運勢ランキングとVer.4.0横断統一の回帰テストに合格しました。');
console.log(JSON.stringify({
  zodiacVer4Hero: true,
  customChoiceSemanticsPreserved: true,
  rankingAndFavoritesFunctionsPreserved: true,
  zodiacControlPopoverStackingPreserved: true,
  collapsedRankingStatePreserved: true,
  crossScreenTokensPresent: true,
  heroEyebrowTypographyUnified: true,
  lightDarkMobileRulesPresent: true,
}, null, 2));
