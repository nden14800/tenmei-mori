# tenmei-mori Ver.5.0 UI大規模刷新 記録（REDESIGN.md）

- 基準コミット: tenmei-mori `209b5f42`（2026-12-13に `git pull --ff-only` 済み）。土台整理時点のmain最新は `05fe8d1`（2026-12-19）
- ルール: `AGENTS.md`（共通ルールをリポジトリ直下に新規作成）
- 状態: 段階0.5・段階1・段階2・段階3R・段階3Rフォローは実施済みで、mainへコミット・push済み（本番公開済み）。段階3 B案「杜の入口」は正式に破棄し、見本5ホーム（段階3R）を正とする（2026-12-19決定）。残りは共通部品統一と段階4〜8

## 決定事項（ユーザー回答 2026-12-13）

1. 記事JSONは3ファイル（索引＋社務所だより本文＋神籤草子本文）
2. ~~ホームはB案「杜の入口」型~~ → 2026-12-19に正式破棄。見本5ホーム（段階3R実装）を正とする。既存の英字小見出し（DAILY PILGRIMAGE等）は現行維持
3. ~~PCナビは左固定・文字ラベル付きに広げる~~ → 現行仕様は左固定104pxレール（5分類）＋分類クリックで開く項目パネル（232px）。ホバー展開・開閉トグル・開閉方式設定・ピン留め展開は置かない（2026-12-19確定）
4. ~~Zen Old Mincho は除去し Shippori Mincho に統一する~~ → Zen Old Minchoを残し3書体（Shippori Mincho＋Zen Kaku Gothic New＋Zen Old Mincho）を正式とする。Zen Old Minchoの用途は記事本文（`--article-font-family`）と刷新前からの見出し指定（2026-12-19決定）
5. 状況ページは今回は触らない（内部 `view-status` と外部サイトの二重存在も据置）
6. `view-profile` と `view-history` は入れ子ではない（`view-profile` は17538–17540行で閉じる。確認済みのため対応不要）
7. 記事分析ダッシュボードの同期を先に直す（実施済み。下記参照）
8. `AGENTS.md` と REDESIGN.md の作成を許可（作成済み）
9. 配色は見本5の実装値を正本とする（ライト背景 #f5f4f0／朱 #b91c1c／金 #c5a059、ダーク背景 #0d0d0d／朱 #b83b42／金 #e2bd68等。詳細はAGENTS.md）。土台トークン（`--tm-*`）の旧指定値は、見た目が変わるため共通部品統一の段階で目視確認しながら移行する（2026-12-19決定）
10. コミット方針はAGENTS.md側を正とする（確認に合格した段階は許可を待たずmainへpush。mainへのpushは本番公開）。本書末尾の旧記述は無効（2026-12-19決定）
11. 変更はUIのみ。機能・挙動・API・データ・既存ID/関数名・サイト表示文言は変更しない。バージョン番号更新と社務所だより記事追加はユーザーが指示するまでしない（2026-12-19確認）

## 段階0 調査結果（確認済みの事実）

### 規模と重さ
- `index.html`: 2,934,661 bytes / 39,558行、gzip後 667,975 bytes（652KB）
- `<style>`: 36ブロック 878,943 bytes / 16,694行。最大ブロック単体405KB
- `<script>`インライン: 25ブロック 1,606,807 bytes。本体ブロック単体1,454,022 bytes
- 記事データ: `newsData`（20082–23735行）442KB・92件、`columnData`（23738–26419行）331KB・69件。合計772KB（全体の26%）、gzip合計195KB（全体gzipの29%）
- `!important` 2,389件、`backdrop-filter` 29箇所、`@keyframes` 32種・`infinite` 18箇所（`paperFly`、`mistRotate`、`pulseLight`、`kira-pulse-*`、AI系等）
- 書体は3書体・11ウェイト（Shippori Mincho / Zen Old Mincho 参照182回 / Zen Kaku Gothic New）を一括読込。Bootstrap Icons 1.13.1、Turnstile、output.css 59KB等がrender-blocking
- Leafletとhtml-to-imageは画面を開いた時のみ動的読込（368–425行）。この方式を記事JSON読込にも使う

### 画面と導線
- `id="view-*"` は24件＝section画面22＋内包リスト2（`view-news-list` / `view-column-list`）
  - ホーム: `home`
  - 占う: `omikuji-mindset`→`draw`→`result`、`zodiac`、`dream`、`omamori`
  - 読む: `news`、`column`、`article-detail`（news/column共通）
  - 記録: `history`、`profile`、`stats`（参拝の記録と傾向の両方）、`prefecture`
  - その他: `settings`、`auth`、`howto`、`status`、`about`、`developer`、`privacy`、`lab`
- 導線はサイドバー（`nav-*`約17項目）、ホームのショートカット、結果画面の次アクション、フッター
- `showView` は3層構造（本体28633行＝Labロック＋遷移＋画面別初期化／ラッパー32790–行＝ナビ表示切替とLabロック重複／37131行で `writable:false` 凍結）。View Transitionsはラッパー側に寄せ、凍結行より前に完結させる

