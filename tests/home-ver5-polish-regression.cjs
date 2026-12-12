const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// Ver.5.0 第1弾: ホーム画面の磨き上げ（タップ領域・押下状態・数字の安定・折返し・タッチホバー抑制）
const requiredRules = [
  // WCAG 2.5.8 の対象サイズ最小24pxを超え、推奨44px（2.75rem）に統一した操作要素
  '#view-home .ver5-origin-toggle { display: inline-flex; min-height: 2.75rem;',
  '#view-home .home-v4-tabs button { display: inline-flex; min-height: 2.75rem;',
  '#view-home .home-v4-all-link { display: inline-flex; min-height: 2.75rem;',
  '#view-home .home-v4-release button { display: inline-flex; min-height: 2.75rem;',
  // 数字の桁ずれを防ぐ等幅数字（カウンタ・日付・記事メタ）
  ".home-v4-counter-copy strong { display: block; margin-top: 0.12rem; color: var(--home-ink); font-family: 'Zen Old Mincho', 'Shippori Mincho', serif; font-size: 2.15rem; font-weight: 700; line-height: 1.15; font-variant-numeric: tabular-nums; }",
  "font-size: 0.7rem; font-weight: 700; line-height: 1.4; font-variant-numeric: tabular-nums;",
  "font-size: 0.62rem; font-weight: 700; line-height: 1.4; white-space: nowrap; font-variant-numeric: tabular-nums;",
  // 見出しは行長を揃え、本文は孤立行を避ける（text-wrap）
  'font-weight: 900; letter-spacing: 0.045em; line-height: 1.12; text-wrap: balance;',
  'font-weight: 700; line-height: 1.25; text-wrap: balance;',
  'letter-spacing: 0.055em; line-height: 1.4; text-wrap: balance;',
  'font-size: clamp(1rem, 2vw, 1.18rem); line-height: 1.95; text-wrap: pretty;',
  'font-size: 0.82rem; line-height: 1.9; text-wrap: pretty;',
  // 長い記事タイトルの折返し
  'overflow: hidden; overflow-wrap: break-word; margin: 0;',
  // 押下フィードバック（タッチ操作でも状態が伝わる）
  '#view-home .home-v4-primary-action:active,',
  '#view-home .home-v4-discord-action:active { transform: translateY(0) scale(0.99); }',
  '#view-home .home-v4-shortcut:active,',
  '#view-home .ver5-home-entry:active { transform: translateY(0) scale(0.99); }',
  '#view-home .ver5-origin-toggle:active { transform: translateY(0) scale(0.99); }',
  '#view-home .home-v4-tabs button:active { transform: scale(0.98); }',
  // タッチデバイスでホバーが張り付かないよう抑制する
  '@media (hover: none)',
  '#view-home .ver5-home-entry:hover, #view-home .ver5-origin-toggle:hover { transform: none; }',
  // Ver.5.0刷新: 没入感のあるヒーロー（光の層・紙の質感・特大タイポグラフィ）
  'background: radial-gradient(circle at 90% 12%, rgba(255, 190, 90, 0.38), transparent 26%)',
  'font-size: clamp(2.65rem, 6.5vw, 4.3rem);',
  'background: linear-gradient(135deg, var(--home-red), var(--home-red-deep)); box-shadow: 0 8px 18px rgba(118, 32, 40, 0.22);',
  'width: 148px; min-width: 148px; height: 148px;',
  'transform: rotate(-5deg);',
  // ベントー配置のショートカット（大きめのタイルを混ぜる）
  'grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px;',
  '#view-home .home-v4-shortcut:nth-child(1),',
  '#view-home .home-v4-shortcut:nth-child(5) { grid-column: span 2; }',
  // カウンタのアクセントバーと見出しの罫線
  '#view-home .home-v4-counter--worshippers::before',
  '#view-home .home-v4-counter--draws::before',
  '#view-home .home-v4-section-kicker::after { flex: 1;',
  'font-size: clamp(1.45rem, 3vw, 2rem);',
  // 入場モーション（reduced-motion時は既存規則で即時完了になる）
  '@keyframes homeVer5FadeUp',
  '#view-home .home-v4-shell > * { animation: homeVer5FadeUp 0.7s cubic-bezier(0.23, 1, 0.32, 1) both; }',
  // タブレット幅のレイアウト調整
  '@media (max-width: 1100px)',
  // 第3弾: 参道ヒーロー（全面・札の壁・桜・鳥居の影・波文様・中央寄せ）
  'class="home-ver5-petals"',
  '@keyframes homeVer5PetalFall',
  'min-height: min(94svh, 920px)',
  'width: 100dvw',
  "viewBox='0 0 200 120'",
  '#home-page-title::before,',
  'letter-spacing: 0.2em; padding-left: calc(2rem + 0.2em);',
  '#view-home .ver5-home-entry { display: grid; grid-template-columns: 150px minmax(0, 1fr) auto;',
  // 第4弾: 参道ヒーロー（全面・札の壁・縦書き・行リスト・中央寄せ集計）
  'class="ver5-shell"',
  'class="ver5-hero"',
  'id="home-anim-container"',
  'class="ver5-sidever ver5-sidever--left"',
  'min-height: min(100svh, 980px)',
  '#view-home .ver5-hero { position: relative;',
  '#view-home .ver5-shortcut { display: grid; grid-template-columns: 72px 58px minmax(0, 1fr) auto;',
  '#view-home .ver5-tally-num',
  'writing-mode: vertical-rl',
  '@keyframes homeVer5ScrollPulse',
  'id="ver5-shortcuts"',
  // 第6弾: 心構え画面を新マークアップ＋新クラス専用CSSで参道様式へ（既存クラスへの上書きはしない）
  'class="ver5-mindset-hero"',
  'class="ver5-mindset-shell"',
  '#view-omikuji-mindset .ver5-mindset-hero { position: relative;',
  '#omikuji-mindset-title::before,',
  '#view-omikuji-mindset .ver5-mindset-steps li { display: grid; grid-template-columns: 96px minmax(0, 1fr);',
  '#view-omikuji-mindset .ver5-proceed { display: flex;',
  // 第7弾: 刷新画面のモバイル調整＋授与所ヒーローの参道化（新マークアップのみ・旧クラス上書きなし）
  'class="ver5-draw-hero"',
  '#view-draw .ver5-draw-hero { position: relative;',
  '#view-home .ver5-hero,',
  '#view-omikuji-mindset .ver5-mindset-hero { width: 100%; margin-left: 0; }',
  '#view-omikuji-mindset .ver5-proceed { width: min(100%, 480px); justify-content: center; }',
  '#omikuji-draw-title::before,',
  // 第8弾: 授与所ヒーローのコンパクト化（横並び・スティッキー時に札を隠さない高さ）＋札選び本体の参道化
  'class="ver5-draw-hero"',
  '#view-draw .ver5-draw-hero { flex-direction: row;',
  'id="omikuji-pool" class="omikuji-pool ver5-pool"',
  '#view-draw .ver5-draw-steps li { display: grid; grid-template-columns: 88px minmax(0, 1fr);',
  '#view-draw #omikuji-pool.ver5-pool {',
  // 第9弾: 結果ヒーロー＋読み方ガイドを新マークアップで参道様式へ（結果カード・操作群は不変）
  'class="ver5-result-hero"',
  '#view-result .ver5-result-hero { position: relative;',
  'class="ver5-result-guide result-screen-only"',
  '#omikuji-result-title::before,',
  '#view-result .ver5-result-steps li { display: grid; grid-template-columns: 88px minmax(0, 1fr);',
  // 第10弾: 結果画面の操作群（発見・相談・保存・次へ・共有）を新マークアップで参道様式へ
  'class="ver5-ra-group"',
  '#view-result .ver5-ra-btn { display: grid; grid-template-columns: 58px minmax(0, 1fr) auto;',
  '#view-result .ver5-ra-consult {',
  '#view-result .ver5-ra-share-grid { display: grid; grid-template-columns: repeat(4, 1fr);',
  // 第11弾: 星座占いヒーローを新マークアップで参道様式へ（判定フォーム・結果表示は不変）
  'class="ver5-zodiac-hero"',
  '#view-zodiac .ver5-zodiac-hero { position: relative;',
  '#zodiac-page-title::before,',
  'class="ver5-zodiac-date" id="current-date-display"',
  // 第12弾: TENMEI Labsヒーローを新マークアップで参道様式へ（ロック画面・試験機能本体は不変）
  'class="ver5-lab-hero"',
  '#view-lab .ver5-lab-hero { position: relative;',
  '#view-lab .ver5-lab-title::before,',
  'class="ver5-lab-chip"',
  // 第13弾: 星座占い本体（判定・お気に入り・順位・生成カード/カレンダー）を新マークアップで参道様式へ
  'class="ver5-zodiac-panel" aria-labelledby="zodiac-check-title"',
  '#view-zodiac .ver5-zodiac-panel {',
  'class="ver5-zodiac-submit"',
  "querySelector('.ver5-zodiac-toggle')",
  'ver5-zodiac-card--rank1',
  '#view-zodiac .ver5-zodiac-calgrid {',
  // 第13弾フォロー: 共有選択欄の前面化と折りたたみ表示の機能規則を新クラスへ追随
  '#view-zodiac .ver5-zodiac-panel.is-control-expanded {',
  '#view-zodiac .ver5-zodiac-stack.hidden { display: none !important; }',
  "closest('.ver5-hist-control, .ver5-zodiac-panel')",
  // 第13弾フォロー2: 選択欄の二重ラッパー解消と列幅の追随
  '#view-zodiac .ver5-zodiac-inputs { grid-template-columns: repeat(2, minmax(0, 1fr)) minmax(140px, auto); align-items: end; }',
  // 第14弾: TENMEI Labs本体（操作パネル・試験カード・詳細モーダル）を新マークアップで参道様式へ
  'class="ver5-lab-card ver5-lab-card--mist"',
  '#view-lab .ver5-lab-card { --ver5-lab-accent: #a52a32;',
  'id="lab-container" class="ver5-lab-grid"',
  'id="lab-modal" class="ver5-lab-modal"',
  "classList.contains('ver5-lab-closebtn')",
  'class="ver5-lab-valdisplay" id="val-${key}-${conf.id}"',
  // 第15弾: 全国・土地の運気（ヒーロー・タブ・三景・一覧・地図ポップアップ）を新マークアップで参道様式へ
  'class="ver5-pref-hero"',
  '#view-prefecture .ver5-pref-hero { position: relative;',
  'id="pref-tab-text" type="button" role="tab"',
  'id="prefecture-top3" class="ver5-pref-top3"',
  'ver5-pref-topcard--pos1',
  "className: 'ver5-pref-leaflet-popup'",
  // 第16弾: デジタル御守授与所（ヒーロー・願いカード・祈祷・授与カード生成部）を新マークアップで参道様式へ
  'class="ver5-omamori-hero"',
  '#view-omamori .ver5-omamori-hero { position: relative;',
  'class="ver5-omamori-wish ver5-omamori-wish--safety"',
  'id="omamori-capture-area"',
  "document.querySelector('.ver5-omamori-body')",
  '#view-omamori .ver5-omamori-prayerlight {',
  // 第17弾: 結果カード本体（JS生成部）と結果画面の残要素を新マークアップで参道様式へ
  'ver5-result-cardouter',
  '#view-result .ver5-result-cardouter {',
  'class="ver5-result-cardkanji">${escapeHtml(data.type)}',
  'class="ver5-result-cardluckyval">',
  'id="result-card-outer"',
  // 第18弾: 授与所の残存（スティッキーバー・籤・カウントダウン）を新マークアップで参道様式へ
  'class="ver5-draw-sticky"',
  '#view-draw .ver5-draw-stick {',
  "stick.className = 'ver5-draw-stick';",
  "pool?.querySelectorAll('.ver5-draw-stick')",
  'class="ver5-draw-cdprogress"',
  "#countdown-inner .ver5-draw-cdring {",
  // 第19弾: 参拝の記録（ヒーロー・統計カード・インサイト・比較グラフ生成部）を新マークアップで参道様式へ
  'class="ver5-stats-hero"',
  '#view-stats .ver5-stats-hero { position: relative;',
  'id="stats-record-title" class="ver5-stats-title"',
  'class="ver5-stats-statcard ver5-stats-statcard--total stats-card-interactive"',
  'id="stats-insight-area" class="ver5-stats-insight stats-card-interactive"',
  'class="ver5-stats-bar ver5-stats-bar--avg"',
  "document.querySelectorAll('.ver5-stats-bar')",
  'ver5-stats-compare--up',
  // 第20弾: AI夢占い（ヒーロー・夢入力・解釈表示・夢の記録生成部）を新マークアップで参道様式へ
  'class="ver5-dream-hero"',
  '#view-dream .ver5-dream-hero { position: relative;',
  'id="dream-page-title" class="ver5-dream-title"',
  'class="ver5-dream-panel ver5-dream-panel--input"',
  'id="dream-response-area" class="hidden ver5-dream-response"',
  'class="ver5-dream-entry"',
  'class="ver5-dream-entryinterp"',
  'id="dream-login-overlay" class="login-lock-container hidden"',
  // ホームフォロー: 記事一覧生成部と由緒トグルを新クラスへ完全移行（旧home-v4生成クラスへの依存を解消）
  'class="ver5-home-entry"',
  '#view-home .ver5-home-entry-tag {',
  "document.querySelector('.ver5-origin-toggle')",
  // 結果フォロー: 結果カード札のランク別背景を新修飾クラスへ完全移行
  'ver5-result-cardouter--daikichi',
  '#view-result .ver5-result-cardouter--daikichi {',
  'class="ver5-result-cardmarkbox"',
  "classList.contains('ver5-result-cardouter--daikichi')",
  // 星座フォロー: 生成部のインライン色を専用クラスへ移行
  'ver5-zodiac-luckyval',
  'ver5-zodiac-calmark--love',
  'ver5-zodiac-paramicon--love',
  // 記録・Labsフォロー: 読み込み表示のテーマ追随とLabs内スイッチの参道配色
  'ver5-stats-loadingp',
  '#view-lab .ver5-lab-switchwrap .toggle-switch {',
  // 共通フォロー: サイドバーを参道様式へ（寸法・開閉規則は不変）
  'id="sidebar" class="sidebar-v4 ver5-sidebar"',
  '#sidebar.ver5-sidebar .nav-btn.active {',
  // 第21弾: おみくじの轍（ヒーロー・統計・傾向・絞り込み・タイムライン生成部）を参道様式へ
  'class="ver5-hist-hero"',
  'ver5-hist-ovbar--daikichi',
  'class="ver5-hist-card ',
  // 御守フォロー: ヒーロー内側と生成カード面のクラス衝突を分離（ヒーロー崩れの再発防止）
  '#view-omamori .ver5-omamori-cardface { position: absolute;',
  'class="ver5-omamori-cardface"',
  // 第22弾: 社務所だより（ヒーロー・検索・絞り込み・一覧カード生成部）を参道様式へ
  'class="ver5-news-hero"',
  'class="ver5-news-card-surface"',
  'class="ver5-news-list"',
  // 第23弾: 神籤草子（ヒーロー・検索・絞り込み・書架カード生成部）を参道様式へ
  'class="ver5-col-hero"',
  'class="ver5-col-card-surface"',
  'class="ver5-col-list"',
  // 第24弾: 環境・表示設定（ヒーロー・概要・設定カード群）を参道様式へ
  'class="ver5-set-hero"',
  'class="ver5-set-card ver5-set-card--theme"',
  'class="ver5-set-resetbtn"',
  // 星座フォロー2: ランキングカードを左レール＋右数値パネルのレイアウトへ再構成
  '#view-zodiac .ver5-zodiac-card-body { grid-template-columns: 220px minmax(0, 1fr) 260px;',
  // 全国フォロー: 47都道府県の一覧を横長の台帳行レイアウトへ再構成
  '#view-prefecture .ver5-pref-list { grid-template-columns: minmax(0, 1fr);',
  // 一括フォロー2: 読み物カードを行レイアウトへ、御守・夢・記録・Labs本体も再構成
  '#view-news .ver5-news-list { grid-template-columns: minmax(0, 1fr);',
  '#view-column .ver5-col-list { grid-template-columns: minmax(0, 1fr);',
  '#view-omamori .ver5-omamori-wish { min-height: 200px;',
  '#view-dream .ver5-dream-entry { display: grid;',
  '#view-stats .ver5-stats-row { background: color-mix(in srgb, var(--text-sub) 4%, transparent);',
  '#view-lab .ver5-lab-grid { align-items: start; }',
  // 第28弾: 開発者について（書見台）を参道様式へ
  'class="ver5-dev-hero"',
  'class="ver5-dev-glance" aria-labelledby="developer-glance-title"',
  'class="ver5-dev-repolist"',
  // 第29弾: サービス状況（稼働記録）を参道様式へ
  'class="ver5-status-hero"',
  'ver5-status-badge ver5-status-badge--${type}',
  'ver5-status-compcard ver5-status-compcard--${component.state}',
  // 第30弾: 認証（参拝証の発行）を参道様式へ
  'class="ver5-auth-hero"',
  '#auth-code-otp-group .ver5-auth-otpbox',
  // 第31弾: アカウント設定（プロフィール）を参道様式へ
  'class="ver5-profile-hero"',
  'class="ver5-pp-card"',
  // 第32弾: 会員ダイアログ・参拝者名ダイアログ・ロックゲートを参道様式へ
  'class="ver5-memberdialog"',
  'class="ver5-guestdialog"',
  'class="ver5-membergate ver5-membergate--visitor"',
  // 第33弾: ユーティリティダイアログとプロフィール編集を参道様式へ
  'class="ver5-utility-dialog notranslate"',
  'class="ver5-timezone-option" type="button" data-time-zone-option=',
  'class="ver5-editprofile-card" onclick="event.stopPropagation()"',
  // 第34弾: 更新の軌跡・チュートリアルを参道様式へ
  'class="ver5-verhist-panel"',
  'class="ver5-tutorial-card" role="document"',
  // 第35弾: トースト・確認モーダル・Cookieバナーを参道様式へ
  'toast.className = `ver5-toast ver5-toast--${type}`;',
  "overlay.className = 'ver5-confirm-overlay';",
  'class="ver5-cookiebanner-actions"',
  // 第36弾: AI案内を参道様式へ（外部CSS上書き）
  '.tenmei-ai-panel .tenmei-ai-response-text .tenmei-ai-md-heading',
  // 第37弾: 公開文書の本文を再設計（旧Tailwind本文を排除）
  'class="ver5-doc-specs"',
  'class="ver5-doc-servicecard"',
  // 第38弾: 公開文書の目次統一・読書レールを復旧し、結果PDF/キラキラも追随
  "content.querySelectorAll('.ver5-about-chapter h3')",
  "content.querySelectorAll('.ver5-priv-article h3')",
  'class="kira-wrap omikuji-wrap"',
  // 第27弾: 当サイトについて・プライバシー（公開文書）を参道様式へ
  'class="ver5-about-hero"',
  'class="ver5-priv-hero"',
  'ver5-about-chapter ver5-about-chapter--features',
  // 第25弾: 記事詳細（共用読本フレーム・記録帳ヘッダー・要約・本文）を参道様式へ統一
  'ver5-article-layout ver5-article-layout--news',
  'class="ver5-article-document ver5-article-document--column"',
  "classList.toggle('ver5-article-layout--column', isColumn)",
  // 第26弾: 使い方（参拝案内所）（ヒーロー・概要・目次・案内項目・FAQ）を参道様式へ
  'class="ver5-howto-hero"',
  'class="ver5-howto-entrynum"',
  'class="ver5-howto-faq-item"',
];
for (const rule of requiredRules) {
  assert.ok(html.includes(rule), `Ver.5.0ホーム磨き上げ規則が不足しています: ${rule}`);
}

