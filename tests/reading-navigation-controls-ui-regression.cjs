const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
const rail = fs.readFileSync(path.resolve(__dirname, '..', 'assets/js/article-toc-rail.js'), 'utf8');

// 2026-12-25: 旧「リスト型ナビゲーション＋読書中バッジ」契約はVer.5.0で
// 「開閉式目次（details）＋左端セクションレール」へ置き換わったため、現行契約で検査する。
[
  '記事読書レイアウト・目次',
  '.article-toc-details { margin: 0; border: 0; border-top: 2px solid var(--tm-gold);',
  '.article-toc-summary { display: flex; min-height: var(--tm-control-height);',
  '.article-toc-unified__list {',
  'flex-direction: column;',
  '.article-toc-unified__item {',
  '.article-toc-unified__link { position: relative; display: flex; min-height: var(--tm-control-height);',
  '.article-toc-unified__link.is-active { color: var(--tm-text) !important; border-left: 2px solid var(--tm-accent);',
  '.article-toc-rail { position: fixed; top: 50%; left: var(--tm-nav-width, 104px);',
  '.article-toc-rail__caption { position:absolute;',
  'writing-mode:horizontal-tb;',
  '@media (max-width: 1024px) {',
  '.article-toc-rail { display: none !important; }',
  '.tenmei-choice__option-detail { display: none; }',
  '.tenmei-choice__options { display: grid; max-height: 294px; gap: 1px;',
].forEach((text) => assert(html.includes(text), `現行の読書・選択UIの契約が不足しています: ${text}`));

assert(!html.includes('READING NAVIGATION'), '旧式の英語ラベルを読書ナビゲーションに残してはいけません。');
assert(html.includes("container.classList.add('article-toc-unified');"), '記事目次の既存コンテナ契約を維持する必要があります。');
assert(html.includes("target.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});"), '目次のスムーズスクロール（低モーション時は即時）を維持する必要があります。');
assert(rail.includes("rail.style.setProperty('--article-progress', progress.toFixed(4));"), '読書レールの進捗線がスクロールに連動していません。');

console.log('reading navigation and custom control UI regression passed');