### モーダル・部品
- `<dialog>` 6件（会員ログイン、参拝者名、翻訳、文書履歴、タイムゾーン、Cookie設定）
- `role="dialog"` div 3件（案内ツアー、日付ポップオーバー2件）。静的オーバーレイ：loading、lab、history/dreamログインロック、countdown、edit-profile、バージョン履歴、secret
- JS生成：トースト（`showToast`定義2箇所）、確認モーダル（`showConfirm`）、目次レール5系統、Cookieバナー
- 独自選択欄はネイティブ`<select>` 0件。`tenmei-choice` 15件、`tenmei-date` 7件。48px化の対象は全件

### Ver.5.0 の既存記述
- 書かれていること：ID87（Ver.4.0）は言及なし。ID90（Ver.4.3）は「公開見送り、品質確認後」。ID91は「公開時期・実装とも未定」。ID92（Ver.4.4）は「引き続き未定、実施しない可能性もある」。`assets/data/ai-guide-knowledge.json` にVer.5.0の記述なし。現行バージョンはVer.4.4
- 書かれていないこと：5分類化、下部タブ、デザイン指定、記事JSON分離、View Transitions等の具体策は未記載。今回の指定が正本となる

### 参考調査
- おみくじ堂：トップで「おみくじをひく」が唯一の主役、その下に集計・結び所・新着読み物。構成の骨格のみ参考にする（スクリーンショットは未添付のため視覚密度は未確認）
- Webflow/Figma 2026傾向：コピーの最小化、要点先出し、現在位置の明示、太いタイポグラフィ、軽量・アクセシビリティは採用。派手な色・3D・実験的ナビは指定と矛盾するため不採用
- View Transitions API は同一ドキュメント遷移がBaseline到達済み（web.dev確認）。未対応時は即時切替でよい

## 記事JSON分離仕様（決定1の具体形）

本体コードの分離実装は段階2で行う。ここでは形式だけを正本として固定する。

### ファイル（tenmei-mori の `assets/data/` 配下）

| ファイル | 中身 |
|---|---|
| `articles-index.json` | 一覧表示用のメタ情報のみ（本文なし） |
| `news-articles.json` | 社務所だより本文 |
| `column-articles.json` | 神籤草子本文 |

### `articles-index.json`
```json
{
  "schemaVersion": 1,
  "news": [
    { "id": 92, "title": "...", "date": "2026/12/06", "time": "16:38",
      "tag": "新機能・改善", "tagColor": "text-blue-600", "borderColor": "border-blue-600", "desc": "..." }
  ],
  "columns": [
    { "id": 69, "title": "...", "date": "2026/12/06", "category": "豆知識",
      "icon": "bi-bell", "colorClass": "orange", "desc": "..." }
  ]
}
```
- `id` は整数、その他は文字列。欠落しうる項目（newsの `time`/`tag`/`tagColor`/`borderColor`/`desc`、columnsの `category`/`icon`/`colorClass`/`desc`）も空文字列 `""` で必ず持つ（現行データの欠落は `|| ''` で吸収されているため、統一してしまう）
- 配列順が表示順（現行は新しい順）。実行時は再ソートしない
- 段階1で索引に `chars`（本文文字数）と `imageSeconds`（画像の読了秒数）を追加した。一覧とホームが本文未読込でも従来どおりの文字数・読了目安を表示するための拡張で、表示値は移行前と同一

### `news-articles.json` / `column-articles.json`
```json
{ "schemaVersion": 1, "articles": [ { "id": 92, "content": "<div class=\"article-content\">..." } ] }
```
- `content` は現行 `newsData` / `columnData` の content 値を無変換で移す（文字列）
- 本文ファイルには `id` と `content` だけを持つ。メタ情報の複製は持たない

### 結合規則（検証として固定）
- 索引と本文を `id` で結合する。索引に本文がないID、本文にだけあるID、どちらかの重複IDはエラー
- `schemaVersion` が `1` 以外はエラー
- 合体後の1件は現行の `newsData` / `columnData` の各要素と同形（メタ＋content）になる

### 本体での読み込み方針（段階2で実装）
- 一覧とホームの新着には索引だけを使い、本文ファイルは記事を開く時（`openArticle` / 案内センター深リンク解決時）に初めて読みPromiseでキャッシュする
- 変数名 `newsData` / `columnData` は維持し、同期参照箇所は非同期ローダー経由に寄せる

### 壊れる箇所と直し方（段階2の作業範囲）
- `scripts/build-guide-search-index.cjs`（48–62行のマーカー抽出＋eval）：JSON読込に置換。Pagefind生成物は不変
- `scripts/build-static-translation-data.py`：`source_strings()` にJSON収集（title/desc/contentの可視テキスト）を追加し、manifest再生成。ワークフローのトリガーパスにJSONを追加
- テスト：`column-ui-regression`（マーカー抽出）、`news-ver44-release-regression`（ID92抽出）、`news-ver4-announcement-regression`（直assert）は参照先をJSONに付け替える（意図は維持）。他45件超の文字列assertは変数名維持で通過見込み。非同期ローダーの新規テストを追加
- `.github/workflows/`：onboarding-regression と column-editorial-image-regression、static-translation-manifest のパスに `assets/data/*.json` を追加。デプロイ（`pages deploy .`）は変更不要
- 記事分析ダッシュボード：先行改修済み（下記）

