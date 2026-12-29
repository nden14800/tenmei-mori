# tenmei-mori アイコンシステム刷新

更新日: 2026-12-29  
作業ブランチ: `feat/icon-system-modernization`  
状態: Lucide互換レイヤー運用中。メインHTMLと主要な動的JSテンプレートを静的回帰テストで監査。実機表示確認は別途必要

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
- Bootstrap Icons CSSは削除しない。未対応アイコン、塗りつぶしアイコン、ブランドマーク、独自意匠のフォールバックとして維持
- 互換マップは208クラス、SVG spriteは168シンボル。index.htmlの静的なbi-*トークン254種類中200種類に対応し、899回のトークン出現のうち705回が対応対象（静的コード上の集計で、表示アイコン数ではない）
- PCナビ・モバイル5タブはactive状態に応じて既存の塗りつぶしアイコンへ切替。Lucideのみの状態は線幅を少し強める
- 新しい外部CDN依存は追加せず、SVG spriteを同一オリジンから配信
- 動的に挿入されたアイコンもMutationObserverと `viewchange` で更新
- プロフィール編集の15種類のアイコン選択肢を、キーボード操作可能なbuttonへ変更。aria-label / title / aria-pressedを追加し、Lucideのアイコン表示・hover・focus-visible・選択状態を統一
- プロフィール保存値は従来の `bi-*` IDを維持。塗りつぶし版の `bi-sun-fill` / `bi-clipboard-check-fill` は識別性を保つため既存グリフを維持
- SNS / サービスのブランドマーク（YouTube / Instagram / Facebook / X / Threads / TikTok / Bluesky / Discord / LINE / GitHub）は一般Lucideアイコンへ置換せず、専用ブランドグリフとして維持
- 御神籤棒の「天」印（`.stick-icon .bi-flower1`）は変換対象外

## 代表的な対応表（全208クラスの対応はJSマップを正本とする）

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
- 選択中は既存のBootstrap Icons塗りつぶしグリフがある項目を優先して使用
- 塗りつぶし版がない項目はLucideのまま線幅を2.35pxへ調整
- PCサイドバーとモバイル5タブの両方に適用し、既存のactiveクラス・aria-currentの制御を監視

## 互換性ルール

1. workers / functions のAPI仕様、DBの `icon_type`、プロフィール許可リストは変更しない。
2. 既存の `bi-*-fill`、SNSブランド、特殊な独自アイコン、未対応名はBootstrap Iconsで表示する。
3. 過去の更新履歴・保存文書・スクリーンショットの記録は変更しない。
4. ID、関数名、文言、翻訳キー、抽選・認証・保存の挙動を変更しない。
5. Bootstrap Iconsの読み込みは、全アイコンの移行と回帰確認が完了するまで残す。

## 残作業

- [ ] 初期対応以外の全アイコン名を分類し、代替・ブランド・独自意匠・維持に分ける
- [x] ナビゲーションの選択状態をFilledに統一する（既存の塗りつぶしグリフがある項目。その他はLucideの線幅で強調）
- [ ] SNS各社の公式ブランド素材と使用規定を個別確認する（現状は専用ブランドグリフを維持。一般Lucide化はしない）
- [x] プロフィール選択肢を新デザインで表示し、DB/APIの旧値を維持する（15種類・キーボード操作とaria属性対応）
- [x] プロフィール編集モーダルの動的アイコン生成に対応
- [x] 主要な動的テンプレート（広告イースターエッグ、AI案内、ミニゲーム）の旧アイコンを監査し、未対応6クラスをLucideへ追加
- [ ] その他の動的HTML生成元（モーダル、トースト等）を引き続き監査する
- [x] アイコン互換レイヤーの回帰テストを追加（tests/icon-system-regression.cjs。プロフィールのaria属性・旧API値・ブランドアイコン維持も検査）
- [ ] Bootstrap Icons依存を安全に縮小できるか確認する
- [ ] 360 / 390 / 768 / 1366px、ライト / ダークで表示確認
- [ ] 関連するテストを実行し、スクリーンショット・ブラウザー動作を確認する

## 動的テンプレート・残存アイコンの監査（2026-12-29）

- `index.html` 内の `innerHTML` / `insertAdjacentHTML` で生成されるテンプレートも、追加ノードを監視するMutationObserverと `viewchange` 更新の対象になることを確認。
- 既存SVGのclass変更も監視対象。Lucide対象クラスへ切り替わればSVGを更新し、非対応クラスへ切り替われば元のBootstrap Icons表示へ戻す。
- index.html全体のアイコンクラストークンを再集計（`bi-xxx` はコメント内の説明用プレースホルダーとして除外）。253種類・913回の参照を分類。
- 198種類・716回はLucide互換マップで変換。55種類・197回はブランドロゴ、塗りつぶし専用、または現時点で専用シンボルのない意匠として明示的にBootstrap Iconsへフォールバック。
- 回帰テストは、`index.html`と主要な動的JSテンプレート内のアイコンクラスがマッピングか明示的フォールバックのどちらにも存在しない場合に失敗するよう拡張。フォールバック一覧の未使用項目も検出する。
- 回帰テストにMutationObserverのchildList / class属性監視、viewchange更新の存在確認を追加。
- Node上での実行とブラウザーでの実動作は引き続き未実施。静的検査のみ完了。

## ブランドロゴの確認メモ（2026-12-29）

ブランドロゴは一般アイコンと同じアニメーション・色変更の対象にしない。現行のBootstrap Iconsブランドグリフは専用表示として残し、正式配布素材への移行は次の条件を満たす場合に限る。

- YouTube: Google for DevelopersのYouTube Branding Guidelinesに掲載された用途・リンク条件と、小サイズ用アイコンの適用範囲を確認する。
- Facebook / Instagram / Threads: Meta Brand Resource Centerの最新ロゴパックのみを使用する。現在のFacebookロゴは青い円内の白い「f」。Threadsは専用アイコンとクリアスペースを維持する。
- X: X公式Brand Toolkitの現行ロゴを使用し、旧Twitter鳥ロゴへ戻さない。
- Bluesky: プロフィールへのリンク用途なら公式蝶アイコンの単色版を使用可能。再着色・変形・影・アニメーションは禁止。
- Discord: 公式Brand Kitのロゴまたはシンボルを使い、変形・再着色しない。シンボル単体はブランドが明確な文脈に限る。
- LINE: 公式Brand Iconをそのまま使う。変形・色変更・装飾・アニメーションは禁止。PC最小高さ20px、モバイル40px。
- TikTok: 2026-12-16更新の公式Developer Guidelinesでは、ロゴ・アイコン・シンボルの使用に事前の書面許可が必要と明記。許可が確認できるまでは現行グリフを含め追加素材へ差し替えない。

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

この段階ではブラウザーでの表示確認・スクリーンショット確認は未実施。SVG spriteと互換レイヤーを追加した初期段階であり、全254種の移行完了を意味しない。


## 自動テスト実行

- GitHub Actions workflow: `.github/workflows/icon-system-regression.yml`
- Node.js 22で `node --check`（アイコンJS・回帰テスト）と `node tests/icon-system-regression.cjs` を実行。
- 2026-12-29の実行で全ステップ成功。最初の実行ではテスト側のマッピング抽出・アクセシブルラベル判定の誤りを検出し、修正後の再実行で成功した。
- CI成功は静的回帰テストの結果であり、実ブラウザーの表示確認を代替しない。
