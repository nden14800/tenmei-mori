'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('<section class="history-control-bar"');
const end = html.indexOf('</section>', start);
assert.ok(start >= 0 && end > start, 'おみくじの轍の絞り込み区画がありません。');
const section = html.slice(start, end);
assert.match(section, /id="search-type-trigger"/, '運勢選択の既存コントロールがありません。');
assert.match(section, /id="search-keyword"[^>]*aria-label="ユーザー名で検索"/, 'ユーザー名検索に明示的なアクセシブル名がありません。');
assert.match(section, /id="search-date-start-trigger"/, '開始日の選択操作がありません。');
assert.match(section, /id="search-date-end-trigger"/, '終了日の選択操作がありません。');
assert.match(section, /onclick="filterHistory\(\)"/, '検索操作が維持されていません。');
assert.match(section, /id="history-reset-button"/, 'リセット操作が維持されていません。');

const cssStart = html.indexOf('<style id="history-filter-controls-unified">');
const cssEnd = html.indexOf('</style>', cssStart);
assert.ok(cssStart >= 0 && cssEnd > cssStart, '絞り込み専用の統一スタイルがありません。');
const css = html.slice(cssStart, cssEnd);
for (const selector of [
  '#view-history .tenmei-choice__trigger',
  '#view-history .tenmei-date__trigger',
  '#view-history .modern-filter-input',
  '#view-history .history-control-bar .btn-primary',
  '#view-history #history-reset-button',
]) {
  assert.ok(css.includes(selector), selector + ' の統一スタイルがありません。');
}
assert.match(css, /height:\s*64px\s*!important;/, '全コントロールの高さを64pxに統一してください。');
assert.match(css, /@media\s*\(max-width:\s*760px\)/, 'タブレット・スマートフォン向けの再配置がありません。');
assert.match(css, /grid-template-columns:\s*minmax\(0,\s*1fr\);/, '狭い画面で1列に再配置してください。');
assert.ok(!css.includes('pointer-events: none'), '操作を無効化する指定を追加しないでください。');

console.log('おみくじの轍・絞り込みコントロール回帰テストに合格しました。');
