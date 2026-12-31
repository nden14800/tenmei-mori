'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const footerStart = html.indexOf('<footer id="site-footer"');
const footerEnd = html.indexOf('</footer>', footerStart);
if (footerStart < 0 || footerEnd < 0) throw new Error('サイト共通フッターが見つかりません。');
const footer = html.slice(footerStart, footerEnd + '</footer>'.length);
const expect = (condition, message) => { if (!condition) throw new Error(message); };

expect(footer.includes('aria-label="フッターの主要ナビゲーション"'), 'フッターナビゲーションに識別名がありません。');
expect(!/<a\b(?![^>]*\bhref=)[^>]*>/s.test(footer), 'hrefのないa要素が残っています。内部操作はbuttonを使用してください。');
expect((footer.match(/<button\b/g) || []).length >= 15, '内部画面への導線がbuttonとして実装されていません。');
expect(footer.includes('社務所だより') && footer.includes('神籤草子'), '読み物への導線が不足しています。');
expect(footer.includes('プライバシー') && footer.includes('クッキー設定'), 'プライバシー・Cookie設定への導線がありません。');
expect(footer.includes('discord.gg/Ys6hpbNdcV') && footer.includes('github.com/nden14800') && footer.includes('youtube.com/@nden148-x2g'), '既存の公式リンクが維持されていません。');
expect(footer.includes('サービス状況'), 'サービス状況への導線がありません。');
expect(html.includes('grid-template-columns:repeat(4,minmax(0,1fr))'), 'デスクトップの4分類レイアウトがありません。');
expect(html.includes('@media(max-width:1100px)'), 'タブレット向けフッター配置がありません。');
expect(html.includes('@media(max-width:760px)'), 'スマートフォン向けフッター配置がありません。');
expect(html.includes('@media(max-width:380px)'), '狭幅スマートフォン向けフッター配置がありません。');
expect(html.includes('.footer-v5-group:last-child{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))'), '「その他」を下段の全幅に広げて余白を残さないでください。');
expect(html.includes('border-radius:50%'), 'SNSボタンは丸型を維持してください。');
expect(html.includes('.footer-v5-social-youtube{background:#ff0000;border-color:#ff0000;color:#fff}'), 'YouTubeの再生アイコンをブランド背景上で白く表示してください。');
const foundationStart = html.indexOf('<style id="tenmei-design-foundation">');
const foundationEnd = html.indexOf('</style>', foundationStart);
const foundation = foundationStart >= 0 && foundationEnd > foundationStart
  ? html.slice(foundationStart, foundationEnd)
  : '';
expect(foundationStart >= 0, 'Ver.5デザイン基盤ブロックがありません。');
expect(!['.footer-v5-nav', '.footer-v5-social-link', '.footer-v5-brand-mark', '.footer-v5-eyebrow', '.footer-v5-brand-name']
  .some((selector) => foundation.includes(selector)), '旧フッターCSSが新しいフッターを上書きしています。');
console.log('フッターのナビゲーション・レスポンシブ回帰テストに合格しました。');
