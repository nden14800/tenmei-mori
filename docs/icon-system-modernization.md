# tenmei-mori アイコンシステム刷新

更新日: 2026-12-30  
作業ブランチ: `fix/review-social-share-brand-icons`  
状態: アイコン基盤とSNS共有アクションの見直しは完了。公式ガイドラインと用途を確認し、Discord公式Symbol・LINE Social Pluginsカスタムボタン・その他サービスの汎用共有アイコンを適用。実ブラウザー確認はユーザー指示によりスキップし、静的検査とCIで確認。

## 決定事項

- デザイン方向: modern
- 2026-12-29の動的テンプレート監査で見つかった6クラス（`bi-eye-slash-fill` / `bi-clipboard` / `bi-fullscreen` / `bi-fullscreen-exit` / `bi-suit-spade` / `bi-lamp`）をLucideへ追加対応（`eye-off` / `clipboard` / `maximize` / `minimize` / `spade` / `lamp`）
- Bootstrap CSSフレームワーク: 不使用（Tailwind系output.css＋独自CSS）。Bootstrap Icons CSSは互換用に維持していたが、2027-01-01に依存を除去しLucide SVGへ統一
- 対象範囲: サイト全体
- 基本アイコン: Lucide SVG
- 基本スタイル: 24px viewBox、2px stroke、round cap / join
- 選択状態: Filledを目標とする。既存のBootstrap fill glyphは互換性を保って段階的に整理する
- モーション: 150ms程度の控えめな反応、reduced-motion対応
- SNSブランド: 各サービスの公式ガイドライン・素材・利用条件を用途ごとに確認する。プロフィールリンクと共有アクションの区別だけで一律にロゴ使用可否を決めない。

## 今回の基盤

- Lucide 1.96.0のSVGシンボルを `assets/icons/lucide-sprite.svg` に同梱
- ライセンスを `assets/icons/LUCIDE-LICENSE.txt` に保存
- `assets/js/tenmei-icon-system.js` がBootstrap Iconsの旧クラスからLucideへの対応を行う
- `assets/css/tenmei-icon-system.css` が線幅・サイズ継承・控えめな操作反応を定義
- Bootstrap Icons CSSは2027-01-01に読み込みを廃止（現行UIのbi-*クラスは全てLucide変換対象のため）。ブランドグリフ用途では使用しない。
- 互換マップは261クラス、SVG spriteは174シンボル。index.htmlの静的なbi-*トークン253種類・913回を再集計し、243種類をLucideへ変換。旧ブランドグリフはサイトHTMLから除去し、Discord/GitHubの公式リンクは各社公式素材、SNS投稿アクションはLucide汎用共有アイコンへ移行。261マッピングの参照先シンボル欠落は0件。
- PCナビ・モバイル5タブはactive状態に応じて既存の塗りつぶしアイコンへ切替。Lucideのみの状態は線幅を少し強める
- 新しい外部CDN依存は追加せず、SVG spriteを同一オリジンから配信
- 動的に挿入されたアイコンもMutationObserverと `viewchange` で更新
- プロフィール編集の15種類のアイコン選択肢を、キーボード操作可能なbuttonへ変更。aria-label / title / aria-pressedを追加し、Lucideのアイコン表示・hover・focus-visible・選択状態を統一
- プロフィール保存値は従来の `bi-*` IDを維持。塗りつぶし版の `bi-sun-fill` / `bi-clipboard-check-fill` は識別性を保つため既存グリフを維持
- ブランドアイコンは各社の公式素材と用途条件に従う。Discordリンク・共有アクションは公式Discord Symbol SVGをリポジトリ同梱で使用し、ブランド名を明示して素材を改変しない。GitHubリンクはInvertocat（黒／白）を同梱SVGで使用する。YouTubeリンクは公式アイコン形状（#FF0033の角丸長方形＋白三角）を使用する。SNS共有アクションのロゴ可否はサービスごとに判断し、公式素材の配布だけを利用許諾とみなさない。Facebookは現行の完全なロゴのみを使用し、単独の「f」への切り出しやロゴと「Facebook」文字の接続をしない。Blueskyの許可不要の蝶アイコン利用はプロフィールへのリンクが条件のため、投稿Composerを開く共有アクションには使わない。TikTok for Developersの現行ガイドは連携アプリでのロゴ・アイコン使用に事前の書面許可を要求するため、許可を確認できない現行共有アクションでは汎用アイコンを維持する。LINEは公式ブランドアイコン配布ファイル（PNG）をそのまま同梱して使用する（2027-01-01、再描画パスから差し替え）。
- 御神籤棒の「天」印（`.stick-icon .bi-flower1`）は変換対象外

## 代表的な対応表（全261クラスの対応はJSマップを正本とする）

| Bootstrap Icons class | Lucide symbol |
|---|---|
| bi-house-door | house |
| bi-box-seam | package |
| bi-stars | sparkles |
| bi-moon-stars | moon-star |
| bi-shield-check | shield-check |
| bi-bell | bell |
| bi-journal-text | book-open |
| bi-clock-history | clock |
| bi-bar-chart-line | chart-no-axes-column |
| bi-map | map |
| bi-hourglass-split | hourglass |
| bi-person / bi-person-circle | user-round |
| bi-sliders / bi-sliders2 | sliders-horizontal |
| bi-translate | languages |
| bi-activity | activity |
| bi-code-slash | code |
| bi-info-circle | info |
| bi-shield-lock | shield |
| bi-question-circle | circle-question-mark |
| bi-search | search |
| bi-x-lg | x |
| bi-chevron-left / bi-chevron-right | chevron-left / chevron-right |
| bi-arrow-right | arrow-right |
| bi-flower1 | flower-2（御神籤棒内を除く） |
| bi-sun / bi-tree / bi-cloud / bi-droplet | sun / tree-pine / cloud / droplet |
| bi-lightning / bi-snow | zap / snowflake |
| bi-heart / bi-star / bi-gem / bi-award | heart / star / gem / award |
| bi-rocket-takeoff / bi-compass | rocket / compass |
| bi-calendar / bi-newspaper / bi-image | calendar-days / newspaper / image |
| bi-controller / bi-flask | gamepad-2 / flask-conical |
| bi-database / bi-server | database / server |
| bi-download / bi-upload | download / upload |
| bi-trash3 / bi-pencil / bi-clipboard-check | trash / pencil / clipboard-check |
| bi-check-circle / bi-x-circle | circle-check / circle-x |
| bi-three-dots / bi-list | ellipsis / menu |
| bi-globe2 / bi-share | globe / share-2 |
| bi-box-arrow-up-right | external-link |
| bi-lock / bi-eye / bi-eye-slash | lock / eye / eye-off |
| bi-bookmark-check / bi-file-earmark-text | bookmark-check / file-text |
| bi-send / bi-check / bi-plus-lg / bi-dash-lg | send / check / plus / minus |
| bi-arrow-clockwise / bi-gear | refresh-cw / settings |

## 選択状態

