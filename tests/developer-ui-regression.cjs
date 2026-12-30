const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const htmlPath = path.resolve(__dirname, '..', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const developerStart = html.indexOf('<section id="view-developer"');
const privacyStart = html.indexOf('<section id="view-privacy"', developerStart);
const developerSection = developerStart >= 0 && privacyStart > developerStart
  ? html.slice(developerStart, privacyStart)
  : '';

const mainContentStart = html.indexOf('<main id="main-content"');
const mainContentEnd = html.indexOf('</main>', mainContentStart);
const mainContentBeforeDeveloper = mainContentStart >= 0 && developerStart > mainContentStart
  ? html.slice(mainContentStart, developerStart)
  : '';
assert(mainContentBeforeDeveloper, '開発者画面より前に本体のmainコンテナがありません。');
assert.equal(
  (mainContentBeforeDeveloper.match(/<main\b/g) || []).length,
  1,
  'main-content内に入れ子のmain要素があり、ブラウザーが本体コンテナを自動終了する可能性があります。'
);
assert(mainContentEnd > developerStart, '本体のmainコンテナが開発者画面より前に閉じています。');

assert(developerSection, '開発者について画面のセクションを抽出できません。');

function requireText(text, message) {
  assert(html.includes(text), message);
}

function countText(text) {
  return html.split(text).length - 1;
}

requireText(
  '<section id="view-developer" class="view-section developer-study-layout" aria-labelledby="developer-page-title">',
  '開発者について画面が新しいdeveloper-study-layoutテンプレートとして定義されていません。'
);
requireText(
  'class="developer-study-hero"',
  '開発者について画面に新しい書見台ヒーローがありません。'
);
requireText(
  'class="developer-study-glance" aria-labelledby="developer-glance-title"',
  '開発者プロフィールの概要面がセマンティックに定義されていません。'
);
requireText(
  'class="developer-study-link-list"',
  '公式リンクの独立した導線構造がありません。'
);
requireText(
  'class="developer-study-process" aria-label="開発の進め方"',
  '開発の進め方を示す3段階の視覚的な説明がありません。'
);

requireText(
  'class="developer-study-repository-list"',
  '公開リポジトリと関連ソースの独立した一覧構造がありません。'
);
// 2026-12-20: 一覧3件のうちtenmei-mori/statusは独立リポジトリではなく本体の
// サブディレクトリのため、見出しを「公開リポジトリ」から実態に合う名称へ改称した。
requireText(
  '<h2 id="developer-repositories-title" class="developer-study-pane-title">公開リポジトリと関連ソース</h2>',
  '公開リポジトリと関連ソースの見出しがありません。'
);
assert.equal(
  countText('developer-header-hero-card'),
  0,
  '開発者について画面の置換前ヒーロー構造または旧スタイルが残っています。'
);

[
  'こんにちは、nden148です。個人でWebサイトの企画・開発・運営をしています。思いついたアイデアを実際に使える形にしていくことや、公開したものを少しずつ改善していくことが好きです。',
  'Webサイトの企画・構成・UI改善',
  'AIを活用したコード作成と開発',
  'GitHubでのソース管理・テスト・改善',
  'ゲーム・Minecraft',
  'YouTube・Instagram・Facebook',
  'AI・新しい技術・海外の情報',
  '開発では、まず作りたいものや解決したい問題を整理し、必要な機能や画面構成を考えます。そのうえでAI開発ツールを活用して実装を進め、GitHubで変更を管理しています。現在はMuseをメインのAI開発ツールとして使い、コードの作成や修正をAIと一緒に進めています。',
  'AIにすべてを任せきりにするのではなく、何を作るか、どこを改善するか、何を優先するかを決めるのは自分です。',
  '天命乃杜 本体（index.html・認証／AI案内バックエンド）',
  '社務所だより・神籤草子の記事を分析・可視化する外部ダッシュボード',
].forEach((text) => {
  requireText(text, `開発者について画面の既存本文または説明が失われています: ${text}`);
});

// 2026-12-20: 削除済みで404のtenmei-mori/omikuji-benchを公開リポジトリ一覧から除去したため、固定リンク・外部リンク件数（7→6）・aria-label件数（8→7）を実態へ追随させた。検査自体は維持する。
[
  'https://discord.gg/Ys6hpbNdcV',
  'https://github.com/nden14800',
  'https://www.youtube.com/@nden148-x2g',
  'https://github.com/nden14800/tenmei-mori',
  'https://github.com/nden14800/tenmei-mori-article-analysis-dashboard',
  'https://github.com/nden14800/tenmei-mori/tree/main/status',
].forEach((href) => {
  requireText(href, `開発者について画面の既存リンクが失われています: ${href}`);
});

assert.equal(
  (developerSection.split('target="_blank" rel="noopener noreferrer" class="developer-study-').length - 1),
  6,
  '開発者について画面の外部リンク6件に安全な新規タブ属性が揃っていません。'
);
assert.equal(
  (developerSection.match(/aria-label="/g) || []).length,
  8,
  '開発者について画面の活動要点・開発プロセス・外部リンク6件にアクセシブルな名称が揃っていません。'
);
requireText(
  'class="bi bi-person-workspace" aria-hidden="true"',
  'プロフィール概要が既存のBootstrap Iconsを使用していません。'
);
assert.equal(
  /[🧑🛠️🎮🌐]/u.test(developerSection),
  false,
  '開発者について画面のプロフィール項目に絵文字が残っています。'
);
assert(html.includes('.developer-study-process small { margin-top:4px; color:var(--tm-text-sub); font-size:14px; line-height:1.8; }'),
  '開発プロセスの補助文字は他画面と同じ14px・行間1.8に揃えてください。');
requireText(
  '.developer-study-link:focus,',
  '公式リンクの可視フォーカス規則がありません。'
);
requireText(
  '.developer-study-repository:focus,',
  '公開リポジトリと関連ソースの可視フォーカス規則がありません。'
);
requireText(
  'border-top:2px solid var(--tm-gold); border-radius:0; background:transparent;',
  '開発者ヒーローのトークン追随規則（ダーク含む）がありません。'
);
requireText(
  '@media (max-width: 760px) {\n    .developer-study-hero,',
  '開発者画面のモバイル単列レイアウト規則がありません。'
);

requireText('id="view-site-history"', '天命乃杜の変遷ビューがありません。');
requireText('function updateSiteHistoryTimeline()', '時代の長さ・帯幅の自動計算がありません。');
requireText('.tmh-segment { display:flex; flex-direction:column; flex:1 1 0; min-width:0;', '上部SITE HISTORYの帯が日数比例で伸縮できる設定になっていません。');
requireText('.tmh-segment-name { display:block; margin-top:8px; font-size:14px; font-weight:700; line-height:1.5; text-align:center; white-space:normal; overflow-wrap:anywhere; }', '上部SITE HISTORYの時代名が狭い帯幅に合わせて折り返されません。');
requireText('if (segment) segment.style.flexGrow = String(days);', '上部SITE HISTORYの帯幅が時代の日数に追随していません。');
requireText("var proportionalWidth = Math.max(8, Math.round(entry.days / longest * 320));", '時代ごとの帯の土台幅が日数比例になっていません。');
requireText("track.style.flex = '0 1 ' + proportionalWidth + 'px';", '時代ごとの帯幅が固定のままです。');
requireText("if (fill) fill.style.width = '100%';", '日数比例の帯の塗りが土台全体に反映されていません。');
requireText("timeZone: 'Asia/Tokyo'", '年表の日付が日本時間基準になっていません。');
requireText('function loadShotSources(era)', '画像出典メタデータの自動読み込みがありません。');
requireText('data-shot-source="shimen:main"', '紙面の杜の主画像に出典メタデータの紐付けがありません。');
const shotSourceMetadata = fs.readFileSync(path.resolve(__dirname, '..', 'assets/history/shot-sources-shimen.js'), 'utf8');
const shotSourceRecorder = fs.readFileSync(path.resolve(__dirname, '..', 'scripts/history/update-shot-source.cjs'), 'utf8');
assert.match(shotSourceMetadata, /sha: "7680460cbfafa5c9dc968c6a90fe0be06afb3667"/, '紙面の杜の主画像の撮影元コミットが記録されていません。');
assert.match(shotSourceRecorder, /git', \['rev-parse', 'HEAD'\]/, '撮影元コミットをHEADから記録する処理がありません。');
requireText('天命乃杜の変遷 ― UIと機能の歩み', '変遷の見出しがありません。');
requireText('data-era-panel', '変遷の時代区分がありません。');
requireText('画面画像は過去のコミットを2026年12月20日に展開して再現撮影したものです。', '再現撮影である旨の明示がありません。');
requireText('data-compare', '変遷の時代比較がありません。');
requireText('site-history-first-year-title', '一周年の記録と二年目への方針がありません。');
requireText('2027年1月2日は、正式公開から一年を迎える節目です', '正式公開一周年の日付が正しく記載されていません。');
requireText('訪れてくださった方、記事を読んでくださった方', '一年間を見守った訪問者への感謝がありません。');
requireText('二年目から、その先へ', '二年目に向けた方針がありません。');
requireText('表示・操作・読み込みの安定性を継続して確かめ', '二年目の方針が具体的でありません。');

requireText('tmh-lightbox', '変遷の画像拡大がありません。');
requireText('遷移期', '変遷の遷移期がありません。');
requireText("showView('site-history')", '変遷への導線がありません。');

const iconSystemCss = fs.readFileSync(path.resolve(__dirname, '..', 'assets/css/tenmei-icon-system.css'), 'utf8');
assert.match(iconSystemCss, /\.tmh-seal > \.tm-icon-svg,\s*\.tmh-seal > i\.bi\s*\{\s*align-self:\s*flex-start;/,
  'SITE HISTORYの印章アイコンを、グローバルLucide中央揃えでラベルから離さず左端に揃えてください。');

console.log('開発者について画面の回帰テストに合格しました。');
console.log(JSON.stringify({
  developerStudyTemplate: true,
  profileContentPreserved: true,
  officialLinksPreserved: true,
  repositoriesPreserved: true,
  bootstrapIconsUnified: true,
  themeRulesPresent: true,
  visibleFocusPresent: true,
  mobileLayoutPresent: true,
}, null, 2));