## ダッシュボード同期の先行改修（決定7）【実施済み・コミット・push済み `2cb252f`】

- 対象：隣フォルダにcloneした `tenmei-mori-article-analysis-dashboard` の `scripts/sync-tenmei-data.mjs`
- 変更：記事データの読込部分のみ。JSON3ファイルが揃えばJSON優先、無ければ従来通り `index.html` の配列を読む。部分存在は不足ファイルを示してエラー（混在防止）。色定義（`COLUMN_TAG_STYLES`、`NEWS_TAG_COLOR_CLASS_MAP`、CSS変数）は今まで通り `index.html` から読む
- 環境変数：既存 `TENMEI_SOURCE_FILE` に加え、任意で `TENMEI_SOURCE_DIR` と3ファイル個別指定（`TENMEI_ARTICLES_INDEX_FILE` / `TENMEI_NEWS_ARTICLES_FILE` / `TENMEI_COLUMN_ARTICLES_FILE`。テスト時の明示用。いずれか指定されればJSON必須モード）
- 追加テスト：`tests/sync-json-equivalence-regression.cjs`
- 実測結果（2026-12-13）：
  - 現行データから仕様どおりのJSONを生成し両形式で同期 → ダッシュボード `index.html` が**バイト一致**（news 92件 / columns 69件）。部分JSONではエラーを確認
  - 既存テスト `dashboard-data-sync-regression.cjs` はローカル実行で初回同期一致のassert（575行）で失敗したが、**変更前のスクリプトでも同一箇所・同一様式で失敗**することを確認（WindowsチェックアウトとCI環境の差異が原因と推測。私の変更による退行ではない）。CI上での再実行が最終確認になる
- その後の経緯（2026-12-19時点の実態）：ダッシュボードの自動同期は一度停止していたが、監査テストと同期スクリプトの修正（`ce73481`・`792321d`）後に自動同期が復旧した（`9a04782`）。現在は既存の自動同期ワークフローはそのままに、Museの毎日タスクが数値だけでなく文章まで最新データに更新する運用。ワークフローYAMLの変更は不要とユーザーが決定済み

## 段階1（軽量化・JSON分離）実施記録【実施済み・mainへpush済み（本番公開済み）】

### 数値（gzip9で統一して計測）
| 項目 | 移行前 | 移行後 |
|---|---|---|
| `index.html` | 2,934,661 bytes / 39,558行 / gzip 667,975 | 2,161,243 bytes / 33,330行 / gzip **474,391**（目標480KB以下を達成） |
| gzip6（参考） | 679,528 | 482,761（目標を2,761 bytes超過。測定レベルによる差異として報告） |
| `assets/data/articles-index.json` | — | 91,414 bytes（gzip 23,080） |
| `assets/data/news-articles.json` | — | 396,833 bytes（gzip 100,888） |
| `assets/data/column-articles.json` | — | 341,839 bytes（gzip 76,771） |

- CSSの削除はなし。全 `<style>` ブロックを監査したが「全面未使用」と確認できるブロックは無く、断片的な候補は動的生成（JSからクラス名を組み立てる箇所）の可能性があり未使用と断定できないため削除しなかった
- 記事JSONのキャッシュ対策として `_headers` に3ファイルの `Cache-Control: public, max-age=0, must-revalidate` を追加

### 移行検証
- 移行前の全データ（baseline）と生成したJSONをスクリプトで比較：**161件（news 92 / columns 69）・1,380項目が完全一致**、idと順序も一致
- 本体は索引を起動時に読み、本文は「記事を開く時」と「本文検索の時」だけを読む（実装は `ensureArticlesIndex` / `ensureArticleBodies`）。読み込み失敗時はトーストで知らせる
- `scripts/build-guide-search-index.cjs` はJSON読込に置換済み。生成文書161件までをローカルで検証（Pagefindバイナリ生成は `npx` がこの環境で解決できず未確認。CIのLinuxで実行される）
- `scripts/build-static-translation-data.py` はJSONから従来と同じ範囲（メタ情報と1000字以下の本文）を収集するよう修正し、manifestを再生成。件数は3,914→4,176、fingerprintが変化（理由：移行前の正規表現はJSリテラルの形状に依存し、短い本文の断片を拾い損ねていた一方、記事内スクリプトのクイズ文字列を拾っていた。実行時の翻訳辞書 curated 2,273件は不変で、表示への影響はない）
- `.github/workflows/` の発火パスにJSON3ファイルを追加（static-translation-manifest / onboarding-regression / column-editorial-image-regression）。新規テストをonboardingにも配線

### テスト結果
- 全テスト実行：移行前（HEAD）27/51合格 → 移行後 **30/52合格**。失敗22件は全て移行前から同一の失敗（WindowsのCRLFチェックアウトで失敗する既存のローカル環境差異と推測）で、移行による新規失敗はない
- 移行起因で直したテスト：column-ui / news-ui / news-ver44 / news-ver4-announcement / version-history-ui（参照先をJSONへ付け替え、意図は維持）。新規 `article-data-json-regression.cjs` を追加

