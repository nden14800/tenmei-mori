const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');

const repositoryRoot = path.resolve(__dirname, '..');
const indexPath = path.join(repositoryRoot, 'index.html');
const headersPath = path.join(repositoryRoot, '_headers');
const index = fs.readFileSync(indexPath, 'utf8');
const headers = fs.readFileSync(headersPath, 'utf8');
const workerPath = path.join(repositoryRoot, 'workers', 'tenmei-mori-backend.js');
const worker = fs.readFileSync(workerPath, 'utf8');
const failures = [];
const maintenanceConfig = between(worker, 'const MAINTENANCE_MODE = {', '};');
expect(maintenanceConfig.length > 0, 'メンテナンス設定を検出できません。');
expect(/enabled: false/.test(maintenanceConfig), '終了済みの一時メンテナンスが有効状態のままです。');
expect(/startsAt: null/.test(maintenanceConfig) && /endsAt: null/.test(maintenanceConfig), '終了済みメンテナンスの古い日時が残っています。');
expect(/scheduleLabel: "予定されているメンテナンスはありません。"/.test(maintenanceConfig), 'メンテナンスAPIに終了済みの日付が残っています。');

const middlewarePath = path.join(repositoryRoot, 'functions', '_middleware.js');
const middleware = fs.readFileSync(middlewarePath, 'utf8');
expect(/url\.pathname\.startsWith\("\/api\/"\)/.test(middleware), '同一オリジンAPIプロキシがありません。');
expect(middleware.includes('tenmei-mori-backend.nden14800.workers.dev'), 'APIプロキシ先Workerがありません。');
expect(middleware.includes('&& !url.pathname.startsWith("/status/");'), 'Markdown content negotiation must not replace the status page with the main-site overview.');
expect(/fetch\(upstreamRequest, \{ redirect: "manual" \}\)/.test(middleware), 'Google OAuthの302リダイレクトをBFFが追跡しない設定がありません。');
expect(/script-src-attr 'unsafe-inline'/.test(middleware), '既存イベントハンドラーの互換性ポリシーがありません。');
expect(middleware.includes('script-src-elem ${scriptElementSources}') && /const SCRIPT_HASH_SOURCES = \[/.test(middleware), 'HTML CSPにハッシュベースのscript-src-elemがありません。');
expect(!/element\.setAttribute\("nonce", nonce\)/.test(middleware), 'HTMLRewriterが全script要素へnonceを付与しています。');
expect(!/script-src 'self' 'unsafe-inline'/.test(headers), '_headersのscript-srcにunsafe-inlineが残っています。');
expect(/const API_BASE = ""/.test(index), 'API_BASEが同一オリジンに切り替わっていません。');
expect(!/localStorage\.setItem\(['"]auth_token['"]/.test(index), '認証トークンをlocalStorageへ保存する処理が残っています。');
expect(/localStorage\.removeItem\('auth_token'\)/.test(index), '旧Bearerトークンの移行後削除がありません。');
expect(/options\.credentials = 'same-origin'/.test(index), 'API fetchがsame-origin Cookie送信になっていません。');
const exchange = between(worker, 'if (url.pathname === "/api/auth/exchange" && method === "POST") {', 'if (url.pathname === "/api/auth/logout" && method === "POST") {');
expect(exchange.includes('"Set-Cookie": sessionCookie'), 'exchange APIのHttpOnly Cookie発行がありません。');
expect(!/JSON\.stringify\(\{ success: true, token: payload\.t \}\)/.test(exchange), 'exchange APIがトークンをJSONで返しています。');
const authCheck = between(worker, 'if (url.pathname === "/api/auth/check" && method === "GET") {', 'if (url.pathname === "/api/counter" && method === "GET") {');
expect(authCheck.includes('"Set-Cookie": cookie'), 'auth/checkのCookie移行がありません。');
expect(!/loggedIn: true[^\n]*token:/.test(authCheck), 'auth/checkがトークンをJSONで返しています。');
const verifySession = between(worker, 'async function verifySession(req) {', '// JSON本文はContent-Length');
expect(/new URL\(req\.url\)\.pathname === "\/api\/auth\/check"/.test(verifySession), '旧Bearer移行がauth/checkに限定されていません。');
const authFetch = between(index, 'async function authFetch(url, options = {}) {', '// ==========================================================');
expect(/requestUrl\.pathname === '\/api\/auth\/check'/.test(authFetch), 'フロントエンドの旧Bearer送信がauth/checkに限定されていません。');
expect(/options\.credentials = 'same-origin'/.test(authFetch), 'same-origin Cookie送信がありません。');


function collectHtmlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectHtmlFiles(fullPath);
    return entry.isFile() && entry.name.toLowerCase().endsWith('.html') ? [fullPath] : [];
  });
}
const htmlFiles = collectHtmlFiles(repositoryRoot);
expect(htmlFiles.length > 0, 'CSP検証対象のHTMLファイルがありません。');
expect(middleware.includes('crypto.subtle.digest("SHA-256"'), '配信HTMLごとのinline script hashを動的生成していません。');
expect(middleware.includes('html.matchAll(/<!--[\\s\\S]*?-->|<script\\b'), '配信対象HTMLからinline scriptを抽出していません。');expect(middleware.includes('btoa(String.fromCharCode(...new Uint8Array(digest)))'), 'SHA-256 digestをCSP用Base64へ変換していません。');
for (const htmlFile of htmlFiles) {
  const htmlSource = fs.readFileSync(htmlFile, 'utf8');
  let inlineScriptIndex = 0;
  for (const match of htmlSource.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    inlineScriptIndex++;
    const commentStart = htmlSource.lastIndexOf('<!--', match.index);
    const commentEnd = htmlSource.lastIndexOf('-->', match.index);
    if (commentStart > commentEnd) continue;
    if (/\bsrc\s*=/.test(match[1])) continue;
    const type = match[1].match(/\btype\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase() || '';
    if (!type || /^(?:text|application)\/(?:java|ecma)script$/.test(type) || type === 'module') {
      try {
        new vm.Script(match[2], { filename: path.relative(repositoryRoot, htmlFile) });
      } catch (error) {
        expect(false, 'inline script構文エラー: ' + path.relative(repositoryRoot, htmlFile) + ' #' + inlineScriptIndex + ': ' + error.stack);
      }
    }
  }
  const inlineScriptCount = [...htmlSource.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
    .filter((match) => !/\bsrc\s*=/.test(match[1])).length;
  if (inlineScriptCount > 0) {
    expect(middleware.includes('crypto.subtle.digest("SHA-256"'), 'CSPに' + path.relative(repositoryRoot, htmlFile) + 'のinline script hash生成がありません。');
  }
}

function expect(condition, message) {
  if (!condition) failures.push(message);
}

function between(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  if (start === -1 || end === -1) return '';
  return source.slice(start, end);
}

const historyRenderer = between(index, 'function renderHistoryList(historyData) {', '// 検索ボタン');
expect(historyRenderer.length > 0, 'renderHistoryList() を検出できません。');
expect(!/onclick\s*=\s*['"][^'"]*showResultDetail/.test(historyRenderer), '履歴カードがインラインonclickへshowResultDetail()を埋め込んでいます。');
expect(!/JSON\.stringify\(item\)/.test(historyRenderer), '履歴オブジェクトがHTML文字列へJSON.stringify()で埋め込まれています。');
expect(/historyCard\.addEventListener\('click', \(\) => showResultDetail\(false, item\)\);/.test(historyRenderer), '履歴カードのクリックイベントが安全なaddEventListener方式で登録されていません。');
expect(/\$\{escapeHtml\(item\.username\)\}/.test(historyRenderer), '履歴のユーザー名にescapeHtml()が適用されていません。');
expect(/\$\{escapeHtml\(result\)\}/.test(historyRenderer), '履歴の結果表示にescapeHtml()が適用されていません。');

const resultRenderer = between(index, 'function renderResultToCard(outerId, data, withFooter) {', '// --- 履歴・おみくじの轍');
expect(resultRenderer.length > 0, 'renderResultToCard() を検出できません。');
expect(!/\$\{d\.title\}|\$\{d\.content\}/.test(resultRenderer), '詳細項目が未エスケープのままHTMLへ埋め込まれています。');
expect(/const detailTitle = d\.title === '病気' \? '体調・養生' : d\.title;/.test(resultRenderer), '詳細項目タイトルの表示名変換が維持されていません。');
expect(/\$\{escapeHtml\(detailTitle\)\}/.test(resultRenderer), '表示名変換後の詳細項目タイトルにescapeHtml()が適用されていません。');
expect(/\$\{escapeHtml\(d\.content\)\}/.test(resultRenderer), '詳細項目の内容にescapeHtml()が適用されていません。');

const googleConnect = between(index, 'async function connectGoogleAccount() {', '// Googleアカウント連携解除');
expect(googleConnect.length > 0, 'connectGoogleAccount() を検出できません。');
expect(!/mode=connect&token/.test(googleConnect), 'Google連携URLにauth_tokenを含めています。');
expect(/authFetch\(`\$\{API_BASE\}\/api\/auth\/google\/connect\/start`, \{\s*method: 'POST'\s*\}\)/.test(googleConnect), 'Google連携を認証済みPOSTで開始していません。');
expect(/redirectUrl\.origin !== 'https:\/\/accounts\.google\.com'/.test(googleConnect), 'Google認可URLのオリジンを検証していません。');
expect(/redirectUrl\.pathname !== '\/o\/oauth2\/v2\/auth'/.test(googleConnect), 'Google認可URLのパスを検証していません。');

const columnSearchRenderer = between(index, 'window.renderFullColumnView = function() {', '};// 4. 記事詳細表示');
expect(columnSearchRenderer.length > 0, 'renderFullColumnView() を検出できません。');
expect(/\$\{escapeHtml\(listState\.column\.query\)\}/.test(columnSearchRenderer), 'コラム検索語がHTMLへ未エスケープで挿入されています。');
expect(!/\$\{listState\.column\.query\}/.test(columnSearchRenderer), 'コラム検索語の未エスケープ挿入が残っています。');

const profileRenderer = between(index, 'function renderProfilePage(data) {', '// --- プロフィール編集関連 ---');
expect(profileRenderer.length > 0, 'renderProfilePage() を検出できません。');
expect(!/onclick="openEditProfileModal\(/.test(profileRenderer), 'プロフィール編集ボタンが動的値をインラインonclickへ埋め込んでいます。');
expect(/profileEditButton\.addEventListener\('click'/.test(profileRenderer), 'プロフィール編集ボタンが安全なaddEventListener方式で登録されていません。');
expect(/const profileIconAllowlist = new Set\(/.test(profileRenderer), 'プロフィールアイコンの許可リストがありません。');
expect(/const safeProfileIcon = profileIconAllowlist\.has\(data\.icon\)/.test(profileRenderer), 'プロフィールアイコンを許可リストで検証していません。');
expect(/const safeProfileColor = Object\.prototype\.hasOwnProperty\.call\(iconColorMap, data\.color\)/.test(profileRenderer), 'プロフィール色を許可リストで検証していません。');

const unsafeShareOpenCount = (index.match(/window.open(intent, '_blank');/g) || []).length;
const safeShareOpenCount = (index.match(/window\.open\(intent, '_blank', 'noopener,noreferrer'\);/g) || []).length;
expect(unsafeShareOpenCount === 0, 'SNS共有のwindow.open()にnoopener,noreferrerがありません。');
expect(safeShareOpenCount === 4, `SNS共有の安全なwindow.open()が4件ではありません（検出件数: ${safeShareOpenCount}）。`);

expect(/^\/\*$/m.test(headers), '_headers に全パスへ適用するルールがありません。');
expect(!/Content-Security-Policy/.test(headers), '_headersにCSPを置くと、ハッシュ付きのミドルウェアCSPと両方適用されインラインスクリプトがブロックされます。');
expect(middleware.includes("default-src 'self'; base-uri 'self'; object-src 'none';"), 'ミドルウェアCSPのdefault-src selfがありません。');
expect(middleware.includes("frame-ancestors 'none'"), 'ミドルウェアCSPのframe-ancestors noneがありません。');
expect(!middleware.includes("'unsafe-eval'"), 'CSPにunsafe-evalを追加してはいけません。');
expect(!/script-src(?!-)[^;]*'unsafe-inline'/.test(middleware), 'ミドルウェアCSPのscript-srcにunsafe-inlineが含まれています。');
expect(headers.includes('X-Content-Type-Options: nosniff'), 'X-Content-Type-Options: nosniffがありません。');
expect(headers.includes('X-Frame-Options: DENY'), 'X-Frame-Options: DENYがありません。');
expect(headers.includes('Referrer-Policy: strict-origin-when-cross-origin'), 'Referrer-Policyがありません。');
expect(headers.includes('Strict-Transport-Security: max-age=31536000'), 'HSTSがありません。');
expect(worker.includes('"Cache-Control": "no-store, max-age=0"'), '認証レスポンスにキャッシュ禁止がありません。');
const authCheckMigration = between(worker, 'if (url.pathname === "/api/auth/check" && method === "GET") {', 'if (url.pathname === "/api/counter" && method === "GET") {');
expect(authCheckMigration.length > 0, '/api/auth/check の実装を検出できません。');
expect((authCheckMigration.match(/"Cache-Control": "no-store, max-age=0"/g) || []).length === 2, 'ログイン済み・未ログイン双方の認証確認レスポンスにno-storeがありません。');
expect(/function generateSessionToken\(\)/.test(worker), '256-bit CSPRNGセッショントークン生成関数がありません。');
expect(!/const (?:token|sessionToken) = crypto\.randomUUID\(\);/.test(worker), '新規セッションIDにUUIDを使用しています。');

expect(!/Math\.random\(\).*900000/.test(worker), '認証コード生成にMath.random()を使用しています。');
expect(!worker.includes('tenmei-mori-fallback'), '認証用暗号鍵に固定フォールバック秘密値が残っています。');
expect(/crypto\.getRandomValues\(codeBytes\)/.test(worker), '認証コード生成に暗号学的乱数が使われていません。');

// 既存ゲストID移行（2026-12-20）: 露出済み旧IDは初回提示で即時ローテーションし、
// DBには新IDのハッシュだけを保存する。期限後は旧IDを拒否して平文行を失効させる。
expect(worker.includes('const GUEST_ID_LEGACY_DEADLINE_MS = Date.parse("2027-03-20T00:00:00+09:00")'), 'ゲストID移行の受付期限（2027-03-20 JST）がありません。');
expect(/async function resolveGuestId\(presentedId\)/.test(worker), 'ゲストID解決・移行関数がありません。');
expect(worker.includes('"sha256:" + await sha256Hex(`guest-id:${guestId}`)'), 'ゲストIDのハッシュ保存キーがありません。');
expect(worker.includes('CREATE TABLE IF NOT EXISTS guest_id_migrations'), 'ゲストID移行クレーム表の作成がありません。');
expect(worker.includes('ON CONFLICT(old_hash) DO NOTHING RETURNING old_hash'), 'ゲストID移行の一回限りクレームがありません。');
expect(worker.includes('"UPDATE history SET guest_id = ? WHERE guest_id = ?"'), '履歴のゲストID付け替えがありません。');
expect(worker.includes('"UPDATE guest_profiles SET guest_id = ? WHERE guest_id = ?"'), 'ゲストプロフィールのID付け替えがありません。');
expect(worker.includes('"X-Guest-Id-Rotated": resolvedGuest.rotatedId'), 'ローテーションした新ゲストIDの応答ヘッダーがありません。');
expect(worker.includes('"X-Guest-Id-Revoked": "1"'), '期限切れ旧ゲストIDの失効通知ヘッダーがありません。');
expect(worker.includes("guest_id = 'revoked:legacy'"), '期限後の平文ゲストID行の失効処理がありません。');
expect((worker.match(/resolveGuestId\(getGuestId\(request\)\)/g) || []).length === 4, 'ゲスト系4エンドポイントすべてが移行解決を通っていません。');
expect(index.includes("response.headers.get('X-Guest-Id-Rotated')"), 'クライアントがローテーションした新ゲストIDを受け取っていません。');
expect(index.includes("response.headers.get('X-Guest-Id-Revoked')"), 'クライアントが旧ゲストIDの失効通知を受け取っていません。');
expect(/function generateGuestId\(\)/.test(index), 'ゲストID生成関数がありません。');

// アカウント列挙対策（2026-12-20）: ログイン失敗は未登録／パスワード不一致を
// 区別できない同一文言・同一ステータスとし、登録済みメールへの再登録は
// 新規登録と同じ成功応答＋本人宛て案内メールで扱う。タイミング差は
// ダミーハッシュへのPBKDF2照合で揃える。
expect(worker.includes('const AUTH_CREDENTIAL_ERROR_MESSAGE = "メールアドレスまたはパスワードが正しくありません。入力内容をご確認ください。";'), 'ログイン失敗の統一文言がありません。');
expect(!worker.includes('ユーザー登録されていません'), '未登録であることを明かす旧文言が残っています。');
expect(!worker.includes('そのメールアドレスは既に登録されています'), '登録済みであることを明かす旧文言が残っています。');
expect(!worker.includes('"パスワードが違います"'), 'パスワード不一致だけを明かす旧文言が残っています。');
expect(!worker.includes('"パスワード不一致"'), 'パスワード不一致だけを明かす旧文言が残っています。');
expect(!worker.includes('reason=user_not_found'), 'マジックリンクでユーザー不在を区別する応答が残っています。');
expect(/async function verifyLoginPassword\(password, user\)/.test(worker), 'タイミング差を揃えるログイン検証がありません。');
expect(worker.includes('const DUMMY_PASSWORD_HASH = "pbkdf2$" + PBKDF2_ITERATIONS + "$" + "0".repeat(64);'), 'ダミーハッシュへの照合がありません。');
expect((worker.match(/await verifyLoginPassword\(password, user\)/g) || []).length === 2, '認証コード送信とログイン検証の双方がタイミング調整付き検証を通っていません。');
expect(/function buildAlreadyRegisteredEmailHtml\(username\)/.test(worker), '登録済みメール本人宛ての案内メールがありません。');
const authSend = between(worker, 'if (url.pathname === "/api/auth/send" && method === "POST") {', '// ログイン・登録検証');
expect(authSend.includes('buildAlreadyRegisteredEmailHtml(rows[0].username || "参拝者")'), '登録済みメールへの再登録で案内メールを送っていません。');
expect((authSend.match(/JSON\.stringify\(\{ success: true \}\)/g) || []).length === 2, '登録済みメールへの再登録が新規登録と同じ成功応答になっていません。');
expect(!index.includes("magicReason === 'user_not_found'"), 'フロントにユーザー不在を区別する表示分岐が残っています。');

if (failures.length > 0) {
  console.error('セキュリティ回帰テストに失敗しました。');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log('セキュリティ回帰テストに合格しました。');
console.log(JSON.stringify({
  safeShareOpenCount,
  cspConfigured: true,
  historyRendererUsesInlineHandler: false,
  columnSearchQueryEscaped: true,
  profileEditUsesEventListener: true,
}, null, 2));
