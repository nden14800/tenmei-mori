const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
  .map((match) => match[1])
  .join('\n');

function getRules(selector) {
  return [...styles.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((match) => match[1].split(',').some((part) => part.trim() === selector))
    .map((match) => match[2]);
}

function assertRule(selector, pattern, message) {
  const relevantRules = getRules(selector).filter((rule) =>
    /(?:font-size|background|box-shadow|border-left|border-top|border-radius|border)\s*:/.test(rule)
  );
  assert.ok(relevantRules.length > 0, selector + ' の対象CSS宣言がありません。');
  assert.ok(relevantRules.every((rule) => pattern.test(rule)), message);
}

// 本文は画面幅によらず17px。キャプションだけ14pxの補助文字にする。
assertRule('.tmh-lead', /font-size:\s*17px;/, '変遷画面のリード文を17pxに揃えてください。');
assertRule('.tmh-redline', /font-size:\s*17px;[^}]*line-height:\s*1\.8;/, '強調説明文を17px・行間1.8に揃えてください。');
assertRule('.tmh-summary', /font-size:\s*17px;/, '年表の説明文を17pxに揃えてください。');
assertRule('.tmh-cols p', /font-size:\s*17px;/, '時代説明の本文を17pxに揃えてください。');
assertRule('.tmh-event-text', /font-size:\s*17px;/, '出来事の本文を17pxに揃えてください。');
assertRule('.tmh-transition > p', /font-size:\s*17px;/, '遷移期の本文を17pxに揃えてください。');
assertRule('.tmh-next-desc', /font-size:\s*17px;/, '次の画面の説明文を17pxに揃えてください。');
assertRule('.tmh-stats button', /font-size:\s*16px;/, '上部の操作ラベルを16pxに揃えてください。');
assertRule('.tmh-compare-btn', /font-size:\s*16px;/, '比較操作を16pxに揃えてください。');
assertRule('.tmh-next-go', /font-size:\s*16px;/, '次の画面への操作ラベルを16pxに揃えてください。');
assertRule('.tmh-figure figcaption', /font-size:\s*14px;/, '画像キャプションを14pxに揃えてください。');
assertRule('.tmh-lightbox-figure figcaption', /font-size:\s*14px;/, '拡大画像のキャプションを14pxに揃えてください。');

// 詳細パネル・次画面導線・遷移期は、Ver.5.0の紙面表現に寄せる。
assertRule('.tmh-panel', /border-left:\s*2px solid var\(--tm-accent\);[^}]*background:\s*transparent;[^}]*box-shadow:\s*none;/,
  '展開パネルはカード面・影を使わず、左罫線で表現してください。');
assertRule('.tmh-next-card', /border:\s*0;[^}]*border-top:\s*2px solid var\(--tm-gold\);[^}]*border-radius:\s*0;[^}]*background:\s*transparent;/,
  '次の画面への導線は角丸カードではなく紙面の罫線行にしてください。');
assertRule('.tmh-transition', /border-top:\s*2px solid var\(--tm-gold\);[^}]*background:\s*transparent;/,
  '遷移期は色面ではなく金色の罫線で区切ってください。');

// 年表・画像比較・ライトボックスの機能や画像フレームは維持する。
assert(html.includes('class="tmh-timeline"'), '時代の比例タイムラインを維持してください。');
assert(html.includes('class="tmh-compare"'), '画面比較領域を維持してください。');
assert(html.includes('class="tmh-lightbox"'), '画像拡大表示を維持してください。');

console.log('変遷画面のVer.5.0共通意匠回帰テストに合格しました。');


// 一周年メッセージは、実際の沿革・機能の歩み・今後の方針を具体的に伝える。
const anniversaryStart = html.indexOf('id="site-history-first-year-title"');
const anniversaryEnd = html.indexOf('</section>', anniversaryStart);
assert.ok(anniversaryStart >= 0 && anniversaryEnd > anniversaryStart, '一周年メッセージの区画が見つかりません。');
const anniversaryCopy = html.slice(anniversaryStart, anniversaryEnd);
for (const phrase of [
  '2025年12月10日', '2025年12月25日', '2026年1月2日',
  '12星座', '参拝の記録', 'AIによる案内', 'Ver.5.0「紙面の杜」',
  '二年目から、その先へ', '多言語表示', '社務所だより', '更新の軌跡',
  '抽選や確率'
]) {
  assert.ok(anniversaryCopy.includes(phrase), '一周年メッセージに具体的な歩み・方針が不足しています: ' + phrase);
}
assert.ok(anniversaryCopy.length >= 2600, '一周年メッセージが十分な内容量になっていません。');