### ブラウザでの実確認（Chrome headless・ローカルサーバーで実施）
- ホーム新着（news/column両方、文字数表示付き）：確認。本文はこの時点では未読込（遅延読込になっていることまで確認）
- 社務所だより一覧（索引のみで描画、件数表示「全92件」）、並び替え「古い順」（先頭が最古記事）：確認
- 神籤草子の本文検索（メタ情報に無い語で検索→本文を読んで該当記事を発見）：確認
- 記事詳細を開く（ID92 / ID69、本文表示と冒頭の文字数）：確認。索引の文字数と詳細の実測文字数は一致
- 直接URL（`?guide_article=news-92` で着地後に記事を開けること）：確認。ただし当該パラメータ専用の自動表示ハンドラは移行前のHEADにも存在せず（生成側のみ）、着地だけで記事が自動で開く仕様ではない点は従来どおり
- 読み込み失敗時（JSONを置かないコピーサイトで「新着記事の読み込みに失敗しました」のトーストが出て画面が落ちないこと）：確認
- 翻訳適用（言語ダイアログから英語を選択→画面の文言が英訳に置き換わること）：確認
- 索引の文字数・画像秒数がブラウザ実測と全161件で一致：確認

### 未確認・残課題
- ダッシュボード側の追随は完了済み（自動同期は復旧し、Museの毎日タスクが文章まで更新する運用。上記ダッシュボード節参照）

## 段階2（デザインの土台とナビゲーション）実施記録【実施済み・mainへpush済み（本番公開済み）。PCナビは段階3Rフォローで104pxレール＋分類パネルへ変更済み】

### 旧サイドバーの全導線と移行先
| 旧導線（id） | 接続先 | 新しい分類（PC左ナビ／モバイル） |
|---|---|---|
| nav-home | showView('home') | ホーム |
| nav-omikuji | startOmikuji() | 占う |
| nav-zodiac | showView('zodiac') | 占う（記録のランキングもこの画面） |
| nav-dream | showView('dream') | 占う |
| nav-omamori | showView('omamori') | 占う |
| nav-news | showView('news') | 読む |
| nav-column | showView('column') | 読む |
| nav-history | showView('history') | 記録 |
| nav-stats | showView('stats') | 記録 |
| nav-prefecture | showView('prefecture') | 記録 |
| nav-login-btn | handleProfileClick() | その他 |
| nav-settings | showView('settings') | その他 |
| nav-language | openTranslationPanel() | その他 |
| nav-status | 外部サイト（サービス状況） | その他 |
| nav-developer | showView('developer') | その他 |
| nav-about | showView('about') | その他 |
| nav-privacy | showView('privacy') | その他 |
| nav-howto | showView('howto') | その他 |
| nav-lab | showView('lab') | その他 |

- PC（769px以上）：左固定248px・アイコン＋文字ラベル常時表示（当時の実装。現在は104pxレール＋分類パネルに変更済み）。既存ボタンのidと接続先はそのまま維持し、分類見出し（ホーム／占う／読む／記録／その他）で再編成
- モバイル（768px以下）：上部バー＋下部固定5タブ。占う／読む／記録／その他は下部シート（カテゴリメニュー）から各画面へ到達できる。ホームはタブ直接遷移
- 実ブラウザで全19導線（PC）とモバイルシート経由の到達を1件ずつ確認済み（おみくじは参拝者名モーダルが開く既存仕様を確認）

### 土台（CSS変数・共通部品・書体）
- トークンを `:root` / `:root.dark` に定義（色は当時のAGENTS.md指定のライト／ダーク値、文字17px・補助14px、余白8px倍数、角丸8pxと16pxの2種、動き150ms／画面遷移300ms）。※配色の正本は2026-12-19に見本5実装値へ変更されたが、`--tm-*` の値はまだ旧指定値のまま（差分と移行方針は土台整理節）
- 共通部品（ボタン・入力欄・カード・見出し・一覧行・タブ・バッジ・空状態・読み込み中）を `.tm-*` として定義し、ナビ／モバイルタブ／シート／フッターへ適用。既存画面の部品への置き換えは次段階以降（各画面の中身は不変更）
- Zen Old Mincho を除去（181箇所をShippori Minchoへ置換し、Google Fonts読込からも除外。`assets/css/tenmei-ai-agent.css` と `assets/js/tenmei-mini-games.js` も同様）。見出しShippori Mincho／本文Zen Kaku Gothic Newに統一。※その後段階3RでZen Old Minchoは刷新前の使い方へ復元され、2026-12-19に3書体が正式決定となった（決定4）
- 土台ブロックに `!important` は追加していない（0件）

### 旧ナビCSSの削除
- 削除したもの：max-width:1024px／iPad横向き／ホバー時ピン留めの各サイドバーブロック、sidebar-collapsed専用余白ブロック、モバイル760px／560px帯のサイドバー規則と旧本文オフセット、オーバーライドブロック内のホバー展開とmax-width:1366pxのサイドバー規則、`tenmei-footer-refresh` ブロック全体（フッターのレイアウトは土台ブロックへ移行）
- 書き換えたもの：サイドバー幅変数（80px/240px→248px）、ラベル基本規則のopacity、グループ見出し基本規則、ナビボタン高さ42px→48px、モバイル戻るボタンの下部位置
- オーバーライドブロック自体は履歴画面など画面側の規則を含むため全削除していない

