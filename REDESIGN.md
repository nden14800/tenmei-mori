# tenmei-mori Ver.5.0 UI大規模刷新 記録（REDESIGN.md）

- 基準コミット: tenmei-mori `209b5f42`（2026-12-13に `git pull --ff-only` 済み）
- ルール: `AGENTS.md`（共通ルールをリポジトリ直下に新規作成）
- 状態: 段階1（軽量化）実施済み・未コミット。ダッシュボード同期の先行改修はコミット・push済み（`2cb252f`）

## 決定事項（ユーザー回答 2026-12-13）

1. 記事JSONは3ファイル（索引＋社務所だより本文＋神籤草子本文）
2. ホームはB案「杜の入口」型。中央寄せヒーローにしない
3. PCナビは左固定。文字ラベル付きに広げる
4. Zen Old Mincho は除去し Shippori Mincho に統一する
5. 状況ページは今回は触らない（内部 `view-status` と外部サイトの二重存在も据置）
6. `view-profile` と `view-history` は入れ子ではない（`view-profile` は17538–17540行で閉じる。確認済みのため対応不要）
7. 記事分析ダッシュボードの同期を先に直す（実施済み。下記参照）
8. `AGENTS.md` と REDESIGN.md の作成を許可（作成済み）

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

## ダッシュボード同期の先行改修（決定7）【実施済み・未コミット】

- 対象：隣フォルダにcloneした `tenmei-mori-article-analysis-dashboard` の `scripts/sync-tenmei-data.mjs`
- 変更：記事データの読込部分のみ。JSON3ファイルが揃えばJSON優先、無ければ従来通り `index.html` の配列を読む。部分存在は不足ファイルを示してエラー（混在防止）。色定義（`COLUMN_TAG_STYLES`、`NEWS_TAG_COLOR_CLASS_MAP`、CSS変数）は今まで通り `index.html` から読む
- 環境変数：既存 `TENMEI_SOURCE_FILE` に加え、任意で `TENMEI_SOURCE_DIR` と3ファイル個別指定（`TENMEI_ARTICLES_INDEX_FILE` / `TENMEI_NEWS_ARTICLES_FILE` / `TENMEI_COLUMN_ARTICLES_FILE`。テスト時の明示用。いずれか指定されればJSON必須モード）
- 追加テスト：`tests/sync-json-equivalence-regression.cjs`
- 実測結果（2026-12-13）：
  - 現行データから仕様どおりのJSONを生成し両形式で同期 → ダッシュボード `index.html` が**バイト一致**（news 92件 / columns 69件）。部分JSONではエラーを確認
  - 既存テスト `dashboard-data-sync-regression.cjs` はローカル実行で初回同期一致のassert（575行）で失敗したが、**変更前のスクリプトでも同一箇所・同一様式で失敗**することを確認（WindowsチェックアウトとCI環境の差異が原因と推測。私の変更による退行ではない）。CI上での再実行が最終確認になる
- 未実施：ダッシュボード側ワークフローへの新規テスト配線（コミット判断時にあわせて決める）

## 段階1（軽量化・JSON分離）実施記録【実施済み・未コミット】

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
- ダッシュボード側の既存テスト（`dashboard-data-sync-regression.cjs` が本体index.htmlの配列抽出に依存）と等価性テスト（本体index.htmlから基準データを組む）はJSON化に未対応。本体を push する前にダッシュボード側の追随が必要（同期スクリプト自体は対応済み・push済み）

## 段階2（デザインの土台とナビゲーション）実施記録【実施済み・未コミット】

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

- PC（769px以上）：左固定248px・アイコン＋文字ラベル常時表示。既存ボタンのidと接続先はそのまま維持し、分類見出し（ホーム／占う／読む／記録／その他）で再編成
- モバイル（768px以下）：上部バー＋下部固定5タブ。占う／読む／記録／その他は下部シート（カテゴリメニュー）から各画面へ到達できる。ホームはタブ直接遷移
- 実ブラウザで全19導線（PC）とモバイルシート経由の到達を1件ずつ確認済み（おみくじは参拝者名モーダルが開く既存仕様を確認）

### 土台（CSS変数・共通部品・書体）
- トークンを `:root` / `:root.dark` に定義（色はAGENTS.md指定のライト／ダーク値、文字17px・補助14px、余白8px倍数、角丸8pxと16pxの2種、動き150ms／画面遷移300ms）
- 共通部品（ボタン・入力欄・カード・見出し・一覧行・タブ・バッジ・空状態・読み込み中）を `.tm-*` として定義し、ナビ／モバイルタブ／シート／フッターへ適用。既存画面の部品への置き換えは次段階以降（各画面の中身は不変更）
- Zen Old Mincho を除去（181箇所をShippori Minchoへ置換し、Google Fonts読込からも除外。`assets/css/tenmei-ai-agent.css` と `assets/js/tenmei-mini-games.js` も同様）。見出しShippori Mincho／本文Zen Kaku Gothic Newに統一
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

