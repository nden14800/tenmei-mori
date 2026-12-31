'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');

function requireFontSize(selector, expected, message) {
  const start = html.indexOf(selector);
  assert(start >= 0, selector + ' のスタイルが見つかりません。');
  const ruleStart = html.indexOf('{', start);
  const ruleEnd = html.indexOf('}', ruleStart);
  assert(ruleStart > start && ruleEnd > ruleStart, selector + ' のCSSルールを抽出できません。');
  const rule = html.slice(ruleStart + 1, ruleEnd);
  assert(rule.includes('font-size: ' + expected), message);
}

[
  ['.omikuji-lucky-note {', '14px', 'おみくじ結果の補助文を14px以上にしてください。'],
  ['.omikuji-lucky-label {', '14px', 'おみくじ結果の縦書きラベルを14px以上にしてください。'],
  ['.omikuji-lucky-val {', '14px', 'おみくじ結果の縦書き本文を14px以上にしてください。'],
  ['.howto-guide-hero-seal span {', '14px', '使い方画面の印章ラベルを14px以上にしてください。'],
  ['#view-home .home-v4-seal span {', '14px', 'ホーム画面の印章ラベルを14px以上にしてください。'],
  ['.chart-axis-text {', '14px', 'グラフの縦軸ラベルを14px以上にしてください。'],
  ['.chart-axis-text-right {', '14px', 'グラフの右軸ラベルを14px以上にしてください。'],
].forEach(([selector, size, message]) => requireFontSize(selector, size, message));

console.log('Ver.5の画面内文字サイズ回帰テストに合格しました。');
