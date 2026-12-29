# tenmei-mori アイコンシステム刷新

更新日: 2026-12-29  
作業ブランチ: `feat/icon-system-modernization`  
状態: アイコン互換レイヤー完成候補。index.htmlと全assets/js/*.jsを監査し、Lucide変換・ブランド維持・同一ページ内SVG描画を回帰テストで固定。実ブラウザー確認はユーザー了承により省略（未確認として記録）。

## 決定事項

- デザイン方向: modern
- 2026-12-29の動的テンプレート監査で見つかった6クラス（`bi-eye-slash-fill` / `bi-clipboard` / `bi-fullscreen` / `bi-fullscreen-exit` / `bi-suit-spade` / `bi-lamp`）をLucideへ追加対応（`eye-off` / `clipboard` / `maximize` / `minimize` / `spade` / `lamp`）
- Bootstrap CSS / レイアウト: 維持
- 対象範囲: サイト全体
- 基本アイコン: Lucide SVG
- 基本スタイル: 24px viewBox、2px stroke、round cap / join
- 選択状態: Filledを目標とする。既存のBootstrap fill glyphは互換性を保って段階的に整理する
- モーション: 150ms程度の控えめな反応、reduced-motion対応
- SNSブランド: 公式ロゴ・公式配布素材を優先。一般アイコンへ混ぜない

## 今回の基盤

- Lucide 1.96.0のSVGシンボルを `assets/icons/lucide-sprite.svg` に同梱
- ライセンスを `assets/icons/LUCIDE-LICENSE.txt` に保存
- `assets/js/tenmei-icon-system.js` がBootstrap Iconsの旧クラスからLucideへの対応を行う
- `assets/css/tenmei-icon-system.css` が線幅・サイズ継承・控えめな操作反応を定義
- Bootstrap Icons CSSは削除しない。既存ブランドマークと、選択状態でfilled表示を維持するアイコンに限定して利用する
- 互換マップは261クラス、SVG spriteは174シンボル。index.htmlの静的なbi-*トークン253種類・913回を再集計し、243種類をLucideへ変換。旧ブランドグリフはサイトHTMLから除去し、Discord/GitHubの公式リンクは各社公式素材、SNS投稿アクションはLucide汎用共有アイコンへ移行。261マッピングの参照先シンボル欠落は0件。
- PCナビ・モバイル5タブはactive状態に応じて既存の塗りつぶしアイコンへ切替。Lucideのみの状態は線幅を少し強める
- 新しい外部CDN依存は追加せず、SVG spriteを同一オリジンから配信
- 動的に挿入されたアイコンもMutationObserverと `viewchange` で更新
- プロフィール編集の15種類のアイコン選択肢を、キーボード操作可能なbuttonへ変更。aria-label / title / aria-pressedを追加し、Lucideのアイコン表示・hover・focus-visible・選択状態を統一
- プロフィール保存値は従来の `bi-*` IDを維持。塗りつぶし版の `bi-sun-fill` / `bi-clipboard-check-fill` は識別性を保つため既存グリフを維持
- ブランドアイコンは各社の公式素材を使えるリンク用途に限定。Discordリンクは公式Discord Symbol SVG、GitHubリンクはGitHub公式GitHub-Mark PNGを直接参照し、色変更・再描画をしない。X / LINE / Threads / Instagram / TikTok / Bluesky / Facebookの投稿作成アクションは、プロフィールへのリンクではないためブランドロゴを置かず、Lucideの汎用共有アイコンを使用。YouTubeの小サイズリンクは公式ガイドラインの通常最小サイズを満たさないため、汎用再生アイコンを使用。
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
2. 既存の `bi-*-fill`、SNSブランド、特殊な独自アイコン、未対応名はBootstrap Iconsで表示する。
3. 過去の更新履歴・保存文書・スクリーンショットの記録は変更しない。
4. ID、関数名、文言、翻訳キー、抽選・認証・保存の挙動を変更しない。
5. Bootstrap Iconsの読み込みは、全アイコンの移行と回帰確認が完了するまで残す。

## 残作業

- [x] 現行index.htmlと全assets/js/*.jsのアイコン名を分類。通常アイコンはLucideへ変換し、10種類のブランドグリフのみBootstrap Iconsで維持。
- [x] ナビゲーションの選択状態をFilledに統一する（既存の塗りつぶしグリフがある項目。その他はLucideの線幅で強調）
- [x] ブランドロゴを公式素材・用途条件に沿って整理。Discord/GitHubの公式リンクには公式配布アセットを使用し、SNS投稿アクションは汎用共有アイコンへ変更。
- [x] プロフィール選択肢を新デザインで表示し、DB/APIの旧値を維持する（15種類・キーボード操作とaria属性対応）
- [x] プロフィール編集モーダルの動的アイコン生成に対応
- [x] 主要な動的テンプレート（広告イースターエッグ、AI案内、ミニゲーム）の旧アイコンを監査し、未対応6クラスをLucideへ追加
- [x] index.html内の動的HTMLと全assets/js/*.jsを監査対象に含め、MutationObserverで追加ノード・class変更を再描画する回帰検査を追加。Workerのプロフィール旧値も互換維持。
- [x] アイコン互換レイヤーの回帰テストを追加（tests/icon-system-regression.cjs。プロフィールのaria属性・旧API値・ブランドアイコン維持も検査）
- [x] 非ブランドの通常アイコンはLucide化済み。Bootstrap Icons CSSは既存のプロフィール選択状態・未移行の互換用途のため維持。ブランドグリフ依存は解消。
- [x] 360 / 390 / 768 / 1366px、ライト / ダークの実ブラウザー確認はユーザー了承により省略。表示確認済みとは扱わず、未確認として記録。
- [x] 関連する静的回帰テスト・構文チェックをGitHub Actionsで実行（結果はPRのCIを確認）。スクリーンショット・実ブラウザー動作確認はユーザー了承により省略。

## 動的テンプレート・残存アイコンの監査（2026-12-29）

- index.htmlのアイコンクラストークンを再集計（`bi-xxx` は説明用プレースホルダーとして除外）：253種類・913回。
- 旧ブランドグリフはサイトHTMLから除去。Discord/GitHubは公式配布素材、SNS投稿アクションはLucide汎用共有アイコンへ移行。全261マッピングの参照先シンボル欠落は0件。
- `tests/icon-system-regression.cjs` はindex.htmlとassets/js配下の全JavaScriptファイルを監査し、未分類クラス・未使用ブランドフォールバック・重複symbol ID・マッピング先欠落を検出する。
- 動的UIのクラス変更時は対象要素の子孫アイコンも再評価し、activeナビゲーションと選択中プロフィールの`-fill`グリフを保持する。
- Lucide spriteは実際のページURLから同一オリジンで取得し、SVG symbolを現在の文書へインライン化してから描画。raw.githackからJSを配信するケースでも、外部SVG `<use>` のクロスオリジン参照に依存しない。
- 実ブラウザー確認はユーザー了承により省略。静的検査とCIの結果のみを確認対象とし、画面表示を実機確認済みとは記載しない。

## ブランドロゴの確認メモ（2026-12-29）

ブランドロゴは一般アイコンと同じアニメーション・色変更の対象にしない。Bootstrap Iconsのブランドグリフは識別用の代替グリフであり、各社の公式配布素材そのものではない。公式ガイドラインに適合する正式素材へ置き換える場合は、各社の公式配布ページから取得し、用途・許諾・余白・色・最小サイズを個別に確認する。今回、明確な不適合が確認できたFacebookの単体fロゴを共有ボタンから除去し、フッターのDiscord / GitHub / YouTubeアイコンはホバー時にも白色を維持する。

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

実ブラウザーでの表示確認・スクリーンショット確認はユーザー了承により省略。コード監査ではindex.htmlの243/253種類をLucide化し、残る10種類はブランドロゴのみ。これは静的コード監査の結果であり、実機表示確認済みという意味ではない。


## 自動テスト実行

- GitHub Actions workflow: `.github/workflows/icon-system-regression.yml`
- Node.js 22で `node --check`（アイコンJS・回帰テスト）と `node tests/icon-system-regression.cjs` を実行。
- 2026-12-29の実行で全ステップ成功。最初の実行ではテスト側のマッピング抽出・アクセシブルラベル判定の誤りを検出し、修正後の再実行で成功した。
- CI成功は静的回帰テストの結果であり、実ブラウザーの表示確認を代替しない。


## ブランドアイコン監査の追記（2026-12-29）

- Facebookの現行Metaガイドラインは単体の「f」ロゴ使用を禁止。共有ボタンの `bi-facebook` を汎用 `bi-share` に変更し、Facebookの文字ラベルは維持。
- フッターのDiscord / GitHub / YouTubeブランドグリフは、共通ホバー色で白からサイトアクセント色へ変わっていたため、ホバー中も白色を維持するよう修正。
- Bootstrap Iconsのブランドグリフは各社の公式配布ファイルそのものではない。形状の識別性と公式資産の同一性・使用許諾は別問題として扱い、公式素材への置換は各社の配布条件・用途・権利条件を確認して行う。
- TikTok Developer Guidelinesの書面許可要件はTikTok for Developers連携アプリに関するページ上の規定。一般的な外部共有リンクへの適用範囲は当該資料のみから断定しない。
- 実ブラウザーでの表示確認は未実施。静的回帰テストでFacebook単体fの不使用とフッターのホバー色維持を検証する。


## 公式ブランド素材への移行（2026-12-29）

- Discord: Discord公式Brand AssetsページのSymbol SVGを、Discordの公式リンク・Discordへの共有アクションに使用。ボタン内にDiscordの名称が明記され、ブランドが明確な文脈でのみ使用。素材は再着色・変形せず、白い中立背景上に配置。
- GitHub: GitHub公式GitHub-Mark PNGを、GitHubプロフィールおよびリポジトリへのリンクに使用。黒い公式マークの視認性を保つため白い中立背景上に配置し、画像自体は加工しない。
- X / LINE / Threads / Instagram / TikTok / Bluesky / Facebook: 現在の画面は各プロフィールへのリンクではなく、投稿画面を開く・共有を開始するアクション。プロフィールリンク向けのブランドマークを流用せず、Lucideの汎用共有アイコンを使用。
- YouTube: 小サイズのリンクアイコンはYouTube公式ガイドラインの標準デジタル最小サイズ条件を満たさないため、汎用再生アイコンを使用。
- DB/APIの icon_type、プロフィール選択値、既存のリンク先・共有処理は変更しない。
- 公式素材URL:
  - Discord: https://cdn.prod.website-files.com/6257adef93867e50d84d30e2/66e3d7f4ef6498ac018f2c55_Symbol.svg
  - GitHub: https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png
- 公式ガイドライン: https://discord.com/branding / https://brand.github.com/ / https://www.youtube.com/howyoutubeworks/resources/brand-resources/ / https://www.meta.com/brand/resources/threads/ / https://developers.tiktok.com/docs/en/getting-started-design-guidelines / https://www.bsky.social/about/support/branding


## 公式ブランド素材への移行（2026-12-29）

- Discord: Discord公式Brand AssetsページのSymbol SVGを、Discordの公式リンク・Discordへの共有アクションに使用。ボタン内にDiscordの名称が明記され、ブランドが明確な文脈でのみ使用。素材は再着色・変形せず、白い中立背景上に配置。
- GitHub: GitHub公式GitHub-Mark PNGを、GitHubプロフィールおよびリポジトリへのリンクに使用。黒い公式マークの視認性を保つため白い中立背景上に配置し、画像自体は加工しない。
- X / LINE / Threads / Instagram / TikTok / Bluesky / Facebook: 現在の画面は各プロフィールへのリンクではなく、投稿画面を開く・共有を開始するアクション。プロフィールリンク向けのブランドマークを流用せず、Lucideの汎用共有アイコンを使用。
- YouTube: 小サイズのリンクアイコンはYouTube公式ガイドラインの標準デジタル最小サイズ条件を満たさないため、汎用再生アイコンを使用。
- DB/APIの icon_type、プロフィール選択値、既存のリンク先・共有処理は変更しない。
- 公式素材URL:
  - Discord: https://cdn.prod.website-files.com/6257adef93867e50d84d30e2/66e3d7f4ef6498ac018f2c55_Symbol.svg
  - GitHub: https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png
- 公式ガイドライン: https://discord.com/branding / https://brand.github.com/ / https://www.youtube.com/howyoutubeworks/resources/brand-resources/ / https://www.meta.com/brand/resources/threads/ / https://developers.tiktok.com/docs/en/getting-started-design-guidelines / https://www.bsky.social/about/support/branding
