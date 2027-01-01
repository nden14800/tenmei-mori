const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/static-translations/manifest.json'), 'utf8'));
const knowledge = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/ai-guide-knowledge.json'), 'utf8'));
const archive = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/public-document-history.json'), 'utf8'));
const worker = fs.readFileSync(path.join(root, 'workers/tenmei-mori-backend.js'), 'utf8');

// 記事データはJSON分離済み（段階1）。ID92は索引JSONと本文JSONを正本として検証する。
const articlesIndex = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/articles-index.json'), 'utf8'));
const newsBodies = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/news-articles.json'), 'utf8'));
const meta92 = articlesIndex.news.find((item) => item.id === 92);
assert(meta92, '最新の社務所だより ID92 を抽出できません。');
const body92 = newsBodies.articles.find((item) => item.id === 92);
assert(body92, '社務所だより ID92 の本文を抽出できません。');
const article = JSON.stringify(meta92) + '\n' + body92.content;

const faqStart = html.indexOf('id="howto-faq-heading"');
const faqEnd = html.indexOf('id="howto-revisit-heading"', faqStart);
assert(faqStart >= 0 && faqEnd > faqStart, 'FAQセクションが見つかりません。');
const faq = html.slice(faqStart, faqEnd);
const questions = [...faq.matchAll(/<details class="howto-guide-faq-item"/g)];
const groups = [...faq.matchAll(/class="howto-guide-faq-group"/g)];

assert.equal(questions.length, 16, 'FAQは16項目である必要があります。');
assert.equal(groups.length, 5, 'FAQは5カテゴリである必要があります。');
assert.equal(knowledge.entries.length, 24, 'AI案内ナレッジは24項目である必要があります。');
assert(worker.includes('const selected = [...matched, ...others].slice(0, 30);'), 'AI案内ナレッジの選択順・上限が想定と異なります。');

assert.equal(manifest.sourceLanguage, 'ja', '翻訳元言語が日本語ではありません。');
assert.equal(manifest.languages.length, 11, '日本語以外の対応言語は11言語です。');
assert(Number.isInteger(manifest.entryCount) && manifest.entryCount > 0, '原文側の収録対象件数が正しく記録されていません。');
assert(Number.isInteger(manifest.curatedEntryCount) && manifest.curatedEntryCount > 0, 'レビュー済み翻訳辞書の収録数が正しく記録されていません。');
assert(manifest.curatedEntryCount > 0, 'レビュー済み翻訳辞書の収録数が正しく記録されていません。');
assert.equal(manifest.generation.mode, 'chatgpt-authored-only', '翻訳辞書の生成方式が想定と異なります。');

[
  '【機能改善・安定化】Ver.4.4',
  '"date":"2026/12/06"',
  '合計15項目です',
  '5カテゴリ',
  '公式ナレッジ',
  '22項目',
  'Instagram・TikTok・Bluesky',
  '日本語を含めて合計12言語',
  'レビュー済み翻訳辞書の収録数は2,273件',
  '2,273件',
  'leaflet-gesture-handling 1.2.2',
  'leaflet.locatecontrol 0.81.0',
  '第38版',
  '第37版',
  '最終的に実施しない可能性もあります',
].forEach((value) => assert(article.includes(value), 'ID92に必要な内容がありません: ' + value));

assert(!article.includes('日本語を含む11言語'), '誤った対応言語数が残っています。');
assert(article.includes('関連する項目だけを完全に抽出する仕組みではありません'), 'AIナレッジの選択仕様の説明がありません。');
assert(article.includes('レビュー済み翻訳辞書の収録数は2,273件'), '翻訳辞書の収録数が記載されていません。');
assert(article.includes('10種類から表示形式を選びます'), '神籤草子の本文連動ビジュアルの説明がありません。');
assert(article.includes('画面内で見えている見出し（最大8件）') && article.includes('操作ラベルと位置区分（最大12件）'), 'AI案内のページコンテキスト送信説明がありません。');
assert(article.includes('第36版') && article.includes('第37版') && article.includes('第38版') && article.includes('第28版'), '公開文書の改定履歴が不足しています。');
assert(article.includes('第三者ライセンス一覧') && article.includes('アカウント設定画面'), '関連する画面改善の説明がありません。');

assert(html.includes('<strong>Ver. 5.0</strong>'), 'ホームの現行バージョン表記がVer.5.0に更新されていません。');
assert(html.includes("openVerDetail('v50')") && html.includes('v50: {'), '更新の軌跡にVer.5.0がありません。');
assert(html.includes("openVerDetail('v44')"), '更新の軌跡にVer.4.4がありません。');
assert(html.includes("v44: {") && html.includes("記事体験とFAQを改善") && html.includes("HTML/CSS図解"), 'Ver.4.4の詳細データがありません。');
assert(articlesIndex.news.some((item) => item.id === 91), '前号ID91が保持されていません。');
assert.strictEqual(articlesIndex.news[0].id, 94, '最新記事ID94（予約公開）が先頭にありません。');
assert(articlesIndex.news[1].id === 93 && articlesIndex.news[1].title.includes('Ver.5.0'), 'ID93がVer.5.0の記事ではありません。');
assert.equal(archive.documents.privacy.current.edition, 41, 'プライバシーポリシーの現行版が第41版ではありません。');
assert(archive.documents.privacy.versions.some((v) => v.edition === 37), '第37版の公開文書アーカイブがありません。');

assert(html.includes('function shareToInstagram()') && html.includes('function shareToTikTok()'), 'Instagram・TikTok共有がありません。');
assert(html.includes('function shareToBluesky()') && html.includes('function shareToOtherApps()'), 'Bluesky・その他アプリ共有がありません。');
assert(html.includes('leaflet-gesture-handling@1.2.2') && html.includes('leaflet.locatecontrol@0.81.0'), '地図ライブラリのバージョン固定がありません。');

console.log('Ver.5.0・社務所だよりID93およびID92の事実確認回帰テストに合格しました。');