### 重なり対策と画面遷移
- モバイルでは下部タブ（64px＋safe-area）の上に、Cookie案内・戻るボタン・AI案内ランチャー（`assets/css/tenmei-ai-agent.css` 側も修正）が来るようオフセットを定義。トーストは従来どおり画面上部中央で下部タブと重ならない。実ブラウザで各要素の矩形がタブと重ならないことを確認
- 画面遷移にView Transitions APIを導入（対応ブラウザのみ、`prefers-reduced-motion` とサイトの「アニメーションを減らす」設定では即時切替）。`showView` のラッパー内で包み、モバイルタブのアクティブ同期も同時に行う

### 確認結果と未確認
- スクリーンショット（ホーム／社務所だより一覧 × 360/390/768/1366px × ライト/ダーク計16枚）を `C:\Users\kairy\AppData\Local\Temp\opencode\stage2-screenshots` に保存
- テスト：全体31/53合格。失敗22件は段階1時点のHEADでも同一の失敗（ローカルCRLF環境差異と推測）で、新規失敗はない。移行に合わせて更新した検査は mobile-layout / records-footer-controls（理由をコメント済み）。新規 `navigation-foundation-regression.cjs` を追加
- 翻訳manifestを再生成（4,176→4,178件。追加は新規ナビの分類見出し等）。翻訳辞書 curated 2,273件は不変
- 未確認：実機（safe-area付き実機）での表示、AI案内パネルを開いた状態での下部タブとの重なり、画面遷移アニメーション自体の見え方（静止画では評価不可。切替動作は確認済み）
- 仕様変更点：PCサイドバーの開閉モード設定（設定画面）は常時展開ナビにより視覚効果が無くなった。設定項目の扱いは次段階で要確認
- 未実施：常時アニメーションとbackdrop-filterの削減（画面中身不変更のため土台段階では対象外）

## 段階3R（見本5に合わせた4画面の作り直し）実施記録

### 手順1: 段階3の打ち消しと基準復帰
- 対象範囲を確認: `git diff --stat 4248211b HEAD`（statusと翻訳manifestを除く）は `index.html`・`REDESIGN.md`・`tests/` の9ファイルのみだった
- 段階3の変更（`8d30ca72`、`5d6c53e2`、`f318e5b8` と、それに伴うテスト修正コミット群）だけを打ち消し、`index.html`・`REDESIGN.md`・関連テスト7件を段階2のコミット `4248211bfc7a646420dd149bc06b056a50483b07` の状態へ戻した（新規追加されていた段階3回帰テスト1件は削除）。戻し先はこの `4248211b`
- 段階2で除去されていた Zen Old Mincho を刷新前の使い方へ復元した`--article-font-family: 'Zen Old Mincho', 'Shippori Mincho', serif`（記事本文）、見出しのフォント指定（`index.html`・`assets/css/tenmei-ai-agent.css`・`assets/js/tenmei-mini-games.js`）、Google Fonts読込、削除されていた `tenmei-footer-refresh` スタイルブロック。検査は「除去されていること」から「刷新前の使い方に戻っていること」へ理由付きで更新
- 静的翻訳manifestを再生成（4,178件→4,137件。内訳は curated 2,273件不変・未翻訳1,864件。減少分は段階3で増えた文言の除去と、浮遊札の二字熟語リストの置換によるもの）

### 手順2: 見本5に合わせた実装（対象は4画面のみ）
- 共通: 配色を指定値（ライト背景 #f5f4f0／文字 #1a1a1a／補助 #555／面 #fff／罫線 #e2e2e2／朱 #b91c1c／金 #c5a059、ダーク背景 #0d0d0d／面 #111／文字 #f3ede6／補助 #c9bbb2／金 #e2bd68／朱 #b83b42）を `html.dark` で切り替わるCSS変数で実装し、十字の背景模様とラジアルグラデーションを維持。本文17px・補助14px以上・ボタン48px以上。変更は新規スタイルブロック `tenmei-stage3r-refresh` に集約し、既存CSSは削除していない
- ホーム: 題字を2行（1行目＝通常色、2行目＝朱）に分け、左にコピー（日付・挨拶・DAILY PILGRIMAGE・リード・pill・主ボタン・Discord）、右に実物の札5枚を扇状に展開（`home-anim-container` 内に実物の `.omikuji-stick` 構造で生成し、`zoom` で拡大）。主ボタンの天の印は実物の `favicon/favicon.svg` を使用。円形の印（TENMEI SHRINE）は扇の下に配置。QUICK ACCESS は罫線のみの行リスト、社務所だより（タブ）と「今日は何の日」＋カウンター＋由緒（details相当の折りたたみ）＋バージョン表記を2カラムに配置（由緒ブロックはヒーローから下段右カラムへ移動のみ）
- 心構え: 左カラム（円形の印 QUIET PRAYER、流れ 01/03、参拝の流れ・所要時間、題字、リード）と右カラム（所作カード BREATH/POSTURE/INTENTION/READINESS＋「準備が整ったら、授与所へ」＋進むボタン＋省略チェック）に再配置。PCのみ2カラム、モバイルは1カラム
- 授与所: 流れナビ（01 心を整える／02 一枚を選ぶ／03 言葉を受け取る）を追加し、円形の印 TENMEI DRAW＋FORTUNE OFFERING の見出し、「一枚を選ぶ、その前に」の手順3件、金の左罫線リスト、札プールは実物の札を `zoom:1.3`（モバイル1.05）で拡大表示、「札を、もう少し探す」は金の枠線ボタンに変更
- 結果: 円形の印 FATE MESSAGE の見出し、読み取りガイド、PCでは結果札（左）とガイド・保存/共有・次の歩み・発見・AI相談（右）の2カラム。結果札そのもの（`.result-card-outer` 以下と `renderResultToCard` の構造・id）は変更していない。影はラッパー側に付けた
- 実物のまま残したもの: 札（`.omikuji-stick` / `.stick-icon` / `.stick-text` の色・枠・文字。拡大は `zoom` のみ）、結果札の全構造と画像保存・PDF保存が参照するid、円形の印（各画面の `data-ver4-hero-emblem`）、抽選（48通り均等）・保存・共有・PDF・画像保存・AI相談・Turnstile・Cookie同意・翻訳。TTSは作っていない。カウントダウン（5秒・神速の祈りの注記・待機省略）は変更していない

