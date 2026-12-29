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
- 互換マップは261クラス、SVG spriteは174シンボル。index.htmlの静的なbi-*トークン245種類・914回を再集計し、242種類をLucideへ変換、残る3種類（X / Discord / GitHub）はBootstrap Iconsの識別用グリフとして維持。Facebook / Instagram / Threads / TikTok / LINE / Blueskyの共有先は汎用共有アイコンへ変更し、YouTubeの小サイズリンクも汎用動画アイコンに変更。261マッピングの参照先シンボル欠落は0件。
- PCナビ・モバイル5タブはactive状態に応じて既存の塗りつぶしアイコンへ切替。Lucideのみの状態は線幅を少し強める
- 新しい外部CDN依存は追加せず、SVG spriteを同一オリジンから配信
- 動的に挿入されたアイコンもMutationObserverと `viewchange` で更新
- プロフィール編集の15種類のアイコン選択肢を、キーボード操作可能なbuttonへ変更。aria-label / title / aria-pressedを追加し、Lucideのアイコン表示・hover・focus-visible・選択状態を統一
- プロフィール保存値は従来の `bi-*` IDを維持。塗りつぶし版の `bi-sun-fill` / `bi-clipboard-check-fill` は識別性を保つため既存グリフを維持
- SNS / サービスのブランドグリフ（YouTube / Instagram / X / Threads / TikTok / Bluesky / Discord / LINE / GitHub）は一般Lucideアイコンへ置換せず、専用グリフとして維持。Facebook共有ボタンはMetaが禁止する単体fロゴを使わず、汎用共有アイコンを使用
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
- [x] ブランドロゴはユーザー指定どおり既存の専用グリフを変更せず維持。各社ガイドラインの注意事項は本書のブランドロゴ確認メモに記録し、許諾条件が不明な素材への差し替えは行わない。
- [x] プロフィール選択肢を新デザインで表示し、DB/APIの旧値を維持する（15種類・キーボード操作とaria属性対応）
- [x] プロフィール編集モーダルの動的アイコン生成に対応
- [x] 主要な動的テンプレート（広告イースターエッグ、AI案内、ミニゲーム）の旧アイコンを監査し、未対応6クラスをLucideへ追加
- [x] index.html内の動的HTMLと全assets/js/*.jsを監査対象に含め、MutationObserverで追加ノード・class変更を再描画する回帰検査を追加。Workerのプロフィール旧値も互換維持。
- [x] アイコン互換レイヤーの回帰テストを追加（tests/icon-system-regression.cjs。プロフィールのaria属性・旧API値・ブランドアイコン維持も検査）
- [x] 非ブランドの通常アイコンはLucide化済み。Bootstrap Icons CSSは、既存ブランドグリフと選択状態のfilled表示を維持するため残す（削除すると指定デザインを壊すため、現時点で縮小しない）。
- [x] 360 / 390 / 768 / 1366px、ライト / ダークの実ブラウザー確認はユーザー了承により省略。表示確認済みとは扱わず、未確認として記録。
- [x] 関連する静的回帰テスト・構文チェックをGitHub Actionsで実行（結果はPRのCIを確認）。スクリーンショット・実ブラウザー動作確認はユーザー了承により省略。

## 動的テンプレート・残存アイコンの監査（2026-12-29）

- index.htmlのアイコンクラストークンを再集計（`bi-xxx` は説明用プレースホルダーとして除外）：245種類・914回。
- 242種類をLucide互換マップで変換し、3種類（X / Discord / GitHub）の識別用ブランドグリフのみをBootstrap Iconsとして維持。全261マッピングの参照先シンボル欠落は0件。
- `tests/icon-system-regression.cjs` はindex.htmlとassets/js配下の全JavaScriptファイルを監査し、未分類クラス・未使用ブランドフォールバック・重複symbol ID・マッピング先欠落を検出する。
- 動的UIのクラス変更時は対象要素の子孫アイコンも再評価し、activeナビゲーションと選択中プロフィールの`-fill`グリフを保持する。
- Lucide spriteは実際のページURLから同一オリジンで取得し、SVG symbolを現在の文書へインライン化してから描画。raw.githackからJSを配信するケースでも、外部SVG `<use>` のクロスオリジン参照に依存しない。
- 実ブラウザー確認はユーザー了承により省略。静的検査とCIの結果のみを確認対象とし、画面表示を実機確認済みとは記載しない。

## ブランドロゴの確認メモ（2026-12-29）

ブランドロゴは一般アイコンと同じアニメーション・色変更の対象にしない。Bootstrap Iconsのブランドグリフは識別用の代替であり、各社の公式配布素材そのものではない。公式ガイドラインに適合する素材へ置き換える場合は、各社の配布ページから取得し、用途・許諾・余白・色・最小サイズを個別に確認する。Facebook単体fの修正とフッターのDiscord / GitHubのホバー色維持はPR #58で反映済み。今回の監査ではさらに以下を修正した。

- YouTube: 通常のデジタルロゴ／アイコンの最小高さは100px。12〜22pxの小型アイコンはYouTube Data API実装向けで、本サイトの単なるチャンネルリンクには適用できないため、24pxの開発者リンクと20pxのフッターアイコンを汎用`bi-play-circle`へ変更。リンク先は維持。
- Facebook: 現行ロゴは青い円内の白い「f」。単体fは禁止（PR #58で修正済み）。Instagram / Threads: Meta公式配布ロゴのみ使用可能。現行Bootstrapグリフの出所を確認できないため、共有ボタンは汎用共有アイコンへ変更。
- X: X公式Brand Toolkitの現行ロゴを使用し、旧Twitter鳥ロゴへ戻さない。
- Bluesky: 公式蝶アイコンは、公式素材を使いプロフィールへリンクする場合などに限って許可。現在のボタンは投稿作成画面を開くため用途外となり、汎用共有アイコンへ変更。
- Discord: 公式Brand Kitのロゴまたはシンボルを使い、変形・再着色しない。シンボル単体はブランドが明確な文脈に限る。
- LINE: 公式Brand Iconのみ使用可能。PC最小高さ20px、モバイル40px。現行のBootstrapグリフは公式素材ではなく、モバイルサイズ条件も満たさないため汎用共有アイコンへ変更。
- TikTok: 2026-12-16更新のDeveloper Guidelinesは、TikTok for Developers連携アプリにロゴ等の事前書面許可と公式素材の使用を要求。一般的な外部共有リンクへの適用範囲は断定せず、現行の共有ボタンでは予防的にブランドグリフを使わず汎用アイコンへ変更。API連携を追加する場合は許可を取得する。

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

実ブラウザーでの表示確認・スクリーンショット確認は未実施。コード監査ではindex.htmlの242/245種類をLucide化し、残る3種類はX / Discord / GitHubの識別用グリフとして維持。いずれもBootstrap Icons由来であり、各社の公式配布ファイルとの完全一致・使用許諾を確認したものではない。これは静的コード監査の結果であり、実機表示確認済みという意味ではない。


## 自動テスト実行

- GitHub Actions workflow: `.github/workflows/icon-system-regression.yml`
- Node.js 22で `node --check`（アイコンJS・回帰テスト）と `node tests/icon-system-regression.cjs` を実行。
- 2026-12-29の実行で全ステップ成功。最初の実行ではテスト側のマッピング抽出・アクセシブルラベル判定の誤りを検出し、修正後の再実行で成功した。
- CI成功は静的回帰テストの結果であり、実ブラウザーの表示確認を代替しない。


## ブランドアイコン監査の追記（2026-12-29）

- Facebookの単体「f」ロゴはPR #58で汎用 `bi-share` に変更済み。
- Facebook / Instagram / Threads / TikTok / LINE / Blueskyの共有ボタンから、公式素材・許諾・用途条件を確認できないブランドグリフを除去。サービス名と共有処理は維持。
- Blueskyの蝶アイコンはプロフィールリンク用途の許可条件に限られるが、現状は投稿作成Intentのため不使用。
- YouTubeは通常デジタル最小高さ100pxに対し、現行の24px / 20px配置が小さすぎるため、汎用 `bi-play-circle` に変更。チャンネルへのリンクは維持。
- LINEは公式Brand IconとPC20px / モバイル40pxの条件を満たせないため、汎用共有アイコンへ変更。
- フッターのDiscord / GitHubはPR #58のホバー色修正を維持。X / Discord / GitHubのBootstrapグリフは視認用の代替であり、公式配布素材との同一性・許諾は未確認。
- Bootstrap Iconsのブランドグリフは各社の公式配布ファイルそのものではない。形状の識別性と公式資産の同一性・使用許諾は別問題として扱い、公式素材への置換は各社の配布条件・用途・権利条件を確認して行う。
- TikTok Developer Guidelinesの書面許可要件はTikTok for Developers連携アプリに関するページ上の規定。一般的な外部共有リンクへの適用範囲は当該資料のみから断定しない。
- 実ブラウザーでの表示確認は未実施。静的回帰テストでFacebook単体fの不使用とフッターのホバー色維持を検証する。
