const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// Ver.5.0 第1弾: ホーム画面の磨き上げ（タップ領域・押下状態・数字の安定・折返し・タッチホバー抑制）
const requiredRules = [
  // WCAG 2.5.8 の対象サイズ最小24pxを超え、推奨44px（2.75rem）に統一した操作要素
  '#view-home .home-v4-origin-toggle { display: inline-flex; min-height: 2.75rem;',
  '#view-home .home-v4-tabs button { display: inline-flex; min-height: 2.75rem;',
  '#view-home .home-v4-all-link { display: inline-flex; min-height: 2.75rem;',
  '#view-home .home-v4-release button { display: inline-flex; min-height: 2.75rem;',
  // 数字の桁ずれを防ぐ等幅数字（カウンタ・日付・記事メタ）
  ".home-v4-counter-copy strong { display: block; margin-top: 0.12rem; color: var(--home-ink); font-family: 'Zen Old Mincho', 'Shippori Mincho', serif; font-size: 1.7rem; font-weight: 700; line-height: 1.15; font-variant-numeric: tabular-nums; }",
  "font-size: 0.7rem; font-weight: 700; line-height: 1.4; font-variant-numeric: tabular-nums;",
  "font-size: 0.62rem; font-weight: 700; line-height: 1.4; white-space: nowrap; font-variant-numeric: tabular-nums;",
  // 見出しは行長を揃え、本文は孤立行を避ける（text-wrap）
  'font-weight: 900; letter-spacing: 0.035em; line-height: 1.2; text-wrap: balance;',
  'font-weight: 700; line-height: 1.3; text-wrap: balance;',
  'letter-spacing: 0.055em; line-height: 1.45; text-wrap: balance;',
  'font-size: clamp(0.9rem, 1.7vw, 1.02rem); line-height: 1.9; text-wrap: pretty;',
  'font-size: 0.82rem; line-height: 1.9; text-wrap: pretty;',
  // 長い記事タイトルの折返し
  'overflow: hidden; overflow-wrap: break-word; margin: 0;',
  // 押下フィードバック（タッチ操作でも状態が伝わる）
  '#view-home .home-v4-primary-action:active,',
  '#view-home .home-v4-discord-action:active { transform: translateY(0) scale(0.99); }',
  '#view-home .home-v4-shortcut:active,',
  '#view-home .home-v4-article-entry:active { transform: translateY(0) scale(0.99); box-shadow: 0 4px 10px rgba(68, 34, 28, 0.06); }',
  '#view-home .home-v4-origin-toggle:active { transform: translateY(0) scale(0.99); }',
  '#view-home .home-v4-tabs button:active { transform: scale(0.98); }',
  // タッチデバイスでホバーが張り付かないよう抑制する
  '@media (hover: none)',
  '#view-home .home-v4-origin-toggle:hover { transform: none; }',
];
for (const rule of requiredRules) {
  assert.ok(html.includes(rule), `Ver.5.0ホーム磨き上げ規則が不足しています: ${rule}`);
}

const staleRules = [
  '#view-home .home-v4-origin-toggle { display: inline-flex; min-height: 38px;',
  '#view-home .home-v4-tabs button { display: inline-flex; min-height: 38px;',
  '#view-home .home-v4-all-link { display: inline-flex; min-height: 38px;',
  '#view-home .home-v4-release button { display: inline-flex; min-height: 32px;',
];
for (const rule of staleRules) {
  assert.ok(!html.includes(rule), `旧サイズのタップ領域が残っています: ${rule}`);
}

// 重複していた .home-circle-container 定義は1つだけに統合されていること（.dark 指定は除く）
const circleRuleCount = (html.match(/^[ \t]*\.home-circle-container \{/gm) || []).length;
assert.strictEqual(circleRuleCount, 1, `.home-circle-container の重複定義が残っています: ${circleRuleCount}件`);

console.log('Ver.5.0ホーム磨き上げ（タップ領域・押下状態・等幅数字・text-wrap・hover抑制）の回帰テストに合格しました。');
