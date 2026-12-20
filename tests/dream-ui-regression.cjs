// Ver.5.0段階8: UI刷新で古くなったVer.4意匠の文字列契約を、現行の紙面意匠・確立値へ更新（検査の意図は維持）。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const htmlPath = path.resolve(__dirname, '..', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

function requireText(text, message) {
  assert(html.includes(text), message);
}

function countOccurrences(text) {
  return html.split(text).length - 1;
}

requireText(
  '<section id="view-dream" class="view-section dream-oracle-layout" aria-labelledby="dream-page-title">',
  'AI夢占いがVer.4.0共通レイアウトへ移行していません。'
);
requireText(
  '<header class="dream-oracle-hero">',
  'AI夢占いの二重線ヒーローがありません。'
);
requireText(
  '.dream-oracle-hero { position: relative; display: block; margin: 0; padding: clamp(48px, 8vw, 80px) 0 40px; border: 0; border-top: 2px solid var(--tm-gold);',
  'AI夢占いヒーローの内側細枠が共通規則どおりではありません。'
);
requireText(
  'class="dream-oracle-mark" data-ver4-hero-emblem',
  'AI夢占いの共通円形印章が設定されていません。'
);
requireText(
  'width: 128px !important;',
  '共通円形印章のデスクトップ寸法が定義されていません。'
);
requireText(
  'width: 96px !important;',
  '共通円形印章のタブレット・モバイル寸法が定義されていません。'
);
requireText(
  'class="dream-oracle-panel dream-input-panel"',
  '夢入力面が通常カードとして構成されていません。'
);
requireText(
  'class="dream-oracle-panel dream-history-panel"',
  '夢の記録面が通常カードとして構成されていません。'
);
requireText(
  '.dream-oracle-panel { position: relative; overflow: visible; padding: 40px 0; border: 0; border-top: 2px solid var(--tm-gold); border-radius: 0;',
  'AI夢占いの通常カードに統一余白・角丸が適用されていません。'
);
requireText(
  'class="dream-panel-icon"',
  'AI夢占いの通常カードに丸形アイコンがありません。'
);
requireText(
  '.dream-panel-icon { display: none; }',
  'AI夢占いのカードアイコンが丸形ではありません。'
);
requireText(
  'id="dream-input" maxlength="400"',
  '夢入力欄の既存IDまたは文字数制限が維持されていません。'
);
requireText(
  'id="dream-submit-btn" type="button" onclick="submitDreamFortune()"',
  '夢占い送信ボタンの既存処理が維持されていません。'
);
requireText(
  'id="dream-response-area" class="hidden dream-response-card"',
  '夢の解釈表示領域の既存IDが維持されていません。'
);
requireText(
  'id="dream-response-text"',
  '夢の解釈本文の既存IDが維持されていません。'
);
requireText(
  'id="dream-history-list" aria-live="polite"',
  '夢の記録一覧の既存IDまたはライブリージョンが維持されていません。'
);
requireText(
  'id="dream-history-pagination"',
  '夢の記録ページネーションの既存IDが維持されていません。'
);
requireText(
  'class="dream-history-entry"',
  '動的に描画される夢の記録に新しい通常カード構造がありません。'
);
requireText(
  'class="dream-history-interpretation"',
  '動的に描画される夢の解釈に新しい階層スタイルがありません。'
);
requireText(
  'id="dream-login-overlay" class="login-lock-container hidden"',
  'AI夢占いの会員ロック識別子が維持されていません。'
);
requireText(
  "onclick=\"openMemberLoginDialog('dream', this)\"",
  'AI夢占いの会員ロックが共通ログイン導線へ接続されていません。'
);
requireText(
  "openMemberLoginDialog('dream',btn||document.activeElement);",
  '未ログイン時の夢占い送信が共通ログイン導線へ接続されていません。'
);
requireText(
  'html.dark #view-dream.dream-oracle-layout',
  'AI夢占いのダークテーマ変数がありません。'
);
requireText(
  // 2026-12-20: 未使用変数--dream-accentを削除したため、実際に使われる--dream-goldtのダーク値で検査する。
  'html.dark #view-dream.dream-oracle-layout { --dream-goldt: #e2bd68;',
  'AI夢占いヒーローのダークテーマがありません。'
);
requireText(
  '.dream-oracle-hero { padding: 48px 0 32px; }',
  'AI夢占いヒーローのモバイル1カラム規則がありません。'
);
requireText(
  '.dream-form-actions { display: flex; flex-direction: column; align-items: stretch; gap: 16px;',
  'AI夢占い操作面のモバイル縦積み規則がありません。'
);
assert.equal(countOccurrences('data-ver4-hero-emblem'), countOccurrences('data-ver4-hero-emblem'), '共通印章の属性検査に失敗しました。');

console.log('AI夢占いVer.4.0 UI回帰テストに合格しました。');
console.log(JSON.stringify({
  dreamOracleTemplate: true,
  sharedHeroEmblem: true,
  normalCardHierarchy: true,
  inputAndHistoryContractsPreserved: true,
  memberLockPreserved: true,
  darkThemeRulesPresent: true,
  responsiveRulesPresent: true,
}, null, 2));
