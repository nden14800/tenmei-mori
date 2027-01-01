// 記事の予約公開（publishAtゲート）の回帰テスト。
// 公開時刻の前後で、配信JSON・AI案内知識・検索索引・本体ローダーが
// 同じ境界で切り替わることを固定した時刻で検査する（実行日に依存しない）。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '..');
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const clone = (value) => JSON.parse(JSON.stringify(value));

const index = readJson('assets/data/articles-index.json');
const newsBodies = readJson('assets/data/news-articles.json');
const columnBodies = readJson('assets/data/column-articles.json');
const knowledge = readJson('assets/data/ai-guide-knowledge.json');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const buildScript = fs.readFileSync(path.join(root, 'scripts/build-guide-search-index.cjs'), 'utf8');

// 本体ローダーは未来記事を一覧・件数・詳細から外し、境界で読み直す。
for (const text of [
  'function visibleArticles(items, now)',
  'function scheduleArticleReveal(nextPublishAt)',
  "response.headers.get('x-tenmei-next-publish-at')",
  'newsData = visibleArticles(data.news, now);',
  'columnData = visibleArticles(data.columns, now);',
]) {
  assert(html.includes(text), `本体ローダーの予約公開ゲートが失われています: ${text}`);
}
// 検索索引のビルドは未来記事を除外する。
for (const text of ['function publishedOnly(metas, now)', 'excludedScheduled']) {
  assert(buildScript.includes(text), `検索索引ビルドの予約公開除外が失われています: ${text}`);
}

// publishAt付き記事は索引と本文の両方に同じ値で存在し、charsが本文と一致する。
function visibleChars(content) {
  return content.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, '').length;
}
const scheduled = [];
for (const [metas, bodies] of [[index.news, newsBodies.articles], [index.columns, columnBodies.articles]]) {
  for (const meta of metas) {
    if (!meta.publishAt) continue;
    assert(Number.isFinite(Date.parse(meta.publishAt)), `publishAtを解釈できません: id=${meta.id}`);
    const body = bodies.find((article) => article.id === meta.id);
    assert(body, `予約記事の本文がありません: id=${meta.id}`);
    assert.strictEqual(body.publishAt, meta.publishAt, `予約記事のpublishAtが索引と本文で一致しません: id=${meta.id}`);
    assert.strictEqual(visibleChars(body.content), meta.chars, `予約記事のcharsが本文と一致しません: id=${meta.id}`);
    scheduled.push(meta);
  }
}