### 差分確認（刷新前 ad18e35 との比較）
- 4画面の見える文言・要素id・関数定義を機械比較: 消えた文言0件・消えたid0件・消えた関数0件（題字「運勢・天命乃杜」は2行表示のため要素が分割されたのみで、文字自体は同一）。追加は授与所の流れナビ6項目とホーム扇状札の「天」「おみくじ」×5
- 例外として消えたもの: `home-anim-container` 内で生成されていた浮遊札のランダムな二字熟語48語（JS装飾文言）。見本の扇状札5枚（実物の `.omikuji-stick`）に置換したため。id自体は維持

### 確認結果
- ブラウザ撮影（ローカルサーバー＋headless Chrome）: 幅360/390/768/1366px × ライト/ダークで4画面と、ホーム下段・結果の操作エリアを自分で目視確認。横スクロールなし（`scrollWidth`＝`clientWidth`）を確認
- 流れ確認: 札を選ぶ→カウントダウン（神速の祈り注記あり）→結果表示がコンソールエラーなく動作。画像保存は生成完了（生成画像が差し込まれる）まで確認、共有はXへの引継ぎURL生成を確認、PDFは印刷処理の呼び出しまで確認（実際の印刷ダイアログはheadlessのため未確認）。生成時の cross-origin CSS 読み取り警告はCDNスタイルシート由来で従来から発生するもの
- 結果札の見た目: 大吉（style-daikichi）・大凶（style-daikyo）・通常（style-normal）を実データで描画して確認。従来通り
- テスト: ローカルCRLF環境では31/53合格（失敗22件は段階2基準でも同一）。LF（CI相当）に変換して全53件を実行すると42/53合格で、失敗11件は基準コミット `4248211b` でも同一の既存失敗（未配線の検査・ローカル環境依存）。CIで実行される関連検査（omikuji-account / onboarding-discovery / navigation-foundation / ai-inline-script-syntax 等）はLFで合格
- 未確認: 本番反映後の表示（push後に確認）、実機表示、印刷ダイアログでのPDF実出力

## 段階3Rフォロー（左レールの完全統一・FOUC修正）【実施済み】（2026-12-19）

- 前提: 並行作業の `7d35a67a`（PC左レール104px＋分類クリックで項目パネルを開く方式）がリモートに入ったため、その方式を正として残骸を除去する形で統一した（常時展開248px案は採用しない）。
- 原因（確認済み）: 左レール化後も旧ホバー展開CSS（`#sidebar:hover` 幅240px等）、開閉マーク3種（`ti-show-sidebar` 等）を持つトグルボタン、`pointerenter`／タッチで開くJS、開閉方式設定（`sidebarButton`）、ピン留め展開（264px）が残存。トグルはホバーモード時に早期returnし「クリックしても無反応」だった。土台CSSと段階3R CSSが文書末尾にあり、旧CSSで先に描画されてから上書きされるFOUC（旧ホーム＋ライトテーマの混在画面）も実測で確認した。
- 変更: トグルボタンと開閉マーク、ホバー展開CSS/JS、タッチで開く処理、開閉方式設定（設定カード・AppConfig・保存読込）、ピン留め展開を全て除去。土台ブロックのPC規則はレール外形（104px・本文margin連動）のみに整理し、レール表示とパネル規則（段階3R-2）はそのまま維持。パネル項目幅が `button{max-width:100%}` に潰されて103pxになっていた不具合も修正（232px＋上限解除）。土台＋段階3R＋フッター刷新＋全体ボタンのブロックを `<head>` 末尾へ移動し、テーマ先行確定スクリプト（保存済み設定・ログイン時メール別キーを再現）を追加。移動で順序が逆転する共有クラス規則は段階3R側をビューIDでスコープして従来表示を維持。
- テスト更新（理由: 旧契約は左レール方式と矛盾しベースラインでも失敗）: `sidebar-draw-history` をレール＋パネル契約へ、`bug-fixes-verification`（不具合1）を残骸除去の検証へ、`column-ui`／`news-ui`／`howto-ui` のcollapsed専用セレクタ期待を残存規則へ、`recovered-release` から `sidebarButton` 項目を除去、`navigation-foundation` にhead配置・トグル除去・テーマ先行スクリプトのassertとレール幅104pxを追加。不具合2の版数assertは従来からの陳腐化で未変更。
- 確認結果（ローカルサーバー＋headless Chrome実測）: 1366pxでレール104px・画面端ぴったり、トグル要素なし、分類クリックでパネルが開き項目クリックで遷移＋閉じること、ホバーしても不変、初期描画（900ms撮影）で旧UIではなく見本5レイアウト＋正しいテーマになること、メイン高さは修正前と同一、横溢なし。390pxは下部5タブ、768px境界は768pxでタブ／769pxでレール（margin-left 0→104px）。
- 未確認: 実機表示、クラウド同期設定とローカル保存が異なる場合のテーマ（headスクリプトはローカル保存で判定）。