## 段階3（ホームとおみくじ）実施記録【実施済み・未コミット】

### ホーム（B案）
- 左寄せの大きな明朝見出し＋朱の「おみくじを引く」ボタンを主役とし、PCは右列に「今日は何の日」と新着の読み物（杜の便りタブ）、モバイルは下に並べる構成へHTMLを作り直した。中央寄せヒーローは廃止
- ホームから外した情報と移行先：
  - クイックアクセス6件（12星座占い／全国の運気／おみくじの轍／デジタル御守／神籤草子／環境・表示設定）→ 段階2の左ナビ・モバイルタブの各分類へ移管（全て到達可能であることを段階2で確認済み）
  - 累計参拝者数・おみくじ発行総数のカード → 主役ボタンの下にコンパクトな状況行として残置（動的IDは維持）
  - 装飾の紋（TENMEI SHRINEの円形エンブレム）と常時アニメーションの紙吹雪コンテナ → 削除（アニメーション初期化にはガードを追加）
  - バージョン行の「最新版」バッジ → 削除（バージョン表記と更新の軌跡ボタンは残置）
- 旧ホームCSSブロック（Ver.4.0: ホーム）を削除し、新しいホーム用CSSブロックに置き換えた。ホーム内インラインの旧共通スタイルは他画面共用のため残置

### おみくじフロー
- 心構え：手順は1カラムで読み進め、進むボタンは幅いっぱいの大きなボタンにした（次回省略チェックはその下）
- 授与所：札の一覧は既存の札UIを維持し、案内リストはPCでは3列、モバイルでは1列に整理
- 抽選演出：5秒のカウントダウンを2.6秒（3・2・1表示の円環進行）に短縮し、画面タップで待たずに結果へ進めるようにした。神速の祈り／「動きを減らす」設定時は従来どおり即時表示
- 結果：表示順を「運勢カード → AIひとこと相談 → 保存（画像・PDF）→ 共有 → 次の行動（ホーム／もう一度）」に変更し、次に試す系の導線と読書ガイドはその後ろへ移した
- 抽選確率（48パターン＝12運勢×4・均等抽選）、保存条件、共有手段、PDF保存、AI相談の接続は変更していない

### 確認結果
- スクリーンショット（ホーム／心構え／授与所／抽選中／結果 × 360/390/768/1366px × ライト/ダーク計40枚）を `C:\Users\kairy\AppData\Local\Temp\opencode\stage3-screenshots` に保存し、目で確認して修正した（360px幅での下部タブのラベル折り返し等）
- 実ブラウザで抽選一連の動作を確認：ホームCTA→参拝者名モーダル→心構え→授与所（札40枚生成）→抽選完了まで約3.2秒（演出2.6秒＋結果準備）、タップスキップで約1.1秒、結果の表示順と保存・共有・AI相談の接続維持を矩形位置と存在で確認。確率データ48件も不変を確認
- テスト全体32/54合格。失敗22件は段階2時点と同一の既存失敗で、新規失敗はない。新規 `home-omikuji-stage3-regression.cjs` を追加
- 翻訳manifestを再生成（4,178→4,172件。外した旧ホーム文言の減少と抽選ヒント文の追加による）。翻訳辞書 curated 2,273件は不変
- 未確認：ローカル確認ではAPIが無いため累計カウンタは「---」表示になる（本番APIでの表示はpush後に確認）。実機での表示も未確認

## 段階3やり直し実施記録【実施済み・未コミット】

前回の段階3（カードの並べ替えとCSS追加のみ）を、指定の構成どおりHTMLから作り直した。

