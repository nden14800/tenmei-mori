const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
const labStart = html.indexOf('<section id="view-lab"');
const nextView = html.indexOf('<section id="view-prefecture"', labStart);
const labSection = labStart >= 0 && nextView > labStart ? html.slice(labStart, nextView) : '';
const developerStart = html.indexOf('<section id="view-developer"');
const privacyStart = html.indexOf('<section id="view-privacy"', developerStart);
const developerSection = developerStart >= 0 && privacyStart > developerStart ? html.slice(developerStart, privacyStart) : '';
assert(labSection, 'TENMEI Labs画面を抽出できません。');
assert(developerSection, '開発者について画面を抽出できません。');

for (const retired of ['幽玄の霧', '黄金の神域', '迎春・雅モード']) {
  assert(!labSection.includes(retired), '廃止済みLabs機能が現行画面に残っています: ' + retired);
}
for (const retired of ['switch-mist', 'switch-gold', 'switch-newyear', 'mist-container', 'theme-newyear', 'TenmeiLab', 'lab-modal']) {
  assert(!html.includes(retired), '廃止済みLabs機能の実装が残っています: ' + retired);
}
assert(!labSection.includes('_trySecretWord'), '合言葉入力が会員限定Labsに残っています。');
assert(!labSection.includes('checkMaintenance(true)'), 'メンテナンス確認が会員限定Labsに残っています。');
assert.equal((labSection.match(/labs-experiment-card/g) || []).length, 1, 'Labsは結果札の試作カード1件だけに整理してください。');
assert(labSection.includes('おみくじ結果札・デザイン試作室'), '新しい結果札デザイン試作がありません。');
assert(labSection.includes('<dialog id="lab-slip-studio-dialog"'), '試作室はネイティブdialogで表示してください。');
assert(labSection.includes('EXPERIMENT / PREVIEW ONLY'), '試作表示であることが明示されていません。');
assert(labSection.includes('実際の結果・履歴・共有画像は変更されません'), '実データに影響しないことが説明されていません。');
for (const variant of ['classic', 'editorial', 'minimal']) {
  assert(labSection.includes('data-slip-variant="' + variant + '"'), '試作レイアウトがありません: ' + variant);
}
const controllerStart = html.indexOf('window.TenmeiSlipStudio = Object.freeze({');
const controllerEnd = html.indexOf('\n});\nconst labSlipDialog', controllerStart);
assert(controllerStart >= 0 && controllerEnd > controllerStart, '試作室の制御APIがありません。');
const controller = html.slice(controllerStart, controllerEnd);
assert(controller.includes('.showModal()') && controller.includes('.close()'), 'ネイティブdialogの開閉がありません。');
assert(!controller.includes('localStorage') && !controller.includes('saveLabSettings'), '試作室の選択が保存設定へ影響しています。');

assert(developerSection.includes('<details class="developer-study-tool-disclosure"><summary><span>隠しコマンドの合言葉を入力する</span><i class="bi bi-chevron-down developer-study-tool-chevron" aria-hidden="true"></i></summary>'), '開発者向け確認機能の開閉矢印がありません。');
assert(html.includes('.developer-study-tool-disclosure summary{display:flex;align-items:center;justify-content:space-between;gap:16px;'), '開発者向け開閉矢印の位置が他の開閉項目と統一されていません。');
assert(html.includes('.developer-study-tool-disclosure[open] .developer-study-tool-chevron{transform:rotate(180deg)'), '開閉状態に応じた矢印の向きが定義されていません。');
assert(html.includes('.developer-study-tool-disclosure summary:focus-visible'), '開閉項目のキーボードフォーカス表示がありません。');
assert(developerSection.includes('id="developer-secret-input"'), '合言葉入力が開発者ページへ移動していません。');
assert(developerSection.includes('window._trySecretWord'), '移動後の合言葉欄が既存エンジンに接続されていません。');
assert(developerSection.includes('class="developer-study-maintenance-tool"'), 'メンテナンス画面プレビューが開発者ページへ移動していません。');
assert(html.includes('.developer-study-maintenance-tool h3{margin:0;color:var(--tm-text);font-family:var(--tm-font-body);font-size:18px;font-weight:700;line-height:1.6}'), 'メンテナンス画面プレビューの見出しフォントが共通本文フォントに統一されていません。');
assert(developerSection.includes('onclick="checkMaintenance(true)"'), 'メンテナンスプレビューが既存のテスト表示処理に接続されていません。');
assert(!developerSection.includes('LabAuth.isVerified'), '開発者ページの確認機能に会員ログイン判定が残っています。');
assert(developerSection.includes('サーバーのメンテナンス状態や他の利用者の画面には影響しません'), 'メンテナンスプレビューの影響範囲が明示されていません。');

assert(html.includes("localStorage.removeItem('tenmei_lab_detailed_config')"), '旧霧設定の保存キーが移行時に削除されません。');
for (const key of ['mist', 'gold', 'newyear']) {
  assert(html.includes('delete settings.' + key), '旧設定キーの除去処理がありません: ' + key);
}
assert(html.includes('合言葉を見つけたら、「開発者について」の「開発者向け確認機能」から入力して確かめられます。'), '使い方の合言葉案内が新しい配置へ追随していません。');
assert(html.includes('TENMEI Labs は会員限定です'), 'Labsの会員限定ゲートが維持されていません。');

console.log('TENMEI Labs再編・開発者ツール移設の回帰テストに合格しました。');
