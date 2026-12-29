# tenmei-mori アイコンシステム刷新

更新日: 2026-12-29  
作業ブランチ: `feat/icon-system-modernization`  
状態: 基盤導入・段階移行中（main未反映）

## 決定事項

- デザイン方向: modern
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
- 動的に挿入されたアイコンもMutationObserverと `viewchange` で更新
- 御神籤棒の「天」印（`.stick-icon .bi-flower1`）は変換対象外

## 初期対応表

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

## 互換性ルール

1. workers / functions のAPI仕様、DBの `icon_type`、プロフィール許可リストは変更しない。
2. 既存の `bi-*-fill`、SNSブランド、特殊な独自アイコン、未対応名はBootstrap Iconsで表示する。
3. 過去の更新履歴・保存文書・スクリーンショットの記録は変更しない。
4. ID、関数名、文言、翻訳キー、抽選・認証・保存の挙動を変更しない。
5. Bootstrap Iconsの読み込みは、全アイコンの移行と回帰確認が完了するまで残す。

## 残作業

- [ ] 初期対応以外の全アイコン名を分類し、代替・ブランド・独自意匠・維持に分ける
- [ ] ナビゲーションの選択状態をFilledに統一する
- [ ] SNS各社の公式ブランド素材と使用規定を確認して差し替える
- [ ] プロフィール選択肢を新デザインで表示し、DB/APIの旧値を維持する
- [ ] すべての動的テンプレート、モーダル、トースト、ゲーム内アイコンを確認する
- [ ] Bootstrap Icons依存を安全に縮小できるか確認する
- [ ] 360 / 390 / 768 / 1366px、ライト / ダークで表示確認
- [ ] 関連するテストを実行し、スクリーンショット・ブラウザー動作を確認する

## 今回の確認制約

この段階ではブラウザーでの表示確認・スクリーンショット確認は未実施。SVG spriteと互換レイヤーを追加した初期段階であり、全254種の移行完了を意味しない。
