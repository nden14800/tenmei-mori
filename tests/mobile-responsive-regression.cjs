// mobile-responsive.css は2027-01-02に削除済み。output.css の @import 残存による
// 全ページ404を防ぐため、削除状態と index.html 側のレスポンシブ規則を検査する。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const outputCss = fs.readFileSync(path.join(root, 'output.css'), 'utf8');
const middleware = fs.readFileSync(path.join(root, 'functions/_middleware.js'), 'utf8');

assert.ok(!fs.existsSync(path.join(root, 'mobile-responsive.css')), 'mobile-responsive.css は削除済みのはずです。');
assert.ok(!outputCss.includes('mobile-responsive.css'), 'output.css に削除済みCSSへの @import が残っています。');
assert.ok(!middleware.includes('mobile-responsive'), '_middleware.js の遮断リストに削除済みファイルが残っています。');
assert.ok(index.includes('viewport-fit=cover'), 'safe-area を有効にする viewport-fit=cover がありません。');

[
  '@media (max-width: 768px)',
  '@media (max-width: 760px)',
  'env(safe-area-inset-bottom',
  'env(safe-area-inset-top',
].forEach((rule) => {
  assert.ok(index.includes(rule), `レスポンシブ規則が不足しています: ${rule}`);
});

console.log('mobile-responsive.css 削除状態・レスポンシブ基本ルール検査に合格しました。');