(async () => {
  const middleware = await import(pathToFileURL(path.join(root, 'functions/_middleware.js')).href);
  const gate = middleware.gateScheduledJson;
  assert.strictEqual(typeof gate, 'function', 'middlewareのゲート関数が必要です');

  // 合成データで境界の前後を検査する。
  const publishAt = '2027-01-02T16:00:00+09:00';
  const publishTime = Date.parse(publishAt);
  const syntheticIndex = {
    schemaVersion: 1,
    news: [
      { id: 94, title: 'future', publishAt },
      { id: 93, title: 'past' },
    ],
    columns: [{ id: 70, title: 'column' }],
  };
  const before = gate('/assets/data/articles-index.json', clone(syntheticIndex), publishTime - 1000);
  assert.deepStrictEqual(before.payload.news.map((item) => item.id), [93], '公開前は未来記事が索引から外れます');
  assert.strictEqual(before.nextPublishAt, new Date(publishTime).toISOString(), '次回公開時刻が伝わります');
  assert.strictEqual(before.gated, true, '公開前はキャッシュ不可として扱われます');
  const atBoundary = gate('/assets/data/articles-index.json', clone(syntheticIndex), publishTime);
  assert.deepStrictEqual(atBoundary.payload.news.map((item) => item.id), [94, 93], '公開時刻ちょうどに記事が現れます');
  assert.strictEqual(atBoundary.nextPublishAt, null, '公開後は次回公開時刻がありません');

  const syntheticBodies = { schemaVersion: 1, articles: [{ id: 94, content: 'future body', publishAt }, { id: 93, content: 'past body' }] };
  const bodiesBefore = gate('/assets/data/news-articles.json', clone(syntheticBodies), publishTime - 1000);
  assert.deepStrictEqual(bodiesBefore.payload.articles.map((item) => item.id), [93], '公開前は未来記事の本文も外れます');

  const syntheticKnowledge = {
    version: 16,
    updatedAt: '2027-01-01',
    publishAt,
    updatedAtAfterPublish: '2027-01-02',
    entries: [{ id: 'articles', title: 't', content: 'before', contentAfterPublish: 'after', publishAt }],
  };
  const knowledgeBefore = gate('/assets/data/ai-guide-knowledge.json', clone(syntheticKnowledge), publishTime - 1000);
  assert.strictEqual(knowledgeBefore.payload.entries[0].content, 'before', '公開前のAI案内は公開前の文面です');
  assert.strictEqual(knowledgeBefore.payload.updatedAt, '2027-01-01', '公開前の更新日は据え置かれます');
  assert(!JSON.stringify(knowledgeBefore.payload).includes('after'), '公開後の文面が公開前に漏れません');
  const knowledgeAfter = gate('/assets/data/ai-guide-knowledge.json', clone(syntheticKnowledge), publishTime);
  assert.strictEqual(knowledgeAfter.payload.entries[0].content, 'after', '公開後のAI案内は公開後の文面へ切り替わります');
  assert.strictEqual(knowledgeAfter.payload.updatedAt, '2027-01-02', '公開後の更新日へ切り替わります');
  assert(!JSON.stringify(knowledgeAfter.payload).includes('contentAfterPublish'), '配信JSONに切替用項目を残しません');

  // 実データでも、予約記事がある間は境界前後で件数が1件だけ変わる。
  if (scheduled.length) {
    const firstPublish = Math.min(...scheduled.map((meta) => Date.parse(meta.publishAt)));
    const realBefore = gate('/assets/data/articles-index.json', clone(index), firstPublish - 1000);
    const realAfter = gate('/assets/data/articles-index.json', clone(index), firstPublish);
    const countBefore = realBefore.payload.news.length + realBefore.payload.columns.length;
    const countAfter = realAfter.payload.news.length + realAfter.payload.columns.length;
    assert(countAfter > countBefore, '公開時刻を過ぎると予約記事が索引に現れます');
    const knowledgeRealBefore = gate('/assets/data/ai-guide-knowledge.json', clone(knowledge), firstPublish - 1000);
    assert(!JSON.stringify(knowledgeRealBefore.payload).includes('contentAfterPublish'), '実データの公開後文面が公開前に漏れません');
  }

  // onRequest経由でも、未来記事は配信されず次回公開時刻ヘッダーが付く。
  const futurePublishAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const response = await middleware.onRequest({
    request: new Request('https://tenmei-mori.pages.dev/assets/data/articles-index.json'),
    next: async () => new Response(JSON.stringify({
      schemaVersion: 1,
      news: [{ id: 999, title: 'future', publishAt: futurePublishAt }, { id: 1, title: 'past' }],
      columns: [],
    }), { headers: { 'Content-Type': 'application/json', ETag: '"asset"' } }),
  });
  assert.strictEqual(response.status, 200);
  assert.strictEqual(response.headers.get('x-tenmei-next-publish-at'), futurePublishAt, '次回公開時刻ヘッダーが付きます');
  assert((response.headers.get('Cache-Control') || '').includes('no-store'), '公開前はキャッシュさせません');
  const served = await response.json();
  assert.deepStrictEqual(served.news.map((item) => item.id), [1], '配信JSONから未来記事が外れます');

  console.log('記事の予約公開（publishAtゲート）の回帰テストに合格しました。');
  console.log(JSON.stringify({ scheduled: scheduled.map((meta) => meta.id) }, null, 2));
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
