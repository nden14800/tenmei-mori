const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const outputDir = path.join(root, 'assets', 'vendor', 'pagefind');
const sourceDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tenmei-mori-guide-search-'));
const pagefindNotice = `Pagefind 1.5.0\nhttps://pagefind.app/\nhttps://github.com/Pagefind/pagefind\n\nThis directory contains Pagefind's locally served static search assets and an index generated from publicly available 社務所だより and 神籤草子 articles. No external search SaaS, account, analytics endpoint, or visitor query logging is used.\n\nPagefind is licensed under the MIT License.\n\nMIT License\n\nCopyright (c) 2021 CloudCannon Pty Ltd\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.\n`;

function fail(message) {
  console.error(`案内センター検索索引の生成に失敗しました: ${message}`);
  process.exit(1);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function articleText(html) {
  return String(html ?? '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

// 記事データは assets/data/ のJSON3ファイル（形式はREDESIGN.md「記事JSON分離仕様」）。
function readArticleJson(relativePath) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
  } catch (error) {
    fail(`${relativePath} を読み取れません。${error.message}`);
  }
}

function mergeArticles(metas, bodyData, label, bodyPath) {
  if (!bodyData || bodyData.schemaVersion !== 1 || !Array.isArray(bodyData.articles)) {
    fail(`${bodyPath} の形式が想定外です。`);
  }
  const byId = new Map();
  for (const article of bodyData.articles) {
    if (byId.has(article.id)) fail(`${label} ID ${article.id} が ${bodyPath} で重複しています。`);
    byId.set(article.id, article.content);
  }
  return metas.map((meta) => {
    if (!byId.has(meta.id)) fail(`${label} ID ${meta.id} の本文が ${bodyPath} にありません。`);
    return { ...meta, content: byId.get(meta.id) };
  });
}

// Scheduled publishing: an article whose publishAt is still in the future
// at build time must not enter the search index, or its title and body
// would leak through search before the publish instant. It joins the
// index on the first build after publishAt. TENMEI_BUILD_NOW overrides
// the build instant for regression checks only.
function buildNow() {
  const override = process.env.TENMEI_BUILD_NOW;
  if (!override) return Date.now();
  const parsed = Date.parse(override);
  if (!Number.isFinite(parsed)) fail(`TENMEI_BUILD_NOW を解釈できません: ${override}`);
  return parsed;
}

function publishedOnly(metas, now) {
  return metas.filter((meta) => {
    const publishTime = meta && meta.publishAt ? Date.parse(meta.publishAt) : NaN;
    return !Number.isFinite(publishTime) || publishTime <= now;
  });
}

function loadArticleData() {
  const index = readArticleJson('assets/data/articles-index.json');
  if (!index || index.schemaVersion !== 1 || !Array.isArray(index.news) || !Array.isArray(index.columns)) {
    fail('assets/data/articles-index.json の形式が想定外です。');
  }
  const now = buildNow();
  const newsMetas = publishedOnly(index.news, now);
  const columnMetas = publishedOnly(index.columns, now);
  const excluded = (index.news.length - newsMetas.length) + (index.columns.length - columnMetas.length);
  const newsData = mergeArticles(newsMetas, readArticleJson('assets/data/news-articles.json'), 'ニュース', 'assets/data/news-articles.json');
  const columnData = mergeArticles(columnMetas, readArticleJson('assets/data/column-articles.json'), 'コラム', 'assets/data/column-articles.json');
  return { newsData, columnData, excluded };
}

function makeSearchDocument(type, item) {
  const label = type === 'news' ? '社務所だより' : '神籤草子';
  const category = item.tag || item.category || label;
  const guideUrl = `/?guide_article=${encodeURIComponent(`${type}-${item.id}`)}`;
  const documentTitle = `${item.title} | ${label} | 天命乃杜`;
  const text = articleText(item.content);

  return `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(documentTitle)}</title>
</head>
<body>
  <main data-pagefind-body>
    <p data-pagefind-meta="guide_url:${guideUrl}"></p>
    <p data-pagefind-meta="type:${label}"></p>
    <p data-pagefind-meta="category:${category}"></p>
    <p data-pagefind-meta="date:${item.date}"></p>
    <h1 data-pagefind-meta="title">${escapeHtml(item.title)}</h1>
    <p>${escapeHtml(label)}・${escapeHtml(category)}・${escapeHtml(item.date)}</p>
    <p>${escapeHtml(item.desc || '')}</p>
    <article>${escapeHtml(text)}</article>
  </main>
</body>
</html>`;
}

function writeSearchSources(newsData, columnData) {
  for (const item of newsData) {
    fs.writeFileSync(path.join(sourceDir, `news-${item.id}.html`), makeSearchDocument('news', item));
  }
  for (const item of columnData) {
    fs.writeFileSync(path.join(sourceDir, `column-${item.id}.html`), makeSearchDocument('column', item));
  }
}

function runPagefind() {
  fs.rmSync(outputDir, { recursive: true, force: true });
  const result = spawnSync(
    'npx',
    ['--yes', 'pagefind@1.5.0', '--site', sourceDir, '--output-path', outputDir],
    { cwd: root, encoding: 'utf8' }
  );

  if (result.error) fail(result.error.message);
  if (result.status !== 0) fail((result.stderr || result.stdout || 'Pagefind CLIが異常終了しました。').trim());

  const requiredFiles = [
    'pagefind.js',
    'pagefind-ui.js',
    'pagefind-component-ui.js',
    'pagefind-component-ui.css',
  ];
  for (const file of requiredFiles) {
    if (!fs.existsSync(path.join(outputDir, file))) {
      fail(`Pagefindの生成物が不足しています: ${file}`);
    }
  }

  fs.writeFileSync(path.join(outputDir, 'NOTICE.txt'), pagefindNotice, 'utf8');
  return result.stdout.trim();
}

// バイナリ素材（OGP画像・maskableアイコン）はGitHubコネクタがUTF-8テキスト
// 専用でPNGをpushできないため、scripts/binary-assets.json のbase64から
// ビルド時に生成する。生成先はPagesビルド出力（ルート）配下の参照先パス。
// 詳細はAGENTS.md「バイナリ素材（ビルド生成）」を参照。
const BINARY_ASSET_PATHS = [
  'assets/og-image.png',
  'favicon/maskable-192x192.png',
  'favicon/maskable-512x512.png',
];

function writeBinaryAssets() {
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'binary-assets.json'), 'utf8'));
  } catch (error) {
    fail(`scripts/binary-assets.json を読み取れません。${error.message}`);
  }
  const assets = manifest && manifest.assets;
  if (!assets || typeof assets !== 'object') {
    fail('scripts/binary-assets.json の形式が想定外です。');
  }
  for (const relativePath of BINARY_ASSET_PATHS) {
    const entry = assets[relativePath];
    if (!entry || !Array.isArray(entry.base64Lines) || typeof entry.sha256 !== 'string') {
      fail(`scripts/binary-assets.json に ${relativePath} の定義がありません。`);
    }
    const data = Buffer.from(entry.base64Lines.join(''), 'base64');
    const digest = crypto.createHash('sha256').update(data).digest('hex');
    if (digest !== entry.sha256) {
      fail(`${relativePath} の生成物ハッシュが binary-assets.json の sha256 と一致しません。`);
    }
    const destination = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, data);
  }
  return [...BINARY_ASSET_PATHS];
}

try {
  const binaryAssets = writeBinaryAssets();
  const { newsData, columnData, excluded } = loadArticleData();
  writeSearchSources(newsData, columnData);
  const output = runPagefind();
  console.log(output);
  console.log(JSON.stringify({
    news: newsData.length,
    columns: columnData.length,
    total: newsData.length + columnData.length,
    excludedScheduled: excluded,
    outputDir: path.relative(root, outputDir),
    binaryAssets,
  }, null, 2));
} finally {
  fs.rmSync(sourceDir, { recursive: true, force: true });
}