- 通常状態はLucideのアウトラインSVGを使用
- 選択中は既存のBootstrap Icons塗りつぶしグリフがあるナビゲーション・プロフィール項目でそのグリフを維持
- 塗りつぶし版がない項目はLucideのまま線幅を2.35pxへ調整
- PCサイドバーとモバイル5タブの両方に適用し、既存のactiveクラス・aria-currentの制御を監視

## 互換性ルール

1. workers / functions のAPI仕様、DBの `icon_type`、プロフィール許可リストは変更しない。
2. 既存の `bi-*-fill`、特殊な独自アイコン、未対応名はBootstrap Iconsで表示する。SNSブランドは公式画像アセットまたは汎用共有アイコンを使う。
3. 過去の更新履歴・保存文書・スクリーンショットの記録は変更しない。
4. ID、関数名、文言、翻訳キー、抽選・認証・保存の挙動を変更しない。
5. Bootstrap Iconsの読み込みは2027-01-01に廃止済み。スプライト取得失敗時はプレースホルダ表示に戻る。

## 残作業

- [x] 現行index.htmlと全assets/js/*.jsのアイコン名を分類。通常アイコンはLucideへ変換し、旧ブランドグリフは公式画像アセットまたは汎用共有アイコンへ移行。
- [x] ナビゲーションの選択状態をFilledに統一する（既存の塗りつぶしグリフがある項目。その他はLucideの線幅で強調）
- [x] Discord/GitHubの公式リンクに公式配布アセットを適用。
- [ ] SNS共有アクションの各社公式素材を確保し、公式ガイドラインの範囲内でロゴ表示へ移行する。
- [ ] ロゴ素材のライセンス・配布元・更新可能性を記録し、外部CDNの一時URLや第三者製の再描画ロゴを避ける。
- [ ] ライト/ダーク両テーマ・モバイル/デスクトップでロゴの視認性と余白を確認する。
- [x] プロフィール選択肢を新デザインで表示し、DB/APIの旧値を維持する（15種類・キーボード操作とaria属性対応）
- [x] プロフィール編集モーダルの動的アイコン生成に対応
- [x] 主要な動的テンプレート（広告イースターエッグ、AI案内、ミニゲーム）の旧アイコンを監査し、未対応6クラスをLucideへ追加
- [x] index.html内の動的HTMLと全assets/js/*.jsを監査対象に含め、MutationObserverで追加ノード・class変更を再描画する回帰検査を追加。Workerのプロフィール旧値も互換維持。
- [x] アイコン互換レイヤーの回帰テストを追加（tests/icon-system-regression.cjs。プロフィールのaria属性・旧API値・公式ブランド素材の使用と旧ブランドグリフの不在も検査）
- [x] 非ブランドの通常アイコンはLucide化済み。Bootstrap Icons CSSは既存のプロフィール選択状態・未移行の互換用途のため維持。ブランドグリフ依存は解消。
- [x] 360 / 390 / 768 / 1366px、ライト / ダークの実ブラウザー確認はユーザー指示によりスキップ。表示確認済みとは扱わず、未実施として記録。
- [x] 関連する静的回帰テスト・構文チェックをGitHub Actionsで実行。

## 動的テンプレート・残存アイコンの監査（2026-12-29）

- index.htmlのアイコンクラストークンを再集計（`bi-xxx` は説明用プレースホルダーとして除外）：253種類・913回。
- 旧ブランドグリフはサイトHTMLから除去。Discord/GitHubは公式配布素材、SNS投稿アクションはLucide汎用共有アイコンへ移行。全261マッピングの参照先シンボル欠落は0件。
- `tests/icon-system-regression.cjs` はindex.htmlとassets/js配下の全JavaScriptファイルを監査し、未分類クラス・未使用ブランドフォールバック・重複symbol ID・マッピング先欠落を検出する。
- 動的UIのクラス変更時は対象要素の子孫アイコンも再評価し、activeナビゲーションと選択中プロフィールの`-fill`グリフを保持する。
- Lucide spriteは実際のページURLから同一オリジンで取得し、SVG symbolを現在の文書へインライン化してから描画。raw.githackからJSを配信するケースでも、外部SVG `<use>` のクロスオリジン参照に依存しない。
- 実ブラウザー確認はユーザー了承により省略。静的検査とCIの結果のみを確認対象とし、画面表示を実機確認済みとは記載しない。

## ブランドロゴの初回確認メモ（履歴）

この節は初回監査時点の履歴メモ。現在の実装方針は後段の「公式ブランド素材への移行」を正とする。ブランドロゴは一般アイコンと同じアニメーション・色変更の対象にしない。

- YouTube: Google for DevelopersのYouTube Branding Guidelinesに掲載された用途・リンク条件と、小サイズ用アイコンの適用範囲を確認する。
- Facebook: 現行ロゴは青い円内の白い「f」。単体fのみの使用は禁止。共有ボタンは汎用共有アイコンに変更済み。Instagram / Threads: Meta公式配布ロゴのみを使用し、Threadsはアイコン幅の1/4のクリアスペースを確保する。
- X: X公式Brand Toolkitの現行ロゴを使用し、旧Twitter鳥ロゴへ戻さない。
- Bluesky: プロフィールへのリンク用途なら公式蝶アイコンの単色版を使用可能。再着色・変形・影・アニメーションは禁止。
- Discord: 公式Brand Kitのロゴまたはシンボルを使い、変形・再着色しない。シンボル単体はブランドが明確な文脈に限る。
- LINE: 公式Brand Iconをそのまま使う。変形・色変更・装飾・アニメーションは禁止。PC最小高さ20px、モバイル40px。
- TikTok: 2026-12-16更新の公式Developer Guidelinesは、TikTok for Developersと連携するアプリに対し事前の書面許可と公式素材の使用を要求。通常の外部共有リンクにどこまで適用されるかは当該ページだけでは断定せず、TikTok API連携を追加する場合は必ず許可を取得する。

参照:
- YouTube: https://developers.google.com/youtube/terms/branding-guidelines
- Facebook: https://www.meta.com/ja-jp/brand/resources/facebook/logo/
- Instagram: https://www.meta.com/ja-jp/brand/resources/instagram/instagram-brand/
- Threads: https://www.meta.com/ja-jp/brand/resources/instagram/threads/
- X: https://about.x.com/ja/who-we-are/brand-toolkit
- Bluesky: https://bsky.social/about/support/branding
- Discord: https://discord.com/branding
- LINE: https://www.line.me/ja/logo
- TikTok: https://developers.tiktok.com/docs/en/getting-started-design-guidelines

## 今回の確認制約

実ブラウザーでの表示確認・スクリーンショット確認はユーザー指示によりスキップ。通常アイコンの静的監査とGitHub Actionsを実施し、実機表示確認済みとは扱わない。


## 自動テスト実行

- GitHub Actions workflow: `.github/workflows/icon-system-regression.yml`
- Node.js 22で `node --check`（アイコンJS・回帰テスト）と `node tests/icon-system-regression.cjs` を実行。
- 2026-12-29の実行で全ステップ成功。最初の実行ではテスト側のマッピング抽出・アクセシブルラベル判定の誤りを検出し、修正後の再実行で成功した。
- CI成功は静的回帰テストの結果であり、実ブラウザーの表示確認を代替しない。


## 初回ブランドアイコン監査の追記（履歴）

- Facebookの現行Metaガイドラインは単体の「f」ロゴ使用を禁止。共有ボタンの `bi-facebook` を汎用 `bi-share` に変更し、Facebookの文字ラベルは維持。
- フッターのDiscord / GitHub / YouTubeブランドグリフは、共通ホバー色で白からサイトアクセント色へ変わっていたため、ホバー中も白色を維持するよう修正。
- Bootstrap Iconsのブランドグリフは各社の公式配布ファイルそのものではない。形状の識別性と公式資産の同一性・使用許諾は別問題として扱い、公式素材への置換は各社の配布条件・用途・権利条件を確認して行う。
- TikTok Developer Guidelinesの書面許可要件はTikTok for Developers連携アプリに関するページ上の規定。一般的な外部共有リンクへの適用範囲は当該資料のみから断定しない。
- 実ブラウザーでの表示確認は未実施。静的回帰テストでFacebook単体fの不使用とフッターのホバー色維持を検証する。


## 公式ブランド素材への移行（2026-12-29・初回実装記録）

- Discord: Discord公式Brand AssetsページのSymbol SVGを、Discordの公式リンクおよび結果共有アクションに使用。共有ボタンには「Discordで分かち合う」と送信先チャンネルを明記し、ブランドが明確な文脈を維持。素材は再着色・変形せず、公式Blurpleの背景に配置。
- GitHub: GitHub公式GitHub-Mark PNGを、GitHubプロフィールおよびリポジトリへのリンクに使用。黒い公式マークの視認性を保つため白い中立背景上に配置し、画像自体は加工しない。
- X / LINE / Threads / Instagram / TikTok / Bluesky / Facebook: 初回実装では「プロフィールリンクではなく共有アクション」という理由で汎用共有アイコンに統一した。この判断は2026-12-30の再調査により一律ルールとしては不十分と判明。下記の「SNS共有アクションの再監査」を優先し、利用条件を満たす公式ロゴへの置換を進める。
- YouTube: 小サイズのリンクアイコンはYouTube公式ガイドラインの標準デジタル最小サイズ条件を満たさないため、汎用再生アイコンを使用。
- DB/APIの icon_type、プロフィール選択値、既存のリンク先・共有処理は変更しない。
- 公式素材URL:
  - Discord: https://cdn.prod.website-files.com/6257adef93867e50d84d30e2/66e3d7f4ef6498ac018f2c55_Symbol.svg
  - GitHub: https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png
- 公式ガイドライン: https://discord.com/branding / https://brand.github.com/ / https://www.youtube.com/howyoutubeworks/resources/brand-resources/ / https://www.meta.com/brand/resources/threads/ / https://developers.tiktok.com/docs/en/getting-started-design-guidelines / https://www.bsky.social/about/support/branding


## SNS共有アクションの再監査（2026-12-30・公式一次資料の追加確認）

初回実装の「プロフィールリンクではないためブランドロゴを使用しない」という一律ルールは撤回する。ただし、公式ロゴのダウンロードページが存在することと、共有アクション内でそのロゴを使えることは同義ではない。用途が明示的に許可されたもの、利用条件が満たせるものだけを採用する。

| サービス | 公式資料で確認できたこと | 現時点の判断 |
|---|---|---|
| LINE | LINE Social PluginsはWeb共有ボタンの公式デザインとカスタムアイコン方式を明示。サンプル画像とデザインガイドも提供。利用にはSocial Pluginsガイドラインへの同意が必要。公式LINEブランドアイコン一般にも最小サイズ（PC 20px / モバイル40px）とアイソレーション等の規定がある。 | **最有力候補**。ただしSocial Plugins利用規約への同意をこちらで代行しない。ユーザーが同意済みであることを確認するか、別途利用条件を満たすまで現状アイコンを維持。 |
| Facebook | 現行ロゴは青い円内の白いf。最小幅16px、クリアスペースは幅の1/4。単独fは禁止。さらに「ロゴの横にFacebookと書く」ことも明示的な禁止例。 | 現UIはアイコンと「Facebook」ラベルが並ぶため、公式ロゴに単純置換しない。汎用共有アイコンを維持。 |
| Instagram | Meta Brand Resource Centerの公式ロゴのみ使用。提携・スポンサー・推奨を示唆しないこと、ブランド名やロゴを他の商標・一般語と結合しないこと等の規定がある。 | 公式ロゴ配布の存在だけでは共有アクションへの適用可否が確定しない。現在のアイコン＋ラベル配置で問題がないかを明確にできるまで汎用アイコンを維持。 |
| Threads | Brand Resource Centerの公式ロゴのみ使用。アイコン幅の1/4のクリアスペースが必要。ロゴパックはガイドライン等への同意後にダウンロードする形式。 | 公式素材の利用条件と共有アクションへの適用範囲を確定するまで汎用アイコンを維持。 |
| X | 公式ガイドは外部パートナー向け。白黒ロゴ、周囲にロゴ幅相当の余白、形状保持を要求。ガイドに明示されない用途はブランド担当者への確認を促す。 | 共有投稿画面を開くボタンでの使用許諾が明示されていないため、汎用アイコンを維持。 |
| Bluesky | 公式蝶アイコンを許可不要で使えるのは、Blueskyプロフィールへのリンク（またはリンク不可時にハンドル隣接）等の条件付き。単独蝶アイコンは共有Composerボタンに使えない。 | 共有Composerボタンでは汎用アイコンを維持。 |
| TikTok | Developer GuidelinesはTikTok for Developers連携アプリに適用され、同ページはロゴ等の事前書面許可を要求。 | tenmei-moriの一般的な外部共有リンクがDeveloper連携に該当するとは断定しない。許可の確認なしに公式ロゴを使用せず、汎用アイコンを維持。 |
| YouTube | YouTube Iconをソーシャルメディアアイコンパネルに使えるが、リンク先はYouTubeチャンネルでなければならない。API実装用の小サイズ素材にも別条件がある。 | 結果をYouTubeへ投稿するComposerボタンには流用しない。YouTubeチャンネルへのリンクがある場合に限り、別途条件を確認。 |

### 公式一次資料
- LINE共有ボタン: https://developers.line.biz/ja/docs/line-social-plugins/install-guide/using-line-share-buttons/
- LINEデザインガイド: https://developers.line.biz/ja/docs/line-social-plugins/resources/design-guide/
- LINEブランドアイコン: https://www.line.me/ja/logo
- Threads: https://www.meta.com/ja-jp/brand/resources/instagram/threads/
- Instagram: https://www.meta.com/ja-jp/brand/resources/instagram/instagram-brand/
- Facebook: https://www.meta.com/ja-jp/brand/resources/facebook/logo/
- X: https://about.x.com/ja/who-we-are/brand-toolkit
- Bluesky: https://bsky.social/about/support/branding / https://bsky.social/about/support/icons
- TikTok: https://developers.tiktok.com/docs/en/getting-started-design-guidelines
- YouTube: https://developers.google.com/youtube/terms/branding-guidelines

### 実装上の注意
- 公式配布元から取得したファイルをリポジトリ内に同梱し、期限付き・署名付きCDN URLへの直接依存を避ける。
- 公式ロゴの形状をLucide/Simple Icons等で再描画して「公式素材」と扱わない。
- 公式素材の色・比率・形状を改変しない。余白と最小サイズを守る。
- 公式配布ページがチェックボックスによる規約同意を要求する場合、ユーザーに代わって同意・ダウンロードしない。
- 共有処理、リンク先、ラベル、DB/API、プロフィール設定値は変更しない。


## 2026-12-30 — 共有ボタン用途が明示された追加サービスの調査

- Telegram公式Press Infoは、Telegramロゴを「forward to Telegram」ボタン等に使えると明記し、Telegram WidgetsのSharing Buttonへ案内している。公式Sharing Button仕様は、カスタムUIを自由に作成でき、クリック先を `https://t.me/share/url?url={url}&text={text}` とする方法を明示。さらにカスタムボタン内でTelegram公式ロゴを使用してよいと明記している。したがってTelegramは、共有アクション用途の公式許可が一次資料で明確に確認できた候補。ただし現行UIにTelegramボタンは存在しないため、今回の既存ボタン刷新へ新規追加はせず、追加機能として別途扱う。
- Telegramロゴ使用時は、Telegram公式ではないことをユーザーに誤認させない。公式ロゴはPress Infoページから取得し、第三者の再描画素材を使わない。
- Discord公式Brand Guidelinesはロゴをカラー・黒・白で使用可能とする一方、シンボル単体はDiscordブランドが明確に見える、または別の場所で確立している場合に限る。ロゴの変更・変形・再着色は禁止。現在のDiscord共有アクションはDiscord名をテキストで明示しているため、公式Symbolを使う場合もブランド名が十分に読み取れる構成を維持し、マーク自体は加工しない。
- WhatsApp公式ブランド素材は公式リソースセンターからのみ取得し、利用条件の確認・同意後にダウンロードする形式。ロゴの改変や他の語句・画像との組み合わせは禁止される。公式の「Chat on WhatsApp」ボタンは顧客とのチャット開始用であり、一般的な投稿共有ボタンとは用途が異なる。現行共有Composerへの単純転用は行わない。
- Pinterest公式資料はPinterestバッジとCTAのロックアップ、プロフィール誘導用途を規定。Pinterest Developersは別途Save Buttonウィジェットを提供するが、ブランドガイドライン上のバッジ利用条件とSave Button実装は別物として扱う。現行UIにPinterestボタンがなく、投稿Composer向けの汎用ロゴ使用許諾も確認できないため追加しない。
- Reddit公式ブランドページはロゴ構成・色・ブランド資産を説明するが、一般Webサイトの共有Composerボタンへの使用許可を明示していない。ロゴ利用は保留。
- 参照: Telegram Press Info https://telegram.org/press / Telegram Sharing Button https://core.telegram.org/widgets/share / Discord https://discord.com/branding / WhatsApp https://www.meta.com/brand/resources/whatsapp/whatsapp-brand/ / Pinterest https://business.pinterest.com/ja/brand-guidelines/ / Pinterest Save Button https://developers.pinterest.com/docs/web-features/buttons/ / Reddit https://redditinc.com/brand


## 2026-12-30 — 公式素材の取得元を確認（短縮調査）

- Telegram: 公式Press Infoの「Telegram logos」リンクはTelegram公式ドメイン上のZIP配布先へ直接つながる。公式ページは「forward to Telegram」ボタンでの利用を明示し、Telegramを公式に代表していると誤認させないよう求める。実装時はZIPを取得後、収録ファイル形式・解像度・内容を確認してからリポジトリへ同梱する。第三者ロゴ集は使用しない。
- X: 公式Brand Toolkitにロゴのダウンロード項目がある一方、利用時にはTrademark Guidelines、Brand Guidelines、Terms of Service等への準拠が必要。ダウンロード可能という事実だけで、現在の共有Composerボタンへの使用許可が明確になったとは扱わない。
- Instagram / Threads: Meta公式Brand Resource Centerが唯一の利用素材元。Threadsのロゴパックはガイドライン等への同意チェック後にダウンロードする形式。利用条件の同意はユーザー自身が行う必要があるため、未同意の状態で取得・採用しない。
- Discord: 公式BrandページからBrand Kitへ進める。シンボル単体の使用条件は「Discordブランドが明確に見える、または別の場所で確立済み」であり、共有ボタンのラベルと一体で表示する場合もロゴ自体は改変しない。
- 取得元を確認できたことと、素材の利用許諾・規約同意が完了したことは別。素材を同梱する前に、配布元、ファイル形式、利用条件、採用箇所を記録する。

参照:
- Telegram公式ロゴ配布: https://telegram.org/press （Telegram logos）
- Telegram共有ウィジェット: https://core.telegram.org/widgets/share
- X公式Brand Toolkit: https://about.x.com/ja/who-we-are/brand-toolkit
- Instagram公式Brand Resource Center: https://www.meta.com/ja-jp/brand/resources/instagram/instagram-brand/
- Threads公式Brand Resource Center: https://www.meta.com/ja-jp/brand/resources/instagram/threads/
- Discord公式Brand Guidelines: https://discord.com/branding


### 2026-12-30 — 公式素材の形式・配布条件の追加確認

- LINE Social Pluginsのデザインガイドは日本語を含む6言語の共有ボタン用サンプル画像を提供し、Retina向けに原寸の2倍で配布。「LINEで送る」を推奨。これは一般のLINEアプリアイコン素材とは別扱い。利用ガイドラインへの同意は引き続き未確認。
- Bluesky公式Brand Guidelinesは、フルロゴと蝶シンボル、ソーシャルアイコンキットをSVG / PNGで提供。ただし許可不要の蝶アイコン利用はプロフィールへのリンク（またはハンドル併記）が条件。投稿Composerを開く既存ボタンには適用しない。
- Threads公式ロゴパックはMeta Brand Resource Center上で、ガイドライン等への同意チェック後にダウンロードする方式。こちらでチェック・同意せず、取得保留。
- LINE一般ブランドアイコンはAI / PSD / PNGを配布し、変形・色変更・装飾禁止、PC最小高さ20px / モバイル40px。共有ボタンはSocial Plugins専用のデザインガイドを優先し、一般アプリアイコンを代用しない。
- 現段階では素材ファイルを取得・同梱していない。ダウンロード可能であることだけを理由に使用許諾済みと判断しない。
- 参照: https://developers.line.biz/ja/docs/line-social-plugins/resources/design-guide/ / https://developers.line.biz/ja/docs/line-social-plugins/install-guide/using-line-share-buttons/ / https://bsky.social/about/support/branding / https://www.meta.com/brand/resources/threads/ / https://www.line.me/ja/logo


### 2026-12-30 — TikTok・Discord・Xの利用条件を再確認

- TikTok for Developersの最新Brand and Design Guidelines（2026-12-16更新）は、TikTok for Developersと連携するアプリに対し、ロゴ・アイコン等の使用に事前の書面許可を要求。公式ロゴ・ボタンパックの使用、改変禁止も明記。これは開発者連携の規定として扱い、単なる外部リンク全般へ過度に一般化しない。
- TikTokのContent Sharing Guidelines（2026-11-30更新）は、Direct Post APIによる「Share to TikTok」体験を説明し、未監査クライアントの投稿を非公開に制限。tenmei-moriの現行ボタンはAPI連携ではなくアプリへの手動遷移なので、公式Share Kitと同等とは扱わない。公式ロゴ使用許可が確認できないため現状の汎用アイコンを維持。
- Discord公式Brand Guidelinesはロゴ素材の使用について、例外的に許可される範囲以外はDiscordの許可が必要と明記。シンボル単体はDiscordブランドが明確な場合に限定。現行のラベル付きDiscord導線では、ロゴの差し替えは権利確認まで保留。
- Xは過去の公式パートナー向けクイックガイドにロゴの形状・余白等の指定がある一方、現在の一般的な共有Composerボタンへの使用許諾を確認できる現行一次資料は今回の調査で見つからず。Xロゴへの差し替えは保留。
- 参照: https://developers.tiktok.com/docs/en/getting-started-design-guidelines / https://developers.tiktok.com/docs/en/content-sharing-guidelines / https://discord.com/branding / https://business.x.com/en/resources/brand-toolkit


### 2026-12-30 — Instagram・WhatsApp・Pinterest・Redditの追加確認

- Instagram公式ブランドガイドラインは、使用するロゴをBrand Resource Center配布物に限定し、Instagramブランドが最も目立つ表現や提携・推奨を示唆する表現を禁止。また、Instagram/Facebookと他のSNSを同じ場所で言及することは、一般的な「…でフォロー」CTAを除き避けるよう指定。現行の複数SNS共有Composer内でInstagramロゴを使うのはこの条件と整合しにくいため、汎用アイコンを維持。
- WhatsApp公式ブランドリソースは利用条件への同意が前提。公式素材のみ使用可能で、ロゴの改変・他のロゴや一般語との結合・WhatsAppを最も目立たせる表現は禁止。ユーザーによる規約同意がないため素材取得・使用は保留。
- Pinterest公式ブランドガイドラインは、バッジ使用時にCTAを必須とし、テンプレートによるCTAとバッジの比率を要求。これは「Pinterestに保存」等のSave機能とプロフィール誘導の文脈であり、現行の一般的な投稿共有Composerへのロゴ転用の根拠にはならない。
- Reddit公式Trademark Use Policyはブランド資産の使用に許可が必要と明記。Snooマスコットの個人・非営利利用の案内は、サービスの共有ボタンにロゴを組み込む一般許諾とはみなさない。許可未確認のため汎用アイコンを維持。
- 参照: https://www.meta.com/ja-jp/brand/resources/instagram/instagram-brand/ / https://www.meta.com/ja-jp/brand/resources/whatsapp/whatsapp-brand/ / https://business.pinterest.com/ja/brand-guidelines/ / https://redditinc.com/policies/trademark-use-policy / https://support.reddithelp.com/hc/ja-jp/articles/204528509-Reddit-のマスコット-Snoo-を使った創作活動に関するガイドライン



### 2026-12-30 — アイコンライブラリ自体のブランドロゴ方針・ライセンス確認

- Lucide公式はブランドロゴをライブラリに収録しない方針を明示し、ブランドマークが必要な場合はSimple Iconsまたは各社公式ブランド素材を使うよう案内している。Lucideは一般UIアイコン専用として扱い、ブランドロゴをLucide風に描き直さない。ISCライセンスはLucide収録アイコンのソフトウェア利用条件であり、第三者ブランドの商標利用許諾ではない。
- Simple Iconsのプロジェクト自体はCC0だが、個々の収録ロゴがすべてCC0という意味ではない。アイコンごとにライセンス情報が異なる場合があり、情報が未掲載でも無権利・自由利用とは判断できない。Simple Icons自身も、各ブランドの許可やブランドガイドラインを確認し、必要な許諾を利用者が取得するよう明記している。
- したがってSimple Iconsを採用しても、各社の公式ガイドラインや共有ボタン用途の制限を回避できない。公式素材が見つからない場合にSimple IconsのSVGを「公式素材」と表現することも避ける。現在の共有Composerでは、許可条件が明確でないサービスは引き続きLucideの汎用共有アイコンを使用する。
- 参照:
  - Lucide公式ブランドロゴ方針: https://lucide.dev/brand-logo-statement
  - Lucideライセンス: https://github.com/lucide-icons/lucide/blob/main/LICENSE
  - Simple Icons免責事項: https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md


### 2026-12-30 — 現行コードとの照合・Discord共有アクションの調整

- `main` の `index.html` を再確認し、Discord共有ボタンは「Discordで分かち合う」と送信先チャンネル名を表示するため、Discordブランドが明確な文脈に該当すると判断。
- Discord公式Brand Guidelinesはロゴのカラー・黒・白での使用を明示的に認め、Symbol単体もDiscordブランドが明確な場合に使用可能としている。今回のボタンはブランド名と送信先を明示し、公式Symbol SVGを加工せず使用する。
- 共有ComposerのDiscordアクションに公式Symbolを戻し、成功・失敗時に再描画されるボタンHTMLも同じ公式素材に統一。送信処理・文言・ボタンID・Discordリンク先は変更しない。
- `tests/icon-system-regression.cjs` は、共有ボタン本体と2つの再描画状態が公式Discord Symbol SVGと既存ラベルを維持することを検査する。
- 参照: https://discord.com/branding


### 2026-12-30 — SNS共有ボタンの用途別再判定（公式一次資料・実コード照合）

今回の確認では、ロゴ利用の可否と、共有先を開く機能が実際に投稿共有を支援するかを分けて判定する。公式ロゴ配布ページが存在するだけでは、任意のカスタム共有ボタンへの包括的な許可とは扱わない。

| サービス | 現行コードの動作 | 公式資料で確認できた条件 | 現行UIの判断 |
|---|---|---|---|
| Facebook | sharer.phpでページURLを共有。本文はコピー補助 | 現行ロゴのみ。ロゴ単独の「f」切り出し禁止。ロゴの隣にFacebook文字を接続しない。デジタル最小幅16px、余白規定あり | 汎用共有アイコンを維持。将来採用する場合は公式の完全なロゴを独立配置し、ラベルと一体化させない |
| X | x.com投稿Intentを開く | 公式の投稿ボタンはpublish.x.comで生成した埋め込みコードを案内。Toolkitのロゴ配布だけではカスタム共有ボタンへの許諾範囲が不明 | 汎用共有アイコンを維持。公式埋め込みボタン採用は別途検討 |
| LINE | LINE Social Pluginsの共有URLを開く | 公式Social Pluginsはカスタムデザインのボタンを許可。推奨表示文言は「LINEで送る」。カスタム方式ではURLと任意テキストを同時共有可能 | ユーザーがSocial Pluginsガイドラインの同意チェックを実施。公式推奨文言とLINE Greenを使うテキスト型カスタムボタンに変更。ページURLと共有文を送信 |
| Threads | threads.com/intent/postを開く | Meta公式のロゴのみを使用し、アイコン幅の1/4の余白を確保。素材使用は提携・推奨を示唆しないこと | 公式素材の取得・利用条件を確認するまでは汎用共有アイコン |
| Instagram | Instagramトップページを開き、本文コピーを補助 | Meta公式ロゴのみを使用。Instagramブランドを最も目立たせず、提携・推奨を示唆しない。複数SNSを並べる文脈にも注意 | 実際にはInstagram投稿Composerを開く機能ではないため、ロゴは追加しない。ボタン動作・表示名の妥当性は機能改善候補として分離 |
| TikTok | tiktok.com/uploadを開き、本文コピーを補助 | TikTok for Developersの2026年ガイドは、開発者連携アプリでのロゴ・アイコン等に事前の書面許可を要求。公式素材のみ使用 | 書面許可を確認できないため汎用共有アイコンを維持 |
| Bluesky | bsky.app/intent/composeを開く | 許可不要の蝶アイコン利用はBlueskyプロフィールへのリンク（またはハンドル併記）が条件 | 投稿Composerを開く共有アクションには使わず、汎用共有アイコンを維持 |
| Discord | tenmei-moriの参拝記録チャンネルへ送信 | ロゴはカラー・黒・白で使用可。Symbol単体はDiscordブランドが明確な文脈で使用可。ロゴの改変・再着色は禁止 | ボタンにDiscord名と送信先チャンネル名を明記し、公式Symbolを無改変で使用 |
| その他のアプリ | Web Share API、非対応時はコピー | 特定ブランドに依存しない | 汎用共有アイコンを維持 |

#### 実装上の結論
- 「許可されていないロゴを似せて描き直す」「ブランド名だけ残してロゴを偽装する」ことはしない。共有ボタンに必要な機能は保ち、許可が明確でない場合は中立的な共有アイコンにする。
- Blueskyはプロフィールリンク用の蝶アイコンと投稿共有アクションを分離する。現時点でプロフィールURLの存在をコードから確認できないため、新しいプロフィールリンクは追加しない。
- TikTokは公式の書面許可を得ない限りロゴを採用しない。公式ロゴパックが配布されていることだけでは許可済みとしない。
- LINEはユーザー本人がSocial Pluginsガイドラインの同意チェックを実施したことを確認。公式のカスタムボタン方式を採用し、推奨文言「LINEで送る」とLINE Greenを用いたテキスト型ボタンに変更。ロゴ形状を独自に描き起こさず、URLと共有文を両方渡す。
- Instagram・TikTokは現在の実装が各サービスの投稿画面を確実に開くわけではない。ブランドアイコン監査と、共有UXの機能修正を混同せず別タスクにする。

#### 追加で確認した公式資料
- Facebook: https://www.meta.com/ja-jp/brand/resources/facebook/logo/
- X: https://help.x.com/en/using-x/add-x-share-button / https://about.x.com/en/who-we-are/brand-toolkit
- LINE: https://developers.line.biz/ja/docs/line-social-plugins/install-guide/using-line-share-buttons/ / https://developers.line.biz/ja/docs/line-social-plugins/resources/design-guide/
- Threads: https://www.meta.com/ja-jp/brand/resources/threads/
- Instagram: https://www.meta.com/ja-jp/brand/resources/instagram/instagram-brand/
- TikTok: https://developers.tiktok.com/docs/en/getting-started-design-guidelines
- Bluesky: https://bsky.social/about/support/branding / https://bsky.social/about/support/trademarks
- Discord: https://discord.com/branding


### 2026-12-30 — LINE Social Pluginsの同意確認とカスタム共有ボタン

- ユーザー本人から、LINE Social Plugins利用ガイドラインの同意チェックを実施したとの明示的な確認を受けた。
- LINE Developers公式ガイドは、公式デザインに加えてオリジナルデザインの「LINEで送る」ボタンを認め、カスタムアイコン方式でURLと任意テキストを共有できると説明している。デザインガイドの推奨日本語ラベルは「LINEで送る」。
- 共有UIを汎用共有アイコン＋「LINE」から、LINE Green（#06C755）をアクセントにしたテキスト型カスタムボタン「LINEで送る」へ変更。公式ロゴを独自に描き起こすことは避け、公式ガイドに沿ったラベルを採用。
- 既存のSocial Plugins URLは維持し、ページURLをurl、共有文をtextとして渡す。
- 参照: https://developers.line.biz/ja/docs/line-social-plugins/install-guide/using-line-share-buttons/ / https://developers.line.biz/ja/docs/line-social-plugins/resources/design-guide/ / https://developers.line.biz/ja/faq/


### 2026-12-30 — LINE共有アイコンのローカル化

- LINE Social Pluginsのカスタムアイコン方式は、公式ガイドライン同意後にオリジナルデザインの「LINEで送る」ボタンへ適用できる。ユーザー本人がガイドライン同意を確認済み。
- 共有ボタンにLINEのブランドシンボルを表示し、画像は `assets/icons/line.svg` としてサイト内に同梱。`raw.githack.com` の外部画像URLやGitHub raw URLへ依存せず、`index.html` と同じリビジョン内の相対パスで読み込む。
- デスクトップは28px、モバイルは40pxで表示し、公式ブランドアイコンの最小サイズ目安（PC 20px / Mobile 40px）を下回らないようにする。
- 共有先は従来どおりLINE Social Pluginsの `url` と `text` を渡す。ボタン文言は公式推奨の「LINEで送る」を維持。
- 参照: https://developers.line.biz/ja/docs/line-social-plugins/install-guide/using-line-share-buttons/ / https://developers.line.biz/ja/docs/line-social-plugins/resources/design-guide/ / https://www.line.me/ja/logo

### 2026-12-30 — LINEアイコンのraw.githack表示対策

- 共有ボタン内のLINE SVGを外部画像参照・相対パス読み込みからインラインSVGへ変更。raw.githackのプレビュー階層やCloudflare Pagesの配信ルートに依存せず、HTML内で確実に描画できる構造にする。
- LINE Social Pluginsのカスタムボタン方式、推奨ラベル「LINEで送る」、LINE Green（#06C755）、モバイル40px以上のサイズは維持。
- 回帰テストはボタン内のSVGパス・色・ラベルを照合し、別ファイルのURL解決に依存しないことを確認する。


## Meta公式ブランド素材の実装（2026-12-30）

- ユーザー提供の公式配布ZIPを確認し、Facebook Primary Logo、Threads Black Logo + Wordmark、Instagram Black Glyphを採用。
- 配布元の図版をリポジトリ内の `assets/brand/` にSVGとして格納。FacebookのIllustrator/PDF原稿はベクター形状を保持してSVGへ変換し、埋め込みICCプロファイルのみ除去。Threads/Instagramは公式SVGをそのまま使用。
- Facebookは公式ガイドラインの「ロゴの隣にFacebookという語を置かない」に合わせ、可視テキストを付けず、ボタンのアクセシブルネームで操作内容を伝える。デジタル最小幅16px、余白はロゴ幅の1/4を確保。
- Threadsは公式のアイコン＋Threadsロックアップを一体の素材として使用し、形状・比率を変更しない。
- Instagramは「他のソーシャルネットワークと同じスポットで言及しない」というガイドラインを尊重し、共有ボタン群から分離した独立セクションに配置。公式Glyphを単独で表示する。
- 共有関数 `shareToFB()`, `shareToThreads()`, `shareToInstagram()`、既存のボタン動作・URL生成は変更しない。
- 参照: https://www.meta.com/brand/resources/facebook/logo/ 、https://www.meta.com/brand/resources/threads/ 、https://www.meta.com/brand/resources/instagram/instagram-brand/

- ダークテーマでは色反転フィルターを使わず、Threads公式ホワイトロックアップとInstagram公式ホワイトGlyphを切り替えて使用。ブランド図版自体の色は変更しない。


### 2026-12-30 — SNS共有UIの再バランスと追加ブランド監査

- Meta公式素材の導入後、Facebookのロゴ単独ボタン・Threadsの横長ロックアップ・Instagram単独セクションでカード幅と視覚密度が揃わなくなったため、ブランド図版を改変せず、共有カードの高さ・アイコン寸法・ラベル位置を統一する。
- Threadsは公式素材パックに含まれる単体シンボル（黒／白）へ変更し、ブランド名はUIテキストとして分離。公式図版自体は比率・色を変更しない。
- Facebookは公式Primary Logoをアイコン単独で表示し、可視のFacebook文字を隣接させない。アクセシブルネームは維持。
- InstagramはMetaの配置条件に配慮し、他の共有先とは別セクションを維持。そのセクション内のカードだけ中央配置し、単独項目が左に寄って不均衡に見える状態を解消。
- Xは公式Helpがpublish.x.comの埋め込みボタンを案内し、独自ボタンも商標ガイドラインに準拠すれば使用可能としている。現行のIntent共有機能を維持し、公式ガイドライン準拠を再確認する。 https://help.x.com/ja/using-x/add-x-share-button / https://help.x.com/ja/using-x/x-buttons
- Blueskyの蝶は公式ガイドライン上、Blueskyプロフィールへのリンク（またはハンドル隣接）に限って許可不要。投稿Composer起動アクションには適用しないため、汎用共有アイコンを維持。 https://bsky.social/about/support/branding
- TikTokは開発者向けガイドで、ロゴ・アイコン・シンボルに事前の書面許可を要求。許可の確認がないため汎用共有アイコンを維持。 https://developers.tiktok.com/docs/en/getting-started-design-guidelines
- YouTubeのブランドアイコンはYouTubeコンテンツ／YouTube機能へのリンクが必要。現在の共有ComposerにはYouTube投稿機能がないため追加しない。YouTubeプロフィールや公式チャンネルへの導線を設ける場合は別用途として再監査。 https://developers.google.com/youtube/terms/branding-guidelines?hl=ja
- Discordは公式ブランドが明確な共有先チャンネルのアクションであるため、公式Symbolを無改変で使用する。 https://discord.com/branding
- LINEはSocial Pluginsのカスタムボタン方式を継続。公式アイコン自体を再着色・変形せず、最小サイズと独立領域を維持。 https://www.line.me/ja/logo


## 2026-12-30 — SNSブランド監査の追加調査と現行実装の照合

この節を現行状態の整理として追加する。過去の監査表には調査途中の判断が残っているため、実装の正本は `main/index.html` と `tests/icon-system-regression.cjs` とし、古い判断を現行状態として読み替えない。

### 現行コードで確認した共有ボタン

- Facebook: Meta公式配布ZIP由来のPrimary Logoを単独表示。可視の「Facebook」文字は隣接させない。
- Threads: Meta公式配布ZIP由来の単体シンボル（黒／白）を使用。UIラベルは別要素。
- Instagram: Meta公式配布ZIP由来のGlyph（黒／白）を独立セクションに配置。
- LINE: ユーザー本人がSocial Pluginsガイドラインへの同意を確認済み。公式カスタムボタン方式で「LINEで送る」を表示し、URLと本文を渡す。アイコンはHTML内のSVGとして表示。
- X: 現行HTMLにはXマークのインラインSVGがある。X公式ヘルプは独自ボタンの使用を認め、商標ポリシー・ブランドガイドラインへの準拠を求めている。ただし、現行SVGパスが公式Brand Toolkitから取得した素材と同一であることは、リポジトリ上の出典記録だけでは未検証。公式配布ファイルとの照合を残作業とする。
- Discord: 共有先チャンネル名と「Discordで分かち合う」を明記したアクションで公式Symbolを使用。ボタンの成功・失敗後の再描画も同じ素材。
- TikTok / Bluesky: 公式ロゴの共有Composer用途が明確に確認できていないため汎用共有アイコン。
- YouTube: チャンネルリンクのフッターアイコンは現在汎用再生アイコン。ユーザーからブランド利用申請を送信したとの報告があり、返答待ち。承認前に公式アイコンへ置換しない。

### 追加で調査したサービス

- Mastodon: 2026-03-02公開の公式Share Toolがあり、Webサイトに「Share on Mastodon」ボタンを設置するための公式手順・オープンソース実装を案内している。ブランドガイドはマーク単体を「Mastodonブランドがデザイン内で確立済み」の場合に限定し、ロゴの周囲に少なくとも36pxの余白を求める。共有アクションの実装候補として有力。採用する場合は第三者の単純なサーバー固定Intentではなく、公式Share Toolの手順を使う。
- Misskey: Misskey Hubの公式アセット集はロゴ・アイコンをCC BY-SAライセンスで提供すると明記。利用時は表示・改変の有無に応じたライセンス条件と継承条件を守り、公式サービスとの提携を誤認させない。今回の調査では、一般的な外部Webサイトの共有ComposerボタンにMisskeyロゴを使うための専用ガイドや公式共有ボタンは確認できていないため、アイコン採用は保留。
- LinkedIn: [in]ロゴはLinkedInメンバーがプロフィールへのリンクやSNSアイコン一覧で使える条件を明記。一方、Shareボタン用途はLinkedIn APIのclient IDを持つ第三者開発者向けの条件。単なる外部Composerリンクへ転用しない。ロゴは青・黒・白の承認済みバリエーションを使用し、他の文字・図形と結合しない。
- Telegram: 公式Sharing ButtonはカスタムUIを認め、Telegram公式ロゴをボタン内に使用可能と明記。現行UIにTelegramの共有先がないため、追加する場合の有力候補として記録する。ユーザーが求めていないSNSを既存ボタン群へ自動追加しない。
- Reddit / WhatsApp / Pinterest: これまでの調査どおり、一般的な共有Composerボタンへの公式ロゴ転用の根拠が不十分、または別用途向けの規定であるため保留。

### 現行フッターの公式リンク

- Discord: 公式Symbol SVG。フッターではアイコン単独だが、サイト内のホーム導線と共有アクションに「公式Discord参拝所」「Discord」の可視テキストがあり、ブランド文脈を補っている。
- GitHub: GitHub公式GitHub-Mark PNG。GitHubのブランドガイドはInvertocatをGitHubプロフィール／プロジェクトへリンクするソーシャルボタン用途として明示的に認めている。
- YouTube: 現状は汎用再生アイコン。申請返答待ちのため保留。

### 公式一次資料

- Mastodon Share Tool: https://share.joinmastodon.org/
- Mastodon公式Share Tool発表: https://blog.joinmastodon.org/2026/03/a-new-share-button/
- Mastodon Brand Toolkit: https://joinmastodon.org/branding
- Misskey Hub公式アセット集: https://misskey-hub.net/en/appendix/assets
- LinkedIn [in] Logoの利用条件: https://brand.linkedin.com/in-logo
- LinkedIn Logoの利用条件: https://brand.linkedin.com/linkedin-logo
- Telegram Sharing Button: https://core.telegram.org/widgets/share
- Xの独自ボタンに関する公式ヘルプ: https://help.x.com/ja/using-x/x-buttons
- Xのポストボタン公式ヘルプ: https://help.x.com/ja/using-x/add-x-share-button
- X Brand Toolkit: https://about.x.com/ja/who-we-are/brand-toolkit
- GitHub Logo Guidelines: https://brand.github.com/foundations/logo

### 次の作業

1. XのインラインSVGを公式Brand Toolkitの配布素材と照合し、出典・形状・余白を記録する。
2. Mastodon公式Share Toolを、現行の共有カード配置に追加する価値と実装要件（外部ホスト依存、プライバシー、キーボード操作、モバイル動作）を確認する。
3. YouTube申請の返答を待ち、承認範囲と指定素材・サイズが確認できた場合のみフッターを更新する。
4. 実ブラウザーQAは未実施のまま。CI・静的検査だけを画面表示確認の代わりとして扱わない。


## 2026-12-30 — SNS対応サービスの選定（利用規模・用途ベース）

今回の対象はロゴの使用可否だけではなく、tenmei-moriが対応するSNS自体の取捨選択。日本の利用規模を優先しつつ、グローバル到達性・おみくじ結果画像との相性・コミュニティ導線も評価する。

### 判断

- **追加: Reddit（共有アクションのみ）**
  - DataReportalのDigital 2026: Japanでは、Redditの日本国内広告リーチは2025年末時点で1,280万人（人口比10.4%）。前年末からの広告リーチ増加も大きく、無視できない規模になっている。
  - Reddit公式IRによると、2026年第3四半期の週間アクティブユニーク訪問者は5億1,520万人。世界規模の関心・趣味コミュニティに記事や結果ページを届ける選択肢として有効。
  - Redditは一般的な共有Composerではなく、リンク投稿画面（`https://www.reddit.com/submit?url=...&title=...`）を開く。結果本文はコピーし、画像があれば保存する。モバイルでWeb Share APIが利用できる場合は既存の共有メニューを優先する。
  - Reddit公式ブランド規定はブランド資産の利用に許可・条件を要求しているため、今回の共有ボタンは公式ロゴを模倣せず、既存の汎用共有アイコン＋「Reddit」ラベルとする。Redditとの提携・推奨を示唆しない。
  - Redditはフッターの公式プロフィールリンクには追加しない。運営者の公開プロフィールURLと継続運用が確認できていないため、結果共有先に限定する。

- **維持: LINE / YouTube / Instagram / X / TikTok / Facebook**
  - 総務省「令和7年度 情報通信メディアの利用時間と情報行動に関する調査」（2026年6月公表）の全年代利用率は、LINE 92.9%、YouTube 81.5%、Instagram 54.8%、X 44.7%、TikTok 36.7%、Facebook 27.0%。いずれも国内の主要な到達先として十分な規模がある。
  - LINEは国内の共有導線、YouTubeはチャンネルへの公式リンク、Instagramは画像中心の共有、Xは速報・短文、TikTokは画像・動画投稿への導線、Facebookは幅広い年齢層への共有先として役割が異なる。

- **維持: Threads / Discord / Bluesky**
  - 2025年のサイバーエージェント調査では、ThreadsはZ世代17.6%・上世代15.2%、DiscordはZ世代19.2%・上世代6.4%、Blueskyは同調査の主要表には含まれないものの、若年層の分散型SNSとして独自の投稿先を担う。
  - ThreadsはMeta系のテキスト共有、Discordはtenmei-moriの参拝者コミュニティへの直接投稿、BlueskyはX以外の公開投稿先として重複しきらない用途がある。利用率だけで削除しない。

- **今回は追加しない**
  - Pinterest: 日本国内の広告リーチは2025年末に約919万人。画像保存との相性はあるが、現在の動的な結果画像はBlobで生成され、Pinterest側が取得できる永続画像URLを持たない。画像を正しくPinできる仕組みを用意できるまでは追加しない。
  - Telegram / WhatsApp: 世界規模は大きいが、日本での週間利用は小さい。国内向けの共有ボタンを増やす優先度は低い。
  - Mastodon / Misskey: 分散型SNSとしては価値があるが、国内の一般利用規模と共有ボタンの到達性が主力SNSに及ばない。専用ボタンを増やさず、必要な場合は「その他のアプリ」または端末共有を利用する。
  - Snapchat / BeReal / LinkedIn / Twitch / note等: tenmei-moriの一般的なおみくじ結果共有に対する追加効果が現状では小さいか、利用者層・投稿形式が合わないため、今回は追加しない。

### 現行UIへの反映

- 結果共有グループにRedditを追加。TikTok・Blueskyと同じく、ブランドロゴの利用条件が確認できていないサービスは汎用共有アイコンを使う。
- 既存のサービスは削除しない。国内利用率、世代別の利用、既存コミュニティ、画像・文章共有の役割を総合すると、現時点で明確に不要と判断できるものはない。
- フッターの公式リンクは、確認済みのDiscord・GitHub・YouTubeを維持。新規プロフィールリンクは実際の公開プロフィールURLと運用方針が確定した場合のみ追加する。
- YouTubeのブランド利用申請はユーザーが送信済みと報告。回答が届くまでは現行の汎用再生アイコンを維持し、許可された用途・素材・サイズが確認できた後に変更する。

### 参照資料

- 総務省調査の利用率集計（令和7年度・2026年6月公表）: https://www.soumu.go.jp/
- DataReportal, Digital 2026: Japan: https://datareportal.com/reports/digital-2026-japan
- DataReportal, Global social media statistics: https://datareportal.com/social-media-users?level=1
- Reddit Q3 2026 results: https://investor.redditinc.com/news-events/news-releases/news-details/2026/Reddit-Reports-Third-Quarter-2026-Results/default.aspx
- Reddit brand: https://redditinc.com/brand
- Reddit Trademark Use Policy: https://redditinc.com/policies/trademark-use-policy
- Pinterest Save Add-On: https://help.pinterest.com/ja/business/article/save-button
- CyberAgent 2025 SNS usage survey: https://d5jbsor3m9rwa.cloudfront.net/files/user/img/news/32772/GenZ_SNS_2025.pdf
