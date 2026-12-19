// Ver.5.0段階8: UI刷新で古くなったVer.4意匠の文字列契約を、現行の紙面意匠・確立値へ更新（検査の意図は維持）。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'mobile-responsive.css'), 'utf8');
const outputCss = fs.readFileSync(path.join(root, 'output.css'), 'utf8');

assert.ok(
  outputCss.startsWith('@import url("./mobile-responsive.css");'),
  '共通レスポンシブCSSが出力スタイルシートから読み込まれていません。'
);

[
  'box-sizing: border-box',
  'text-size-adjust: 100%',
  'max-width: 100%',
  '@media (max-width: 1366px)',
  '@media (max-width: 1024px)',
  '@media (max-width: 760px)',
  '@media (max-width: 430px)',
  '@media (max-width: 360px)',
  '@media (orientation: landscape) and (max-height: 500px)',
  '@media (prefers-reduced-motion: reduce)',
  'max-height: calc(100dvh - 0.75rem)',
  'overflow-x: auto',
  'max-height: 92dvh !important;',
  'font-size: 17px !important;',
].forEach((rule) => {
  assert.ok(css.includes(rule), `共通レスポンシブ規則が不足しています: ${rule}`);
});

console.log('共通レスポンシブCSSの読み込み・基本ルール検査に合格しました。');
[
  '/* Ver.5.0 hero parity: account settings + member pass.',
  'html body #view-profile .account-settings-hero,',
  'html body #view-auth .auth-passport-hero',
  'font-size: var(--tm-heading-main-size, clamp(2rem, 6vw + .75rem, 3.75rem)) !important;',
  'font-weight: 700 !important;',
  'letter-spacing: .04em !important;',
  'border-top: 2px solid var(--tm-gold, #c5a059) !important;',
  'html body #view-profile .account-settings-hero-mark,',
  'display: none !important;',
  '@media (max-width: 760px)',
  'padding: 48px 0 32px !important;',
].forEach((rule) => {
  assert.ok(css.includes(rule), 'アカウント設定・参拝証ヒーローの共通デザイン規則が不足しています: ' + rule);
});
