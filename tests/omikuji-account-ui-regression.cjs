const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const htmlPath = path.resolve(__dirname, '..', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const middleware = fs.readFileSync(path.resolve(__dirname, '..', 'functions/_middleware.js'), 'utf8');
const iconSystemCss = fs.readFileSync(path.resolve(__dirname, '..', 'assets/css/tenmei-icon-system.css'), 'utf8');
const mindsetSection = html.match(/<section id="view-omikuji-mindset"[\s\S]*?<section id="view-draw"/)?.[0] || '';
const drawSection = html.match(/<section id="view-draw"[\s\S]*?<section id="view-result"/)?.[0] || '';
const resultSection = html.match(/<section id="view-result"[\s\S]*?<section id="view-zodiac"/)?.[0] || '';
const profileSection = html.match(/<section id="view-profile"[\s\S]*?<!-- ビュー: おみくじの轍/)?.[0] || '';
const ver4StyleBlock = html.match(/\/\* ================================================================\n                       Ver\.4\.0 おみくじ導線[\s\S]*?<\/style>/)?.[0] || '';

assert(mindsetSection, 'おみくじ前の心構えを抽出できません。');
assert(drawSection, '天命の授与所を抽出できません。');
assert(resultSection, 'おみくじ結果を抽出できません。');
assert(profileSection, 'アカウント設定を抽出できません。');
assert(ver4StyleBlock, 'おみくじ導線のVer.4.0最終スタイルを抽出できません。');

function requireText(text, message) {
  assert(html.includes(text), message);
}

function requireIn(section, text, message) {
  assert(section.includes(text), message);
}

[
  'class="view-section omikuji-mindset-v4"',
  'class="omikuji-mindset-v4-hero"',
  'id="omikuji-mindset-title"',
  'data-ver4-hero-emblem',
  'onclick="proceedToDraw()"',
  'class="omikuji-mindset-v4-progress"',
  'class="omikuji-mindset-v4-ritual"',
  'class="omikuji-mindset-v4-ready"',
  'id="mindset-skip-checkbox"',
].forEach((text) => requireIn(mindsetSection, text, `心構えの既存操作またはVer.4.0構造が失われています: ${text}`));

[
  'class="view-section omikuji-draw-v4"',
  'omikuji-draw-v4-hero',
  'id="omikuji-draw-title"',
  'class="omikuji-draw-v4-guidance"',
  'class="omikuji-draw-v4-pool-panel"',
  'class="omikuji-draw-v4-explore"',
  'id="omikuji-pool"',
  'onclick="addOmikuji()"',
  'class="btn-primary omikuji-v4-more-btn"',
].forEach((text) => requireIn(drawSection, text, `天命の授与所の既存操作またはVer.4.0構造が失われています: ${text}`));

[
  'id="countdown-overlay" role="status" aria-live="assertive"',
  'class="omikuji-countdown-v4-surface"',
  'class="omikuji-countdown-v4-ring"',
  'class="omikuji-countdown-v4-ring-progress"',
  'id="countdown-number"',
  "function drawResult(element) {",
  "async function showResultDetail(isNewDraw, dataOverride = null) {",
  "if(window.labSpeedMode) {",
  "progressRing.style.animation = 'omikuji-countdown-v4-progress 5s linear forwards';",
  "let omikujiSelectionInProgress = false;",
  "function selectOmikujiStick(stick) {",
  "document.createElement('button')",
  "stick.type = 'button';",
  "stick.setAttribute('role', 'button');",
  "stick.tabIndex = 0;",
  "stick.addEventListener('click', function(event) {",
  "event.key === 'Enter' || event.key === ' '",
  "selectOmikujiStick(this);",
  "if (item instanceof HTMLButtonElement) item.disabled = true;",
].forEach((text) => requireText(text, `結果待機・神速の祈りの既存導線またはVer.4.0構造が失われています: ${text}`));

[
  'class="view-section omikuji-result-v4"',
  'class="omikuji-result-v4-hero"',
  'class="omikuji-result-v4-hero"',
  'class="result-v4-reading-guide result-screen-only"',
  'class="result-v4-action-group result-v4-action-group--save"',
  'class="result-v4-action-group result-v4-action-group--next"',
  'class="result-v4-action-group result-v4-action-group--share"',
  'id="result-card-outer"',
  'id="result-ai-consult"',
  'id="worry-input"',
  'onclick="submitWorryConsult()"',
  'class="result-actions-container result-v4-actions"',
  'onclick="generateResultImage()"',
  'onclick="downloadResultAsPDF()"',
  'onclick="shareToX()"',
  'onclick="shareToDiscord()"',
].forEach((text) => requireIn(resultSection, text, `結果画面の既存操作またはVer.4.0構造が失われています: ${text}`));

[
  'class="view-section account-settings-page"',
  'aria-label="アカウント設定"',
  'id="profile-dashboard-content"',
  'function renderSettingsDashboard() {',
  'class="account-settings-v2"',
  'class="account-settings-v2-profile"',
  'class="account-settings-v2-form"',
  'onclick="updateAccountSettings()"',
  'onclick="deleteAccount()"',
  'id="account-details-heading"',
  'id="account-connection-heading"',
  'id="account-actions-heading"',
].forEach((text) => requireText(text, `アカウント設定の既存機能またはVer.4.0構造が失われています: ${text}`));

[
  '.omikuji-mindset-v4-hero,',
  '.omikuji-draw-v4-hero {',
  '.omikuji-mindset-v4-progress ol {',
  '.omikuji-draw-v4-guidance-list li {',
  '.omikuji-countdown-v4-ring {',
  '.result-v4-reading-guide,',
  '.result-v4-actions {',
  'grid-template-columns: minmax(0, 1fr) 128px;',
  'border-radius: 28px;',
  'inset: 12px;',
  '.omikuji-v4-mark[data-ver4-hero-emblem] {',
  'width: 128px;',
  'height: 128px;',
  '.omikuji-result-v4-hero{',
  '.result-v4-consult,',
  '.profile-bento-grid > .stats-card-interactive {',
  'html:not(.dark) .omikuji-mindset-v4-hero-meta span,', // 2026-12-20: html:not(.dark)旧ヒーロー本体規則は紙面化規則に上書きされる死に宣言だったため、残るライト用メタ規則で検査
  'html:not(.dark) .omikuji-result-v4-hero{',
  '@media (max-width: 700px) {',
].forEach((text) => requireIn(ver4StyleBlock, text, `Ver.4.0共通意匠規則が失われています: ${text}`));
// 2026-12-20: 未使用のprofile-v4系CSSを削除したため、存在検査を不在検査へ置き換える（検査の弱体化ではない）。
assert(!html.includes('profile-v4-'), '未使用のprofile-v4系CSS・クラスが残っています。');

const stickAccessibilityRule = ver4StyleBlock.match(/\.omikuji-draw-v4 \.omikuji-stick\s*\{([\s\S]*?)\}/)?.[1] || '';
assert(stickAccessibilityRule.includes('outline-offset'), 'おみくじ棒はキーボード利用時のフォーカス表示を備える必要があります。');
assert(!/(?:width|height|border-radius|background|transform)\s*:/.test(stickAccessibilityRule), 'おみくじ棒の視覚意匠をVer.4.0最終スタイルで変更してはいけません。');
assert(!ver4StyleBlock.includes('#result-card-outer {'), 'おみくじ結果札の意匠をVer.4.0最終スタイルで変更してはいけません。');



assert(!html.includes('bi-google'), 'GoogleロゴはBootstrap Iconsと公式ロゴで混在させてはいけません。');
assert(html.includes('assets/brand/google-g.svg'), 'Google公式の最新グラデーションGロゴを同一オリジンで共通利用していません。');
assert(!html.includes('developers.google.com/static/identity/images/g-logo.png'), 'Google公式Gロゴを外部ホットリンクしてはいけません。');
assert(!middleware.includes('developers.google.com/static/identity/images/g-logo.png'), 'CSPに不要なGoogle公式Gロゴの外部読み込み元が残っています。');
assert(html.includes('data-google-brand-mark'), 'ログイン画面が共通Googleロゴの描画先を持っていません。');
assert(html.includes('Googleで続ける'), 'Googleログインの案内・操作名が統一されていません。');
assert(html.includes('.auth-feature-table-wrap'), '参拝証の機能比較が紙面UIの表ラッパーを使用していません。');
assert(html.includes('AI夢占いと夢の記録'), '会員限定のAI夢占い・夢の記録の説明がありません。');
assert(html.includes("document.querySelectorAll('[data-google-brand-mark]')"), 'ログイン画面に共通Googleロゴを適用する処理がありません。');
assert(html.includes("section.icon === 'google-brand-mark' ? googleBrandMark"), '更新履歴のGoogleロゴが共通ブランド表示を使用していません。');
assert(!profileSection.includes('profile-v4-context-list'), 'アカウント概要と詳細セクションを重複表示してはいけません。');
assert(!profileSection.includes('profile-v4-hero'), 'アカウント設定のヒーローを二重表示してはいけません。');

assert(html.indexOf('const googleBrandMark') >= 0 && html.indexOf('const googleBrandMark') < html.indexOf('function renderSettingsDashboard()'), 'Googleロゴは複数画面から利用できる共通スコープで定義してください。');
const accountRenderer = html.slice(html.indexOf('async function renderSettingsDashboard()'), html.indexOf('function renderProfilePage'));
assert(accountRenderer.includes('account-settings-v2'), '新しいアカウント設定UIがありません。');
assert(accountRenderer.includes('class="account-settings-hero"'), 'アカウント設定の最上部は他ページと同じ共通の見出し帯を使用してください。');
assert(!accountRenderer.includes('profile-v4-hero'), 'アカウント設定の最上部に巨大な共通ヒーローを戻してはいけません。');
assert(accountRenderer.includes('account-settings-hero-mark'), 'アカウント設定の見出しに統一されたアイコンがありません。');
assert(accountRenderer.includes('ユーザー名・パスワードの変更、Google連携、ログアウトやアカウント削除を管理できます。'), 'アカウント設定の説明を実際の機能と一致させてください。');
assert(accountRenderer.includes("let authMethod = null;"), 'ログイン方式の取得失敗をメール方式と誤認しないでください。');
assert(accountRenderer.includes('取得できませんでした。ページを再読み込みして確認してください。'), 'ログイン方式の取得失敗時に誤った状態を表示してはいけません。');
assert(accountRenderer.includes('Google連携済み') === false, '旧Google連携ステータスの文言が残っています。');
assert(accountRenderer.includes('Googleのみ'), 'Google専用ログイン状態を明確に表示してください。');
assert(accountRenderer.includes('padding:40px 0; border:0; border-top:2px solid var(--tm-gold); border-radius:0; background:transparent; box-shadow:none;'), 'アカウント概要は他画面と同じ紙面意匠（金罫・透明背景・影なし）を使用してください。');
assert(!accountRenderer.includes('account-settings-v2-settings-link'), '環境・表示設定への重複導線をアカウント画面に置いてはいけません。');
assert(!accountRenderer.includes('.account-settings-v2-hero { display:flex'), 'アカウント設定だけの独自ヒーローCSSを残してはいけません。');
assert(!accountRenderer.includes('AppConfig.toggle('), '環境・表示設定の操作をアカウント画面に重複配置してはいけません。');
assert(!accountRenderer.includes('resetAllSettings()'), '環境設定の初期化操作をアカウント画面に重複配置してはいけません。');
// 環境・表示設定は専用画面に集約し、アカウント画面には重複導線を置かない。

const accountStart = html.indexOf('async function renderSettingsDashboard()');
const accountEnd = html.indexOf('function renderProfilePage', accountStart);
const accountSource = html.slice(accountStart, accountEnd);
assert(accountSource.includes('account-settings-v2-kicker'), 'アカウント設定の各セクションに識別アイコン付きのキッカーが必要です。');
assert(!accountSource.includes('loadUserProfile('), '廃止済みの公開プロフィール機能をアカウント設定から復活させてはいけません。');
assert(!accountSource.includes('公開プロフィール'), '廃止済みの公開プロフィールへの導線を表示してはいけません。');
assert(accountSource.includes("onclick=\"showView('history')\""), '参拝履歴へのショートカットがありません。');
assert(accountSource.includes('account-settings-v2-shortcuts'), '参拝履歴ショートカットのレイアウトがありません。');
assert(!accountSource.includes('.account-settings-v2 .profile-v4-hero {'), 'アカウント設定だけのヒーロー寸法上書きを残してはいけません。');
assert(!accountSource.includes('.account-settings-v2 .profile-v4-mark[data-ver4-hero-emblem]'), 'アカウント設定だけのヒーロー印章上書きを残してはいけません。');
assert(accountSource.includes('class="account-settings-hero"'), '最上部は他画面と同じ共通の見出し帯を使用してください。');
assert(!accountSource.includes('profile-v4-hero'), '最上部に旧来の巨大なヒーロー型を復活させてはいけません。');

assert(html.includes('class="omikuji-draw-v4-show-guide" onclick="resetMindsetSkipPreference()"'), '授与所から心構えの案内を再表示する操作がありません。');
assert(html.includes("localStorage.removeItem('tenmei_mindset_skip')"), '案内の省略設定をサイト内から解除できません。');
assert(html.includes('#view-draw .omikuji-draw-v4-show-guide:focus-visible'), '案内再表示ボタンにキーボードフォーカス表示がありません。');
const guideRule = iconSystemCss.match(/#view-draw \.omikuji-draw-v4-show-guide\s*\{([^}]*)\}/)?.[1] || '';
assert.match(guideRule, /min-height:\s*48px;/, '案内再表示ボタンは48px以上の操作領域を確保してください。');
assert.match(guideRule, /border-radius:\s*var\(--tm-radius-s, 8px\);/, '案内再表示ボタンは共通の角丸8pxを使用してください。');
assert.match(guideRule, /font-size:\s*14px;/, '案内再表示ボタンの文字は共通の14pxに揃えてください。');
assert.match(guideRule, /line-height:\s*1\.5;/, '案内再表示ボタンの行間を共通値に揃えてください。');
const shareSupportRule = html.match(/#view-result:not\(\.printing\) \.result-v4-action-group--share \.action-card-btn\.grid-span-full > small\s*\{([^}]*)\}/)?.[1] || '';
assert.match(shareSupportRule, /font-size:\s*14px;/, '結果画面の共有補助文を14pxに揃えてください。');
assert(html.includes('.omikuji-lucky-note { margin: -12px 0 0; text-align: center; font-size: 14px;'), '結果札の補助文をVer.5共通の14pxへ揃えてください。');
assert(html.includes('.omikuji-lucky-label {\n            writing-mode: vertical-rl;\n            text-orientation: mixed;\n            font-size: 14px;'), '結果札の縦書きラベルを14pxへ揃えてください。');
assert(html.includes('.omikuji-lucky-val {\n            writing-mode: vertical-rl;\n            text-orientation: mixed;\n            font-size: 14px;'), '結果札の縦書き内容を14pxへ揃えてください。');
assert(html.includes('border-radius: var(--tm-radius-s);\n                        color: var(--s3r-sub);\n                        background: color-mix(in srgb, var(--s3r-surface) 80%, transparent);\n                        font-family: var(--tm-font-body);\n                        font-size: 14px;'), '結果画面のメタ情報を紙面UIの14px・8px角丸へ揃えてください。');

console.log('おみくじ導線・アカウント設定のVer.4.0回帰テストに合格しました。');
console.log(JSON.stringify({
  mindsetHeroAndSkipPreserved: true,
  drawHeroAndPoolPreserved: true,
  countdownAndSkipModePreserved: true,
  resultActionsPreserved: true,
  omikujiStickInteractionUnified: true,
  omikujiStickAndResultCardProtected: true,
  profileDashboardOperationsPreserved: true,
  lightDarkResponsiveRulesPresent: true,
}, null, 2));