- 共通：飾りの英字見出しと丸い飾りバッジ（紋章マーク類）を削除。カードの中にカードを入れず、影と角丸の箱を減らして余白と細い線で区切る構成にした。14px未満の文字は新規CSSでは使っていない
- ホーム：最初の1画面は日付・縦書き（`writing-mode: vertical-rl`）の大きな明朝題字「天命乃杜」・CSS/SVGのおみくじ筒・「おみくじを引く」ボタンだけにした。PCは左に題字、中央に筒、右下にボタンで画面の高さいっぱいを使い、スマホは題字と筒を横に並べてその下に横幅いっぱいのボタンを置く。表示時に題字と筒が一度だけ順に現れ、ボタンに触れると筒が小さく揺れる（動きを減らす設定では無効）。挨拶・説明文・Discord・累計カウンタ・由緒は下の段へ移し、新着の読み物は枠なしの行リスト3件にした
- 心構え：見出し1つ・所作4つの短い行・進行の細い1行・「整いました」ボタンだけの画面にした。長い説明は `<details>` に畳んだ
- 授与所：大きな説明カードと案内リストを削除して短い案内1行にし、札は68×180pxに拡大してすぐ表示されるようにした（札の列数計算の寸法も追随）。触れると札が持ち上がる
- ナビ：左ナビの二重枠をやめ、高さ800pxでは行間を圧縮して全項目がスクロールなしで見えるようにした（短い画面では分類見出しを省きボタン高さを可変にする）
- フッター（モバイル）：下部タブと重複するリンク群を畳み、プライバシー・使い方・クッキー設定・SNS・著作権表示だけを常時表示する形にした
- 古いCSSの削除：心構え・授与所の旧v4規則94件を削除し、旧ホームCSSブロックも削除した。結果画面など他画面と共用する規則は残置している
- 確認：390x844と1366x800で各画面のボタン・札の下端座標が画面内（モバイルは下部タブより上）にあることを実ブラウザで計測。ライト/ダークのスクリーンショット40枚を `C:\Users\kairy\AppData\Local\Temp\opencode\stage3redo-screenshots` に保存して目で確認した。抽選・保存・共有・PDF保存の動作と結果の表示順は従来どおり確認済み
- テスト：全体32/54合格（失敗22件は従来と同一集合）。関連検査（omikuji-account / home-article-layout / sidebar-draw-history / navigation-foundation / home-omikuji-stage3）は新しい構成に合わせて更新した
- 翻訳manifestを再生成（4,172→4,154件）。翻訳辞書 curated 2,273件は不変
- 未確認：実機でのsafe-area表示。札は全40枚ではなく最初の数行がスクロールなしで見えることを確認した（全件表示ではない）

## 新配置案の要点

- 共通ナビ：スマホは下部固定5タブ（ホーム／占う／読む／記録／その他）＋safe-area、PCは左固定・文字ラベル付きの同じ5分類
- ホームB案「杜の入口」：左寄せの大見出し「今日の運勢を引く」→朱ボタン→「今日は何の日」と新着読み物。PCは2カラム（左CTA、右読み物）、スマホは縦並び。中央寄せヒーローにはしない
- 占う：心構え→授与所→結果の一本道。読む：本文17px・行間1.8・目次レール。記録：轍／参拝の記録と傾向／全国を集約。その他：設定・アカウント・案内の3群に集約
- 下部タブとの競合対策としてAI案内・Cookie・トースト・戻るボタンの下部オフセット（既存88–96px＋safe-area）を再設計する

## 段階計画（0〜8）

- [x] 段階0 調査と計画（本書）
- [x] 段階0.5 ダッシュボード同期の先行改修と両形式の等価性確認（コミット・push済み `2cb252f`）
- [x] 段階1 軽量化：記事JSON分離（索引＋本文2種、本文は記事を開く時に読む）、関連スクリプト・テスト・ワークフロー追随、manifest再生成
- [x] 段階2 デザインの土台とナビゲーション：CSS変数集約、書体2種化（Zen Old Mincho除去）、共通部品、5分類ナビ（PC左固定・モバイル下部タブ）、`showView`へのView Transitions組込み、reduced-motionの統一
- [x] 段階3 ホームとおみくじ（やり直し）：縦書き題字＋筒の主役ホーム、心構えは見出し・所作4行・「整いました」だけ、授与所は短い案内と大きな札、抽選演出2.6秒＋タップスキップ、結果の表示順変更
- [ ] 段階4 占うフロー（心構え→授与所→結果、演出は1箇所に）
- [ ] 段階5 読む（news/column/記事詳細、選択欄・日付欄の48px統一）
- [ ] 段階6 記録（轍・参拝の記録と傾向・全国）
- [ ] 段階7 その他と部品（設定・アカウント・使い方・文書・Labs、全モーダルとトーストの統一。状況ページは触らない）
- [ ] 段階8 全体確認（360/390/768/1366px×ライト/ダーク、関連テスト全実行、翻訳辞書に当たらなくなる文言の一覧化）

## 未完了・未確認

- 既知の不具合: ?guide_article= を読み取る処理がない（今回は直さない）
- ダッシュボード側：既存テストと等価性テストのJSON追随（本体pushの前提）、CIでの再実行、新規等価テストのワークフロー配線
- 本体側：翻訳適用自体は段階1で確認済みだが、記事本文中の短い断片が英訳されるケースは未検証
- 参考サイトのスクリーンショット実物、ブラウザ実表示・Lighthouse計測（未確認）

## 確認方法（各段階共通）

- ローカルサーバーで幅360/390/768/1366px、ライト/ダークを確認。できなければ「未確認」と明記
- 関連テストを `node tests/<名前>.cjs` で実行。古くなった検査は理由を書いて更新し、通すためだけに消さない
- コミット・pushはユーザーの指示があるまでしない
