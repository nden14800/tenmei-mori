const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
const rail = fs.readFileSync(path.resolve(__dirname, '..', 'assets/js/article-toc-rail.js'), 'utf8');

function requireText(text, message) {
  assert(html.includes(text), message);
}

// 2026-12-25: 旧「予約領域＋進捗バッジ＋残り時間詳細」契約はVer.5.0で
// 「本文を邪魔しない薄いトッププログレスバーのみ＋左端レールの進捗線」へ
// 置き換わったため、現行契約で検査する（進捗が記事詳細だけに出る意図は維持）。
[
  '本文を邪魔しない、薄いトッププログレスバーのみ。',
  '#reading-progress-bar { position: fixed; top: 0; left: 0; z-index: var(--tm-z-reading, 10050); width: 100%; height: 3px;',
  'body.reading-progress-active #reading-progress-bar.active {',
  '#reading-progress-fill { width: 100%; height: 100%; border-radius: 0; background: var(--tm-accent); transform: scaleX(0);',
  '#reading-progress-fill.is-complete { background: var(--tm-gold); }',
  '<div id="reading-progress-bar" role="progressbar" aria-label="記事の読書進捗" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div id="reading-progress-fill"></div></div>',
  'function startReadingProgress(viewId) {',
  "const isArticle = currentView === 'article-detail';",
  '読書進捗は長文記事の詳細画面だけに表示する。通常画面には出さない。',
  "document.body.classList.add('reading-progress-active');",
  'function stopReadingProgress() {',
  "window.removeEventListener('scroll', onReadingProgressScroll);",
  'function getCurrentArticleProgressPercent() {',
  'const travel = rect.height - window.innerHeight;',
  'return Math.max(0, Math.min(100, (-rect.top / travel) * 100));',
  'function onReadingProgressScroll() {',
  'function updateReadingProgress() {',
  "fill.style.transform = 'scaleX(' + (percent / 100) + ')';",
  "bar.setAttribute('aria-valuenow', String(roundedPercent));",
  "bar.setAttribute('aria-valuetext', roundedPercent + '%');",
  "if (percent >= 99.5) fill.classList.add('is-complete');",
  'startReadingProgress();',
].forEach((text) => requireText(text, `現行の読書進捗契約が不足しています: ${text}`));

// 旧バッジ・残り時間UIが復活していないこと
for (const legacy of ['reading-progress-badge', 'reading-progress-details-toggle', 'STANDARD_ARTICLE_READING_SPEED', 'setupReadingProgressControls']) {
  assert(!html.includes(legacy), `廃止済みの読書進捗UIが残っています: ${legacy}`);
}
// 低モーション対応
assert(/@media \(prefers-reduced-motion: reduce\) \{\s*#reading-progress-bar,\s*#reading-progress-fill \{ transition: none !important; \}/.test(html), '読書進捗バーの低モーション対応がありません。');
// 左端レールの進捗線も同じ進捗を表す
assert(html.includes('.article-toc-rail__progress { transform-origin: top center; transform: scaleY(var(--article-progress, 0));'), 'レール進捗線のCSSがありません。');
assert(rail.includes("rail.style.setProperty('--article-progress', progress.toFixed(4));"), 'レール進捗線がスクロールに連動していません。');

console.log('読書進捗（トップバー＋レール）の回帰テストに合格しました。');
