const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const visualScriptPath = path.join(root, 'assets', 'js', 'column-editorial-visuals.js');
const imageAssetDirectory = path.join(root, 'assets', 'article-images');
const requiredFaviconFiles = [
  'favicon-96x96.png',
  'favicon.svg',
  'favicon.ico',
  'apple-touch-icon.png',
  'site.webmanifest',
  'web-app-manifest-192x192.png',
  'web-app-manifest-512x512.png',
];
// maskableアイコンとOGP画像はPNGをpushできないため、scripts/binary-assets.json
// のbase64からビルド時に生成する（リポジトリに実体を持たない）。
const buildGeneratedAssets = [
  'assets/og-image.png',
  'favicon/maskable-192x192.png',
  'favicon/maskable-512x512.png',
];

assert.equal(
  /(?:src|href)=["']\/(?:assets|favicon)\//.test(html),
  false,
  'RawGitHackなどのサブパス配信で欠落するルート相対アセット参照が残っています。'
);

[
  '<link rel="icon" type="image/png" href="favicon/favicon-96x96.png?v=20261229" sizes="96x96" />',
  '<link rel="icon" type="image/svg+xml" href="favicon/favicon.svg?v=20270101" />',
  '<link rel="shortcut icon" type="image/x-icon" href="favicon/favicon.ico?v=20261229" />',
  '<link rel="apple-touch-icon" sizes="180x180" href="favicon/apple-touch-icon.png?v=20261229" />',
  '<link rel="manifest" href="favicon/site.webmanifest?v=20270102" />',
  '<img src="favicon/favicon.svg?v=20270101" alt="" aria-hidden="true" width="64" height="64">',
].forEach((reference) => {
  assert(html.includes(reference), `配信先非依存のアイコン参照がありません: ${reference}`);
});

for (const file of requiredFaviconFiles) {
  assert(fs.existsSync(path.join(root, 'favicon', file)), `必要な本サイトアイコンがありません: favicon/${file}`);
}

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'favicon', 'site.webmanifest'), 'utf8'));
assert.equal(manifest.name, '天命乃杜', 'Manifestのサイト名が天命乃杜と一致しません。');
assert(manifest.icons.some((icon) => icon.src === 'web-app-manifest-192x192.png' && icon.sizes === '192x192'), '192pxのManifestアイコン参照が不正です。');
assert(manifest.icons.some((icon) => icon.src === 'web-app-manifest-512x512.png' && icon.sizes === '512x512'), '512pxのManifestアイコン参照が不正です。');
assert(manifest.icons.some((icon) => icon.purpose === 'any'), 'Manifestにpurpose=anyのアイコンがありません。');
assert(manifest.icons.some((icon) => icon.src === 'maskable-512x512.png' && icon.purpose === 'maskable'), '余白付きmaskableアイコン参照が不正です。');
assert(html.includes('property="og:image" content="https://tenmei-mori.pages.dev/assets/og-image.png"'), 'OGP専用画像参照がありません。');
const binaryAssets = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'binary-assets.json'), 'utf8'));
const buildScript = fs.readFileSync(path.join(root, 'scripts', 'build-guide-search-index.cjs'), 'utf8');
assert(buildScript.includes('binary-assets.json') && buildScript.includes('writeBinaryAssets'),
  'ビルドスクリプトがバイナリ素材を生成していません。');
for (const relativePath of buildGeneratedAssets) {
  const entry = binaryAssets.assets && binaryAssets.assets[relativePath];
  assert(entry && Array.isArray(entry.base64Lines), `binary-assets.json に ${relativePath} がありません。`);
  const data = Buffer.from(entry.base64Lines.join(''), 'base64');
  assert.equal(data.toString('ascii', 1, 4), 'PNG', `${relativePath} の生成元がPNGではありません。`);
  assert.equal(crypto.createHash('sha256').update(data).digest('hex'), entry.sha256,
    `${relativePath} のbase64とsha256が一致しません。`);
  assert(buildScript.includes(`'${relativePath}'`), `ビルドスクリプトの生成対象に ${relativePath} がありません。`);
}

assert(fs.existsSync(visualScriptPath), '記事ネイティブビジュアルの共通スクリプトがありません。');
assert(fs.existsSync(imageAssetDirectory), '記事資料画像ディレクトリがありません。');
assert(html.includes('<script src="assets/js/column-editorial-visuals.js" defer></script>'), '記事ネイティブビジュアルの配信参照がありません。');
const visualSource = fs.readFileSync(visualScriptPath, 'utf8');
for (const mode of ['timeline', 'process', 'comparison', 'beforeAfter', 'hierarchy', 'statistics', 'editorial']) {
  assert(visualSource.includes(mode), `記事ビジュアルの種別がありません: ${mode}`);
}
assert(!/assets\/article-images\/column-\d{3}-overview\.(?:webp|svg)/.test(html), '旧AI生成画像への参照が残っています。');
assert.equal(
  fs.readdirSync(imageAssetDirectory).filter((name) => /^column-\d{3}-overview\.(?:webp|jpg|jpeg|png|svg)$/i.test(name)).length,
  0,
  '旧AI生成コラム画像ファイルが残っています。'
);

assert(!html.includes('column-editorial-images.js'), '旧編集画像ライブラリの参照が残っています。');
console.log('静的アセット参照回帰テストに合格しました。記事ネイティブビジュアルと本サイトアイコンを確認しました。');