## 新配置案の要点（2026-12-19土台整理で現行仕様に更新）

- 共通ナビ：スマホは下部固定5タブ（ホーム／占う／読む／記録／その他）＋safe-area、PCは左固定104pxレール（同じ5分類）＋分類クリックで開く項目パネル（232px）。ホバー展開・開閉トグル・開閉方式設定・ピン留め展開は置かない
- ホーム：見本5ホーム（段階3R実装）を正とする。段階3 B案「杜の入口」は正式に破棄し実装しない。既存の英字小見出し（DAILY PILGRIMAGE等）は現行維持
- 占う：心構え→授与所→結果の一本道。読む：本文17px・行間1.8・目次レール。記録：轍／参拝の記録と傾向／全国を集約。その他：設定・アカウント・案内の3群に集約
- 下部タブとの競合対策としてAI案内・Cookie・トースト・戻るボタンの下部オフセット（既存88–96px＋safe-area）を再設計する

## 段階計画（0〜8）

- [x] 段階0 調査と計画（本書）
- [x] 段階0.5 ダッシュボード同期の先行改修と両形式の等価性確認（コミット・push済み `2cb252f`）
- [x] 段階1 軽量化：記事JSON分離（索引＋本文2種、本文は記事を開く時に読む）、関連スクリプト・テスト・ワークフロー追随、manifest再生成
- [x] 段階2 デザインの土台とナビゲーション：CSS変数集約、共通部品、5分類ナビ（PC左固定・モバイル下部タブ）、`showView`へのView Transitions組込み、reduced-motionの統一（書体は段階3RでZen Old Mincho復元、2026-12-19に3書体が正式決定）
- [x] 段階3 ホームB案「杜の入口」→ 正式に破棄（2026-12-19決定）。ホームは見本5（段階3R）を正とする
- [x] 段階3R 見本5に合わせたホーム／心構え／授与所／結果の4画面の作り直し（段階3の変更を打ち消して段階2基準 `4248211b` から再実装。詳細は上記「段階3R」節）
- [x] 段階3Rフォロー 左レール＋分類パネルへの完全統一（ホバー展開・開閉マーク・開閉方式設定・ピン留め展開の除去）と、土台＋段階3R CSSのhead移動＋テーマ先行確定によるFOUC修正（2026-12-19。上記「段階3Rフォロー」節）
- [x] 土台整理（2026-12-19）：記録・ルールの矛盾解消と正本確定（書体3種・見本5配色・段階3破棄・コミット方針・104pxレール）。詳細は下記「土台整理」節
- [ ] 共通部品統一：モーダル・通知・トースト・確認モーダル・ボタン/入力/選択/日付の意匠統一と、`--tm-*` トークンの見本5正本値への移行（目視確認しながら）
- [ ] 段階4 占うフロー残り（12星座・夢占い・御守。心構え→授与所→結果は段階3Rで実施済み、演出は1箇所に）
- [ ] 段階5 読む（news/column/記事詳細、選択欄・日付欄の48px統一）
- [ ] 段階6 記録（轍・参拝の記録と傾向・全国）
- [ ] 段階7 その他と部品（設定・アカウント・使い方・文書・Labs、全モーダルとトーストの統一。状況ページは触らない）
- [ ] 段階8 全体確認（360/390/768/1366px×ライト/ダーク、関連テスト全実行、翻訳辞書に当たらなくなる文言の一覧化）

## 土台整理（2026-12-19）実施記録

ユーザーが推奨案を承認し、正本を確定したうえで記録・ルールの不整合を整理した。変更はUIと記録・ルール文書のみで、機能・挙動・API・データ・既存ID/関数名・サイト表示文言は変更していない。バージョン番号更新と社務所だより記事追加はしていない。実施済みの4画面（ホーム／心構え／授与所／結果）とナビは作り直していない。

