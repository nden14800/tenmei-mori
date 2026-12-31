const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const htmlPath = path.resolve(__dirname, '..', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

function requireText(text, message) {
  assert(html.includes(text), message);
}

function requireCount(pattern, minimum, message) {
  const count = (html.match(pattern) || []).length;
  assert(count >= minimum, `${message}（検出数: ${count}）`);
}

const statsSection = html.match(
  /<section id="view-stats"[\s\S]*?<\/section>\s*<!-- ビュー: 参拝証の発行/
)?.[0] || '';
assert(statsSection, '参拝の記録画面のセクションを抽出できません。');

[
  '<section id="view-stats" class="view-section stats-record-layout relative" aria-labelledby="stats-record-title">',
  'class="stats-record-hero"',
  'data-ver4-hero-emblem',
  'class="stats-record-mark"',
  'id="stats-content-wrapper" class="stats-record-stack"',
  'class="stats-record-stat-grid"',
  'class="stats-record-stat-card hero-total stats-card-interactive"',
  'class="stats-record-stat-card hero-daikichi stats-card-interactive"',
  'id="stats-insight-area" class="stats-record-insight stats-card-interactive"',
  'id="grid-total"',
  'id="graph-total-body"',
  'id="grid-spectrum"',
  'id="stats-spectrum-list"',
  'id="stats-lock"',
  'openGuestNameModal(() => { showView(\'stats\'); loadMyStats(); })',
].forEach((text) => requireText(text, `参拝の記録のVer.4.0構造または既存機能IDが失われています: ${text}`));

assert.equal(
  statsSection.includes('stats-header-hero-card'),
  false,
  '参拝の記録に置換前のstats-header-hero-cardが残っています。'
);
assert.equal(
  statsSection.includes('class="stats-record-title"><i'),
  false,
  '参拝の記録のヒーロータイトル左にアイコンが残っています。'
);
assert.equal(
  statsSection.includes('stats-record-panel-icon'),
  false,
  '参拝の記録の通常カード見出し左にアイコンが残っています。'
);

[
  '.stats-record-layout {',
  '#view-stats .stats-record-hero::before {',
  'inset: 12px;',
  'width: 128px;',
  'height: 128px;',
  'box-shadow: inset 0 0 0 7px',
  '.dark .stats-record-layout {',
  '#view-stats .stats-record-meta span {',
  'border: 0 !important;',
  'background: transparent !important;',
  '@media (max-width: 768px) {',
  '#view-stats.stats-record-layout {',
  'width: min(100% - 32px, 960px) !important;',
  'padding: 0 0 48px !important;',
  'font-size: clamp(2rem, 4.1vw, 3rem);',
].forEach((text) => requireText(text, `参拝の記録の共通意匠・テーマ・レスポンシブ規則が不足しています: ${text}`));

[
  '<footer id="site-footer" class="footer-v4 footer-v5" role="contentinfo">',
  'class="footer-v5-shell"',
  'class="footer-v5-heading"',
  'class="footer-v5-brand"',
  'class="footer-v5-social"',
  'id="footer-nav-grid" class="footer-v5-nav" aria-label="フッターの主要ナビゲーション"',
  'class="footer-v5-group"',
  'class="footer-v5-bottom"',
  '.footer-v5-shell',
  '.footer-v5-nav',
  '.footer-v5-group',
  '.footer-v5-social-link',
].forEach((text) => requireText(text, `フッターのVer.5ナビゲーション構造またはテーマ規則が不足しています: ${text}`));

const foundationStart = html.indexOf('<style id="tenmei-design-foundation">');
const foundationEnd = html.indexOf('</style>', foundationStart);
const foundationBlock = foundationStart >= 0 && foundationEnd > foundationStart
  ? html.slice(foundationStart, foundationEnd)
  : '';
assert(foundationStart >= 0, 'Ver.5デザイン基盤ブロックが見つかりません。');
assert.equal(
  ['.footer-v5-nav', '.footer-v5-social-link', '.footer-v5-brand-mark', '.footer-v5-eyebrow', '.footer-v5-brand-name']
    .some((selector) => foundationBlock.includes(selector)),
  false,
  '旧フッターCSSがVer.5専用フッターを後から上書きしています。'
);
requireText('.footer-v5-brand-mark img{display:block;width:100%;height:100%;object-fit:contain}', 'フッターのブランドマークを切り抜かず表示してください。');
requireText('.footer-v5-social-link{display:grid;place-items:center;width:48px;height:48px;flex:0 0 48px;border:1px solid var(--tm-border);border-radius:50%', 'SNSボタンは48pxの丸型デザインを維持してください。');
requireText('.footer-v5-social-youtube{background:#ff0000;border-color:#ff0000;color:#fff}', 'YouTubeアイコンを赤い背景上で白く表示してください。');
requireText('.footer-v5-social-link.footer-v5-social-discord:hover,.footer-v5-social-link.footer-v5-social-github:hover,.footer-v5-social-link.footer-v5-social-youtube:hover{color:#fff;}', 'SNSブランドボタンのホバー時も白い前景色を維持してください。');
const footerSection = html.match(/<footer id="site-footer"[\s\S]*?<\/footer>/)?.[0] || '';
assert(footerSection, 'サイトフッターを抽出できません。');
assert.equal(footerSection.includes('class="footer-v5-column"'), false, '旧フッター列が残っています。');
requireCount(/class="footer-v5-social-link(?:\s|")/g, 3, '既存のDiscord・GitHub・YouTube導線が3件保持されていません。');
requireCount(/class="footer-v5-group"/g, 5, 'Ver.5の5つのナビゲーション分類が保持されていません。');
requireText('src="favicon/favicon.svg?v=20261231"', 'フッターのブランドマークはおみくじ結果札と同じSVGを使ってください。');
requireText('footer-v5-social-discord', 'Discordの公式ブランドカラーを保持してください。');
requireText('footer-v5-social-github', 'GitHubの公式ブランドカラーを保持してください。');
requireText('GitHub-Mark.png', 'GitHubの公式ブランドマーク素材を維持してください。');
requireText('footer-v5-social-youtube', 'YouTubeのブランドカラー枠を保持してください。');
requireText('border-radius:50%', 'SNSボタンは刷新前の丸型デザインへ戻してください。');
requireText('background:#24292f;border-color:#24292f;color:#fff', 'GitHubの背景色は刷新前の濃いグレーへ戻してください。');
requireText('tm-brand-mark--discord', 'Discordのブランドマーク素材クラスを保持してください。');
requireText('tm-brand-mark--github', 'GitHubのブランドマーク素材クラスを保持してください。');
requireText('font:500 17px/1.7 var(--tm-font-body', 'フッターの主要リンク文字を紙面UIの本文サイズへ揃えてください。');
requireText('.footer-v5-social-link{width:48px;height:48px}', '狭い画面でもSNSボタンを48px以上に保ってください。');
requireText('.tmh-zoom-mark { position:absolute; right:8px; bottom:8px; display:grid; place-items:center; width:48px; height:48px;', '変遷画面の拡大操作を48px以上にしてください。');
requireText('.result-v4-consult .btn-primary { min-height: 48px; border-radius: var(--tm-radius-s); }', '結果画面の相談ボタンを紙面UIの操作寸法へ統一してください。');
requireText('min-height: 48px;\n                        padding: 0.65rem 1rem !important;\n                        border-radius: var(--tm-radius-s) !important;', '相談送信ボタンを48px以上にしてください。');
requireText('.profile-bento-grid .theme-select-btn { min-height: 48px;', 'アカウント設定のテーマ選択ボタンを48px以上にしてください。');
assert.equal(footerSection.split("showView('privacy')").length - 1, 1, 'プライバシーへの導線がフッター下段と重複しています。');
assert.equal(footerSection.split('https://tenmei-mori-status.pages.dev').length - 1, 1, 'サービス状況への導線がフッター下段と重複しています。');
assert.equal(footerSection.includes('class="footer-v5-legal"'), false, '補助リンクにプライバシー・サービス状況の重複が残っています。');
assert(footerSection.indexOf('サービス状況') < footerSection.indexOf('開発者について') && footerSection.indexOf('開発者について') < footerSection.indexOf('当サイトについて') && footerSection.indexOf('当サイトについて') < footerSection.indexOf('プライバシー') && footerSection.indexOf('プライバシー') < footerSection.indexOf('使い方') && footerSection.indexOf('使い方') < footerSection.indexOf('TENMEI Labs') && footerSection.indexOf('TENMEI Labs') < footerSection.indexOf('通知履歴'), 'フッターの「その他」項目順が現行ナビと一致していません。');
const footerOtherStart = footerSection.indexOf('<section class="footer-v5-group"><h2><i class="bi bi-list"');
const footerOtherEnd = footerSection.indexOf('</section>', footerOtherStart);
assert(footerOtherStart >= 0 && footerOtherEnd > footerOtherStart, 'フッターの「その他」分類を抽出できません。');
assert.equal(footerSection.slice(footerOtherStart, footerOtherEnd).includes('クッキー設定'), false, 'Cookie設定は主要ナビ5分類から分離してください。');
requireText('class="footer-v5-utility-action" onclick="openCookiePreferences()"', 'Cookie設定をフッターの補助操作として残してください。');
assert(html.indexOf('id="mnav-lab"') < html.indexOf('id="mnav-notification-center"'), 'モバイル「その他」の通知履歴をPCナビと同じ順にしてください。');
requireText('window.TenmeiNotificationCenter?.open()', 'フッターから通知履歴を開けるようにしてください。');
requireText('.footer-v5-nav{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))', 'フッターの主要4分類を均等な4列で配置してください。');
requireText('.footer-v5-group:last-child{grid-column:1/-1;display:grid;grid-template-columns:repeat(5,minmax(0,1fr))', '「その他」を全幅の補助ナビとして展開し、右側の空白を残さないでください。');
requireText('@media(max-width:1100px){\n .footer-v5-nav{grid-template-columns:repeat(2,minmax(0,1fr))', 'タブレット幅で3列の中途半端な余りを作らず2列へ再配置してください。');
requireText('font-size:14px;letter-spacing:.16em', 'フッターのブランド補助文字を14pxへ統一してください。');
requireText('.footer-v5-group:last-child{grid-column:1/-1', 'モバイル最終行の「その他」を全幅化して空白を残さないでください。');
requireCount(/showView\('/g, 15, '既存の内部画面遷移導線が不足しています。');

[
  '<nav id="news-pagination" class="news-bulletin-pagination" aria-label="社務所だよりのページ送り"></nav>',
  '<nav id="column-pagination" class="column-library-pagination" aria-label="神籤草子のページ送り"></nav>',
  `let html = '<nav class="modern-pagination ver4-pagination" aria-label="' + label + 'のページ送り">';`,
  'aria-label="最初のページへ"',
  'aria-label="前のページへ"',
  'aria-label="次のページへ"',
  'aria-label="最後のページへ"',
  'aria-label="移動するページ番号"',
  '.modern-pagination.ver4-pagination{',
].forEach((text) => requireText(text, `記事一覧ページネーションのVer.4.0操作契約が不足しています: ${text}`));

[
  'data-control-kind="choice" data-control-id="user-sign"',
  'data-control-kind="choice" data-control-id="user-blood"',
  'data-control-kind="choice" data-control-id="search-type"',
  'data-control-kind="date" data-control-id="search-date-start"',
  'data-control-kind="date" data-control-id="search-date-end"',
  'role="listbox"',
  'role="dialog" aria-modal="false"',
  'role="grid"',
  'class="tenmei-choice__trigger"',
  'class="tenmei-date__trigger"',
  'const TenmeiCustomControls = (() => {',
  'window.TenmeiCustomControls = TenmeiCustomControls;',
  'return { syncAll, closeActive, updateChoiceOptions };',
  '.tenmei-choice__popover,',
  '.tenmei-date__popover {',
  '#view-history .history-control-bar.is-control-expanded { z-index: 160; }',
  // UI刷新日時は利用者に意味がなく古くなるため2026-12-20に削除。メタ行は記録の種類のみ表示する。
  '<div class="history-ledger-meta">',
  '<span>参拝履歴・統計記録</span>',
  "root.closest('.history-control-bar, .zodiac-ranking-panel')?.classList.add('is-control-expanded');",
  "root.closest('.history-control-bar, .zodiac-ranking-panel')?.classList.remove('is-control-expanded');",
  // 段階2: モバイルの本文余白は下部タブ基準の土台ブロックで担う（旧サイドバー54pxオフセット規則は削除）
  'margin-left: 0; width: 100%;',
  '#view-history .history-stats-grid {',
  '#view-history .history-control-bar > .control-group-row:nth-of-type(2) > .tenmei-date { grid-column: 1 / -1; }',
  'const choicePointerMoveTolerance = 10;',
  "listbox.addEventListener('pointerdown', (event) => {",
  'optionNode.setPointerCapture?.(event.pointerId)',
  'const captureTarget = pending.captureTarget || listbox;',
  'if (captureTarget.hasPointerCapture?.(pointerId)) captureTarget.releasePointerCapture(pointerId);',
  'const pending = clearPendingPointer(event.pointerId);',
  'selectChoice(state, pending.optionIndex);',
  "if (state) root.dataset.tenmeiControlReady = 'true';",
  "listbox.addEventListener('pointermove', (event) => {",
  'const movedDistance = Math.hypot(event.clientX - pending.startX, event.clientY - pending.startY);',
  'if (movedDistance <= choicePointerMoveTolerance) return;',
  "listbox.addEventListener('pointerup', (event) => {",
  'if (!pending || pending.moved) return;',
  "listbox.addEventListener('pointercancel', (event) => {",
  'if (performance.now() < state.ignoreClickUntil) {',
  'state.ignoreClickUntil = performance.now() + 700;',
  "listbox.addEventListener('click', (event) => {",
  'event.stopPropagation();',
  '.dark .tenmei-choice__popover,',
  '@media (prefers-reduced-motion: reduce) {',
].forEach((text) => requireText(text, `カスタム選択欄・日付選択のUIまたはアクセシビリティ契約が不足しています: ${text}`));

const choicePointerDownHandler = html.match(/listbox\.addEventListener\('pointerdown', \(event\) => \{[\s\S]*?\n\s*}\);/);
assert(choicePointerDownHandler, '選択欄のpointerdown処理を抽出できません。');
assert.equal(choicePointerDownHandler[0].includes('selectChoice'), false, 'pointerdown時に選択を確定しており、スクロール操作が誤選択になります。');
assert(choicePointerDownHandler[0].includes('optionNode.setPointerCapture?.(event.pointerId)'), 'ポインターキャプチャが選択肢ボタンではなくリスト全体に設定されています。');
assert.equal(choicePointerDownHandler[0].includes('listbox.setPointerCapture?.(event.pointerId)'), false, 'リスト全体へのポインターキャプチャでクリック対象を失う実装が残っています。');

assert.equal(html.includes('<select'), false, 'OS標準のselect要素が残っています。');
assert.equal(/<input[^>]+type=["']date["']/gi.test(html), false, 'OS標準の日付入力が残っています。');
requireCount(/data-control-kind="choice"/g, 3, 'カスタム選択欄が3件保持されていません。');
requireCount(/data-control-kind="date"/g, 2, 'カスタム日付選択が2件保持されていません。');

console.log('参拝の記録・フッター・ページネーション・カスタム選択欄の回帰テストに合格しました。');
console.log(JSON.stringify({
  statsVer4Structure: true,
  footerVer5NavigationStructure: true,
  articlePaginationAccessible: true,
  customChoiceAndDateUiPreserved: true,
  historyPopoverStackingPreserved: true,
  historyUpdatedDateCorrected: true,
  mobileHistoryLayoutPreserved: true,
  choiceTapThroughGuardPreserved: true,
  choiceScrollGestureGuardPreserved: true,
  lightDarkResponsiveRulesPresent: true,
  darkHeroMetaUnboxed: true,
}, null, 2));
