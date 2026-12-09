const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'assets/js/koi-musubi-omikuji.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/css/koi-musubi-omikuji.css'), 'utf8');

assert(html.includes('<script src="assets/js/koi-musubi-omikuji.js" defer></script>'), '恋結びみくじの遅延読み込みがありません。');
assert(js.includes("const KEY='tenmei_koi_musubi_v1'"), '恋結びみくじ専用の保存領域がありません。');
assert(js.includes("const RESET_HOUR=4"), '日次更新は午前4時基準でなければなりません。');
assert(js.includes("link.id='nav-koimusubi'"), 'サイドバーに独立した導線を追加していません。');
assert(js.includes("section.id='view-koimusubi'"), '専用ビューがありません。');
assert(js.includes("main.appendChild(section)"), '専用ビューがメイン領域に追加されません。');
assert(js.includes('14の恋愛状況'), '恋愛状況の選択肢を案内していません。');
assert(js.includes('12段階の運勢'), '12段階の運勢を案内していません。');
assert.equal((js.match(/\['(?:大大吉|大吉|中吉|小吉|吉|半吉|末吉|末小吉|凶|小凶|半凶|大凶)'/g) || []).length, 12, '運勢は12段階必要です。');
assert(js.includes('恋愛総合運') && js.includes('連絡運') && js.includes('今日の一歩'), '恋愛専用の鑑定項目が不足しています。');
assert(js.includes('恋の和歌') && js.includes('恋結びの轍'), '和歌と履歴の機能がありません。');
assert(js.includes('navigator.share') && js.includes('navigator.clipboard'), '共有・コピー機能がありません。');
assert(js.includes('window.print()'), '印刷・PDF保存の導線がありません。');
assert(js.includes('localStorage.setItem') && js.includes('localStorage.getItem'), '端末内保存がありません。');
assert(js.includes('相手の気持ちや未来の出来事を保証するものではありません。'), '占いの免責説明がありません。');
assert(js.includes('escapeHTML') || js.includes('function esc('), 'ユーザー選択値を安全にHTML化していません。');
assert(css.includes('#view-koimusubi') && css.includes('@media(max-width:760px)') && css.includes('@media print'), '専用スタイルのスコープ・モバイル・印刷対応がありません。');
assert(!js.includes('fetch(') && !js.includes('XMLHttpRequest'), '不要な外部通信を行ってはいけません。');

console.log('恋結びみくじの構造・機能・プライバシー回帰テストに合格しました。');