### 確定した正本（決定事項9〜11と決定2〜4の更新）
- 書体：Zen Old Minchoを残し3書体（Shippori Mincho＋Zen Kaku Gothic New＋Zen Old Mincho）を正式とする。Zen Old Minchoの用途は記事本文（`--article-font-family: 'Zen Old Mincho', 'Shippori Mincho', serif`）と刷新前からの見出し指定（index.html・`assets/css/tenmei-ai-agent.css`・`assets/js/tenmei-mini-games.js`・`mobile-responsive.css`等）。AGENTS.mdの「書体は2つまで」を実態に合わせて更新した
- 配色：見本5の実装値を正本とする。AGENTS.mdの指定値を正本値に更新した（ライト背景 #f5f4f0／面 #fff／文字 #1a1a1a／補助 #555／罫線 #e2e2e2／朱 #b91c1c／金 #c5a059、ダーク背景 #0d0d0d／面 #111／文字 #f3ede6／補助 #c9bbb2／朱 #b83b42／金 #e2bd68）
- 段階3 B案「杜の入口」は正式に破棄し、見本5ホームを正とする。既存の英字小見出し（DAILY PILGRIMAGE等）は現行維持
- コミット方針はAGENTS.md側（確認に合格した段階は許可を待たずmainへpush）を正とし、本書末尾の矛盾記述を修正した
- PCナビの決定事項を現行仕様（104px左レール＋232px分類パネル、ホバー展開・開閉トグル・開閉方式設定・ピン留め展開なし）に更新した

### 配色トークンの二重管理と差分（未移行・理由付き）
土台トークン（`tenmei-design-foundation` の `--tm-*`、テスト `navigation-foundation-regression.cjs` が文字列契約で固定）と見本5実装値（`tenmei-stage3r-refresh` 側のCSS変数）は、面の色を除いて値が一致しない。値を差し替えるとナビ・タブ・フッター等の見た目が変わるため、土台整理では変更せず、共通部品統一の段階で目視確認しながら正本値へ移行する。

| 項目 | 土台トークン（旧指定値） | 見本5正本値 | 同一か |
|---|---|---|---|
| ライト背景 `--tm-bg` | #FAF7F0 | #f5f4f0 | 異なる |
| ライト面 `--tm-surface` | #FFFFFF | #fff | 同一（表記違いのみ） |
| ライト文字 `--tm-text` | #1C1B19 | #1a1a1a | 異なる |
| ライト補助文字 `--tm-text-sub` | #55514A | #555 | 異なる |
| ライト主色 `--tm-accent` | #B7282E | #b91c1c | 異なる |
| ライト金 `--tm-gold` | #A8843A | #c5a059 | 異なる |
| ダーク背景 | #141312（旧AGENTS.md指定） | #0d0d0d | 異なる |
| ダーク面 | #1F1D1B（旧AGENTS.md指定） | #111 | 異なる |
| ダーク文字 | #F3EFE6（旧AGENTS.md指定） | #f3ede6 | 異なる |
| ダーク主色 | #E4575C（旧AGENTS.md指定） | #b83b42 | 異なる |
| ダーク罫線 | 未確認 | 未確認（記録に値なし） | 共通部品統一で実測して確定 |

### 記録整理の内容
- 本書冒頭と段階1・段階2見出しの「実施済み・未コミット」を実態（mainへpush済み・本番公開済み）に修正した
- ダッシュボード節の見出しと本文の矛盾を整理し、現在の実態（自動同期は復旧済み、Museの毎日タスクが文章まで更新、ワークフローYAMLは変更しない決定）に合わせた
- 「未完了・未確認」のうち解決済み（ダッシュボード追随）を更新し、未確認のものは「未確認」と明記して残した
- 段階計画に土台整理（完了）と共通部品統一（次）を追加し、段階4の対象を残り画面（12星座・夢占い・御守）に明確化した

### 確認結果と未確認
- 確認済み：main最新が `05fe8d1`（2026-12-19）であること、open Issueが0件であること、文書変更の差分が上記範囲に収まること
- 未確認：実機safe-area表示、AI案内パネルと下部タブの重なり、画面遷移アニメーションの見え方、PDF実出力、Lighthouse。いずれも推測で済みにしていない
- 今回はindex.htmlとCSSに触れていない（見た目が変わる変更を行わないため）。検証は文書差分の静的確認と、push後のCI結果で行う

## 未完了・未確認

- 既知の不具合: ?guide_article= を読み取る処理がない（今回は直さない。機能側のためUI刷新の対象外）
- ダッシュボード側：自動同期は復旧済みで、Museの毎日タスクが文章まで更新する運用（解決済み）。ワークフローYAMLは変更しない決定
- 本体側：翻訳適用自体は段階1で確認済みだが、記事本文中の短い断片が英訳されるケースは未検証（未確認）
- 実機（safe-area付き）での表示：未確認
- AI案内パネルを開いた状態での下部タブとの重なり：未確認
- 画面遷移アニメーション自体の見え方：未確認（切替動作は確認済み）
- PDF印刷ダイアログでの実出力：未確認
- Lighthouse計測：未確認
- ダークの罫線色の正本値：未確定（共通部品統一の段階で実測して確定する）
- `--tm-*` トークンの見本5正本値への移行：未実施（見た目が変わるため、共通部品統一で目視確認しながら行う）

## 確認方法（各段階共通）

- ローカルサーバーで幅360/390/768/1366px、ライト/ダークを確認。できなければ「未確認」と明記
- 関連テストを `node tests/<名前>.cjs` で実行。古くなった検査は理由を書いて更新し、通すためだけに消さない
- コミット・pushはAGENTS.md側を正とする：確認に合格した段階は許可を待たずmainへpushする（mainへのpushは本番公開）。バージョン番号更新と社務所だより記事追加はユーザーが指示するまでしない
