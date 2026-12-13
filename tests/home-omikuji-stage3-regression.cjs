// 段階3（ホームB案・おみくじフロー）の契約を検証する。
// - ホームが左寄せ主役＋右列（今日は何の日・新着読み物）構成で、動的IDが維持されていること
// - 抽選演出が2.6秒でタップスキップでき、抽選確率データが不変であること
// - 結果が 運勢→ひとこと（AI相談）→保存→共有→次 の順であること
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const homeSection = html.match(/<section id="view-home"[\s\S]*?<section id="view-omikuji-mindset"/)?.[0] || '';
assert(homeSection, 'ホーム画面を抽出できません。');

// ホームB案の構成
assert(homeSection.includes('class="tm-home2"'), 'ホームの土台レイアウト（tm-home2）がありません。');
assert(homeSection.includes('class="tm-home2-hero"'), 'ホームの主役エリア（tm-home2-hero）がありません。');
assert(homeSection.includes('class="tm-home2-side"'), 'ホーム下段の右列（tm-home2-side）がありません。');
assert(homeSection.includes('class="tm-home2-cta"'), 'ホームの朱ボタン（tm-home2-cta）がありません。');
assert(html.includes('writing-mode: vertical-rl'), '縦書き題字の指定がありません。');
assert(homeSection.includes('tm-home2-tube'), 'おみくじ筒の描画がありません。');
assert(homeSection.includes('<h1 id="home-page-title"'), 'ホームの見出しIDが失われています。');
assert(!homeSection.includes('home-v4-shortcuts'), '旧クイックアクセスがホームに残っています（ナビへ移管済み）。');
assert(!homeSection.includes('home-v4-hero'), '旧ヒーローがホームに残っています。');

// 動的IDと接続先が維持されること（JSが書き込む要素）
for (const id of [
  'welcome-date', 'welcome-username', 'worshipper-counter', 'live-counter',
  'today-anniv-card', 'today-anniv-date', 'today-anniv-body',
  'home-news-list', 'home-column-list',
  'home-tab-news-btn', 'home-tab-column-btn', 'home-tab-more-btn',
  'home-description-area', 'desc-arrow-icon',
]) {
  assert(homeSection.includes(`id="${id}"`), `ホームの動的要素が失われています: ${id}`);
}
for (const handler of ['startOmikuji()', 'openDiscordInvite()', 'toggleHomeDescription()', 'switchHomeTab(', 'openVerHistory()']) {
  assert(homeSection.includes(handler), `ホームの接続先が失われています: ${handler}`);
}

// おみくじフロー画面の動的ID
for (const id of ['omikuji-mindset-title', 'mindset-skip-checkbox', 'omikuji-draw-title', 'omikuji-pool', 'omikuji-result-title', 'result-card-outer', 'result-ai-consult', 'worry-input', 'worry-submit-btn']) {
  assert(html.includes(`id="${id}"`), `おみくじフローの要素が失われています: ${id}`);
}
assert(html.includes('onclick="proceedToDraw()"'), '心構えから授与所への接続が失われています。');
assert(html.includes('onclick="addOmikuji()"'), '札の追加導線が失われています。');

// 抽選演出（2.6秒・タップスキップ・減少設定時は即時）
assert(html.includes("progressRing.style.animation = 'omikuji-countdown-v4-progress 2.6s linear forwards'"), '抽選演出の2.6秒指定がありません。');
assert(html.includes("overlay.addEventListener('pointerdown', finishCountdown)"), '抽選演出のタップスキップがありません。');
assert(html.includes('if(window.labSpeedMode) {') && html.includes('if (reduceMotion) {'), '抽選演出の省略条件（神速／動きを減らす）がありません。');
assert(html.includes('画面をタップすると、待たずに結果へ進めます'), 'タップスキップの案内文がありません。');

// 抽選確率データ（48パターン＝12運勢×4）は不変
const resultsSegment = html.slice(html.indexOf('const omikujiResults = ['), html.indexOf('const detailTexts'));
const patternCount = (resultsSegment.match(/\{ type: "/g) || []).length;
assert.strictEqual(patternCount, 48, 'おみくじ結果データの件数が変わっています（確率は不変であること）。');

// 結果の順序（運勢カード → AIひとこと → 保存 → 共有 → 次）
const order = ['result-card-outer', 'result-ai-consult', 'result-v4-action-group--save', 'result-v4-action-group--share', 'result-v4-action-group--next']
  .map((marker) => html.indexOf(marker));
assert(order.every((pos) => pos >= 0), '結果画面のブロックが不足しています。');
assert.deepStrictEqual(order, [...order].sort((a, b) => a - b), '結果の順序が運勢→ひとこと→保存→共有→次になっていません。');

// 保存・共有・AI相談の接続先が維持されていること
for (const handler of ['downloadResultAsPDF()', 'generateResultImage()', 'shareToX()', 'shareToDiscord()', 'submitWorryConsult()']) {
  assert(html.includes(handler), `結果画面の接続先が失われています: ${handler}`);
}

console.log('ホーム・おみくじフロー（段階3）の回帰テストに合格しました。');
console.log(JSON.stringify({
  homeLayout: 'B案（左主役＋右列）',
  drawDurationMs: 2600,
  tapSkip: true,
  oddsPatterns: patternCount,
  resultOrder: ['運勢', 'ひとこと', '保存', '共有', '次'],
}, null, 2));