// 桜レイヤーは装飾用の空span12枚で構成する（中身のテキストや動作フックを持たせない）
assert.ok(/home-ver5-petals" aria-hidden="true">(?:<span><\/span>){12}<\/div>/.test(html), '桜レイヤーの装飾要素が12枚揃っていません。');

const staleRules = [
  '#view-home .home-v4-origin-toggle { display: inline-flex; min-height: 38px;',
  '#view-home .home-v4-tabs button { display: inline-flex; min-height: 38px;',
  '#view-home .home-v4-all-link { display: inline-flex; min-height: 38px;',
  '#view-home .home-v4-release button { display: inline-flex; min-height: 32px;',
  '<div class="home-v4-shell">',
  'ver5-sanctuary-hero',
];
for (const rule of staleRules) {
  assert.ok(!html.includes(rule), `旧サイズのタップ領域が残っています: ${rule}`);
}

// 重複していた .home-circle-container 定義は1つだけに統合されていること（.dark 指定は除く）
const circleRuleCount = (html.match(/^[ \t]*\.home-circle-container \{/gm) || []).length;
assert.strictEqual(circleRuleCount, 1, `.home-circle-container の重複定義が残っています: ${circleRuleCount}件`);

console.log('Ver.5.0ホーム磨き上げ（タップ領域・押下状態・等幅数字・text-wrap・hover抑制）の回帰テストに合格しました。');
