// 記事JSON3ファイル（assets/data/）の構造と本体ローダーの接続を検証する。
// 件数は固定せず、索引と本文のID集合・型・必須項目の整合だけを見る（記事追加で壊れないこと）。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const index = readJson('assets/data/articles-index.json');
const newsBodies = readJson('assets/data/news-articles.json');
const columnBodies = readJson('assets/data/column-articles.json');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const headers = fs.readFileSync(path.join(root, '_headers'), 'utf8');

assert.strictEqual(index.schemaVersion, 1, 'articles-index.json の schemaVersion が1ではありません。');
assert.strictEqual(newsBodies.schemaVersion, 1, 'news-articles.json の schemaVersion が1ではありません。');
assert.strictEqual(columnBodies.schemaVersion, 1, 'column-articles.json の schemaVersion が1ではありません。');

function validateKind(metas, bodies, label, metaFields) {
  assert(Array.isArray(metas) && metas.length > 0, `${label}の索引が空です。`);
  assert(Array.isArray(bodies.articles) && bodies.articles.length > 0, `${label}の本文が空です。`);
  const metaIds = new Set();
  for (const meta of metas) {
    assert(Number.isInteger(meta.id), `${label}の索引に整数でないidがあります: ${meta.id}`);
    assert(!metaIds.has(meta.id), `${label}の索引に重複idがあります: ${meta.id}`);
    metaIds.add(meta.id);
    for (const field of metaFields) {
      assert.strictEqual(typeof meta[field], 'string', `${label} id=${meta.id} の ${field} が文字列ではありません。`);
    }
    assert(meta.title.length > 0 && meta.date.length > 0, `${label} id=${meta.id} のtitle/dateが空です。`);
    assert(Number.isInteger(meta.chars) && meta.chars >= 0, `${label} id=${meta.id} のcharsが不正です。`);
    assert(Number.isInteger(meta.imageSeconds) && meta.imageSeconds >= 0, `${label} id=${meta.id} のimageSecondsが不正です。`);
  }
  const bodyIds = new Set();
  for (const body of bodies.articles) {
    assert(Number.isInteger(body.id), `${label}の本文に整数でないidがあります: ${body.id}`);
    assert(!bodyIds.has(body.id), `${label}の本文に重複idがあります: ${body.id}`);
    bodyIds.add(body.id);
    assert.strictEqual(typeof body.content, 'string', `${label} id=${body.id} のcontentが文字列ではありません。`);
    assert(body.content.length > 0, `${label} id=${body.id} のcontentが空です。`);
  }
  assert.deepStrictEqual([...bodyIds].sort((a, b) => a - b), [...metaIds].sort((a, b) => a - b), `${label}の索引と本文のid集合が一致しません。`);
}

validateKind(index.news, newsBodies, 'ニュース', ['title', 'date', 'time', 'tag', 'tagColor', 'borderColor', 'desc']);
validateKind(index.columns, columnBodies, 'コラム', ['title', 'date', 'category', 'icon', 'colorClass', 'desc']);

// 本体に記事配列の複製を残さず、JSONローダー経由で読むこと。
assert(!html.includes('const newsData = ['), '本体にnewsData配列が残っています（複製データ）。');
assert(!html.includes('const columnData = ['), '本体にcolumnData配列が残っています（複製データ）。');
for (const text of [
  'function ensureArticlesIndex()',
  'function ensureArticleBodies(type)',
  "fetch('assets/data/articles-index.json')",
  "'assets/data/news-articles.json'",
  "'assets/data/column-articles.json'",
]) {
  assert(html.includes(text), `記事JSONローダーの接続が失われています: ${text}`);
}

// 古いJSONがキャッシュに残らない設定。
for (const file of ['articles-index.json', 'news-articles.json', 'column-articles.json']) {
  assert(headers.includes(`/assets/data/${file}`), `_headersに ${file} の規則がありません。`);
}
assert(headers.includes('must-revalidate'), '_headersにmust-revalidateがありません。');

console.log('記事JSON3ファイルと本体ローダーの回帰テストに合格しました。');
console.log(JSON.stringify({
  news: index.news.length,
  columns: index.columns.length,
  total: index.news.length + index.columns.length,
  schemaVersion: 1,
}, null, 2));
