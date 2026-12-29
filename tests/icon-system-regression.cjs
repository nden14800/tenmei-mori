'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const index = read('index.html');
const script = read('assets/js/tenmei-icon-system.js');
const css = read('assets/css/tenmei-icon-system.css');
const sprite = read('assets/icons/lucide-sprite.svg');
const license = read('assets/icons/LUCIDE-LICENSE.txt');
const backend = read('workers/tenmei-mori-backend.js');
const iconDocs = read('docs/icon-system-modernization.md');

const mapBlock = script.match(/var ICON_MAP = Object\.freeze\(\{([\s\S]*?)\n  \}\);/);
assert.ok(mapBlock, 'ICON_MAP must exist');
const mappings = [...mapBlock[1].matchAll(/'(bi-[^']+)'\s*:\s*'([^']+)'/g)];
assert.ok(mappings.length >= 250, 'expected near-complete Bootstrap compatibility coverage');

const intentionalFallbackIcons = new Set([
  'bi-discord',
  'bi-twitter-x',
  'bi-github'
]);
const referencedIconClasses = new Set([...index.matchAll(/\bbi-[a-z0-9-]+/g)].map((match) => match[0]).filter((name) => name !== 'bi-xxx'));
for (const legacyClass of referencedIconClasses) {
  assert.ok(mapBlock[1].includes(`'${legacyClass}'`) || intentionalFallbackIcons.has(legacyClass),
    `new Bootstrap icon class needs an explicit Lucide mapping or fallback decision: ${legacyClass}`);
}
for (const legacyClass of intentionalFallbackIcons) {
  assert.ok(referencedIconClasses.has(legacyClass), `stale fallback inventory entry: ${legacyClass}`);
}

const dynamicIconFiles = fs.readdirSync(path.join(root, 'assets/js'))
  .filter((file) => file.endsWith('.js'))
  .map((file) => path.join('assets/js', file));
const auditedIconSources = [index, ...dynamicIconFiles.map(read)];
const allReferencedIconClasses = new Set(auditedIconSources.flatMap((source) =>
  [...source.matchAll(/\bbi-[a-z0-9-]+/g)].map((match) => match[0])
).filter((name) => name !== 'bi-xxx'));
for (const legacyClass of allReferencedIconClasses) {
  assert.ok(mapBlock[1].includes(`'${legacyClass}'`) || intentionalFallbackIcons.has(legacyClass),
    `site icon source contains an unclassified Bootstrap icon: ${legacyClass}`);
}

assert.match(script, /new URL\('assets\/icons\/lucide-sprite\.svg', new URL\('\.', document\.URL\)\)/, 'SVG sprite URL must resolve from the actual page URL, not the script URL or <base> element');
assert.match(script, /fetch\(SPRITE_URL, \{ credentials: 'same-origin' \}\)/, 'sprite must be fetched with same-origin credentials before rendering');
assert.match(script, /document\.importNode\(symbol, true\)/, 'SVG symbols must be inlined into the current document');
assert.match(script, /var SPRITE = '#tm-icon-'/, 'rendered icons must use same-document SVG fragment references');
assert.match(script, /if \(!spriteReady\) return;/, 'icons must wait until the inline sprite is ready');
assert.match(script, /querySelectorAll\('symbol\[id\^="tm-icon-"\]'\)/, 'sprite loader must validate and import icon symbols');
assert.doesNotMatch(script, /document\.currentScript/, 'sprite resolution must not depend on a separately hosted script URL');

const resolveSpriteUrl = (documentUrl) =>
  new URL('assets/icons/lucide-sprite.svg', new URL('.', documentUrl)).href;
assert.equal(
  resolveSpriteUrl('https://raw.githack.com/nden14800/tenmei-mori/main/index.html'),
  'https://raw.githack.com/nden14800/tenmei-mori/main/assets/icons/lucide-sprite.svg',
  'raw.githack preview must resolve the sprite inside the same repository revision'
);
assert.equal(
  resolveSpriteUrl('https://tenmei-mori.pages.dev/'),
  'https://tenmei-mori.pages.dev/assets/icons/lucide-sprite.svg',
  'Cloudflare Pages must resolve the sprite on the site origin'
);
const pagesDocumentUrl = 'https://tenmei-mori.pages.dev/';
const separatelyHostedScriptUrl = 'https://raw.githack.com/nden14800/tenmei-mori/main/assets/js/tenmei-icon-system.js';
assert.notEqual(new URL(pagesDocumentUrl).origin, new URL(separatelyHostedScriptUrl).origin,
  'the regression fixture must represent a cross-origin script');
assert.equal(new URL(resolveSpriteUrl(pagesDocumentUrl)).origin, new URL(pagesDocumentUrl).origin,
  'sprite origin must follow the document, not a separately hosted script');
assert.match(script, /attributeFilter:\s*\['class'\]/, 'class changes must refresh converted SVG icons');
assert.match(script, /childList:\s*true/, 'dynamically inserted template icons must be converted');
assert.match(script, /addEventListener\('viewchange'/, 'view changes must refresh icon content');
assert.match(script, /var NAV_GROUP_ICONS = Object\.freeze/, 'desktop sidebar category icons must be managed by the Lucide system');

const mobileNavBlock = script.match(/var NAV_ICON_STATES = Object\.freeze\(\{([\s\S]*?)\n  \}\);/);
assert.ok(mobileNavBlock, 'mobile navigation active-state map must exist');
const mobileCategoryIcons = {
  'mtab-fortune': 'bi-stars',
  'mtab-read': 'bi-journal-text',
  'mtab-record': 'bi-clock-history',
  'mtab-other': 'bi-grid-3x3-gap'
};
for (const [id, iconClass] of Object.entries(mobileCategoryIcons)) {
  const state = mobileNavBlock[1].match(new RegExp("'" + id + "':\\s*\\{\\s*inactive:\\s*'([^']+)'"));
  assert.ok(state, `mobile category tab must have an explicit icon state: ${id}`);
  assert.equal(state[1], iconClass, `mobile category icon must match its desktop group heading: ${id}`);
  assert.ok(script.includes("'" + iconClass + "'"), `mobile category icon must have a Lucide mapping: ${iconClass}`);
}
assert.match(css, /#sidebar\.sidebar-v4 #sidebar-navigation-list > \.nav-group:first-child > \.nav-group-title\s*\{[^}]*margin-top:\s*18px/s,
  'the first desktop sidebar heading must have balanced top spacing');

assert.match(script, /syncNavigationGroupTitles\(document\)/, 'desktop sidebar category icons must be initialized');
assert.match(script, /syncNavigationGroupTitles\(node\)/, 'dynamically inserted desktop sidebar groups must receive category icons');
assert.match(script, /characterData:\s*true/, 'sidebar category label updates must be observed');
assert.match(script, /record\.type === 'childList'/, 'sidebar title text replacement must resynchronize the category icon');
assert.match(script, /function syncNavigationGroupTitle\(title\)/, 'sidebar category icon synchronization must be idempotent for individual headings');
assert.ok(mapBlock[1].includes("'bi-clock-fill': 'clock'"), 'desktop active history icon must resolve to Lucide');
assert.ok(mapBlock[1].includes("'bi-grid-fill': 'grid-3x3'"), 'mobile active other icon must resolve to Lucide');

const symbolIds = [...sprite.matchAll(/<symbol id="tm-icon-([^"]+)"/g)].map((match) => match[1]);
assert.ok(symbolIds.length >= 160, 'expected the initial Lucide symbol set');
assert.equal(new Set(symbolIds).size, symbolIds.length, 'sprite symbol IDs must be unique');
for (const [, , target] of mappings) {
  assert.ok(symbolIds.includes(target), `missing Lucide symbol: ${target}`);
}

const navBlock = script.match(/var NAV_ICON_STATES = Object\.freeze\(\{([\s\S]*?)\n  \}\);/);
assert.ok(navBlock, 'navigation active-state map must exist');
for (const [, id] of navBlock[1].matchAll(/'([^']+)':\s*\{\s*inactive:/g)) {
  assert.ok(index.includes(`id="${id}"`), `navigation state references missing element: ${id}`);
}

assert.equal((index.match(/assets\/css\/tenmei-icon-system\.css/g) || []).length, 1);
assert.equal((index.match(/assets\/js\/tenmei-icon-system\.js/g) || []).length, 1);
assert.match(index, /bootstrap-icons@1\.13\.1/, 'Bootstrap fallback must remain during migration');
assert.doesNotMatch(index, /font-family:\s*['"]bootstrap-icons['"]/, 'desktop category labels must not use Bootstrap icon-font pseudo-elements');
assert.match(css, /nav-group-title \.tm-nav-group-icon/, 'desktop sidebar Lucide icons must have dedicated sizing');
assert.match(css, /nav-group:not\(:first-child\) \.nav-group-title\s*\{[^}]*box-sizing:\s*border-box/s, 'desktop category headings must use predictable box sizing');
assert.match(css, /nav-group:not\(:first-child\) \.nav-group-title\s*\{[^}]*justify-content:\s*center/s, 'desktop category icon and label must be centered');
assert.match(index, /#sidebar \.nav-group:first-child \.nav-btn\s*\{[^}]*justify-content:\s*center !important;[^}]*align-items:\s*center !important;/s, 'desktop home icon and label group must be centered');
assert.match(index, /#sidebar \.nav-group:first-child \.nav-btn \.nav-icon-box\s*\{[^}]*width:\s*auto !important;[^}]*height:\s*auto !important;/s, 'desktop home icon box must not retain the oversized legacy height');
assert.match(script, /new MutationObserver/, 'dynamic icon content must be observed');
assert.match(script, /element\.closest\('\.stick-icon'\)/, 'the sacred fortune-stick mark must remain untouched');
assert.match(script, /var mappedName = ICON_MAP\[legacyName\]/, 'all icon states must resolve through the Lucide mapping');
assert.match(script, /legacyName\.slice\(0, -5\)/, 'filled Bootstrap classes must fall back to their outline counterpart');
assert.doesNotMatch(script, /isActiveNavigation|isSelectedProfileOption|isHomeNavigation/, 'selection state must not bypass Lucide rendering');
assert.ok(mapBlock[1].includes("'bi-house-door': 'house'"), 'inactive Home icon must map to Lucide house');
assert.ok(mapBlock[1].includes("'bi-house-door-fill': 'house'"), 'active Home icon must map to Lucide house');
assert.doesNotMatch(css, /\.nav-btn\.active \.tm-icon-svg[\s\S]*?stroke-width:\s*2\.35/, 'active navigation must not become heavier or filled');
assert.doesNotMatch(css, /\.icon-option\.selected \.tm-icon-svg[\s\S]*?stroke-width:\s*2\.4/, 'selected profile icons must keep the same outline weight');
assert.match(script, /refresh\(record\.target\)/, 'class changes on a control must refresh its descendant icon state');
assert.match(css, /prefers-reduced-motion/);
assert.match(license, /ISC License/);

const profileIconValues = [
  'bi-person', 'bi-flower1', 'bi-star', 'bi-heart', 'bi-moon-stars',
  'bi-sun', 'bi-sun-fill', 'bi-tree', 'bi-cloud', 'bi-droplet',
  'bi-lightning', 'bi-clipboard-check-fill', 'bi-gem', 'bi-fire', 'bi-snow'
];
assert.match(index, /aria-pressed="\$\{isSelected \? 'true' : 'false'\}"/, 'profile icon options must expose pressed state');
assert.match(index, /const profileIconLabels = \{/, 'profile icon options must have accessible labels');
for (const legacyValue of profileIconValues) {
  assert.ok(backend.includes(`'${legacyValue}'`), `backend must continue accepting legacy profile value: ${legacyValue}`);
}
for (const brand of ['bi-youtube', 'bi-instagram', 'bi-discord', 'bi-bluesky', 'bi-threads', 'bi-tiktok', 'bi-twitter-x', 'bi-github', 'bi-line']) {
  assert.ok(!mapBlock[1].includes(`'${brand}'`), `brand glyph must stay on its dedicated Bootstrap brand mark: ${brand}`);
}

assert.match(index, /<i class="bi bi-share" aria-hidden="true"><\/i><span>Facebook<\/span>/, 'Facebook share control must not use the prohibited standalone f mark');
assert.doesNotMatch(index, /<i class="bi bi-facebook"/, 'standalone Facebook f mark must not be rendered');
assert.match(index, /footer-v5-social-link\.footer-v5-social-discord:hover,.footer-v5-social-link\.footer-v5-social-github:hover\{color:#fff;\}/, 'branded footer glyphs must retain their white foreground on hover');
const shareSectionStart = index.indexOf('result-v4-action-group--share');
assert.ok(shareSectionStart >= 0, 'share action section must exist');
const shareSectionEnd = index.indexOf('</section>', shareSectionStart);
assert.ok(shareSectionEnd > shareSectionStart, 'share action section must close');
const shareSection = index.slice(shareSectionStart, shareSectionEnd);
for (const restrictedBrand of ['bi-line', 'bi-threads', 'bi-instagram', 'bi-tiktok', 'bi-bluesky']) {
  assert.ok(!shareSection.includes(restrictedBrand), `share actions must not display unverified or use-restricted brand marks: ${restrictedBrand}`);
}
assert.ok((shareSection.match(/bi-share/g) || []).length >= 6, 'restricted or unverified share destinations must use the generic share glyph');
assert.doesNotMatch(index, /bi-youtube/, 'small YouTube links must not use a sub-minimum brand icon');
assert.ok((index.match(/bi-play-circle/g) || []).length >= 2, 'small YouTube links must use a generic video glyph');
assert.match(iconDocs, /245種類・914回/, 'brand audit documentation must reflect the current icon inventory');
assert.match(iconDocs, /残る3種類/, 'brand audit documentation must list the remaining brand glyph count');
assert.doesNotMatch(iconDocs, /253種類・913回|243\/253種類|残る9種類|残る4種類|- - (Facebook|Bluesky|LINE|TikTok)/, 'brand audit documentation must not retain stale inventory or malformed list items');
assert.match(index, /footer-v5-social-video/, 'YouTube footer link must use a neutral generic icon treatment');
const resultShareCss = index.slice(index.indexOf('#view-result:not(.printing) .action-card-btn i'), index.indexOf('#view-result:not(.printing) .result-actions-container'));
assert.match(resultShareCss, /\.action-card-btn svg\s*\{[^}]*width:\s*24px !important;[^}]*height:\s*24px !important;[^}]*margin:\s*0 !important/s,
  'converted Lucide share icons must be constrained to a consistent 24px box with no inherited oversized spacing');
assert.match(resultShareCss, /\.action-card-btn i\s*\{[^}]*color:inherit !important/s,
  'remaining brand-font share glyphs must inherit the themed button foreground');
assert.match(resultShareCss, /\.action-card-btn\.btn-x\s*\{[^}]*color:var\(--tm-text\) !important/s,
  'X share glyph must use readable theme text color rather than fixed light text in light mode');
assert.doesNotMatch(shareSection, /style=["'][^"']*font-size:\s*(?:2[89]|[3-9]\d)px/i,
  'share buttons must not retain inline oversized icon font sizes');
const iconTokens = [...index.matchAll(/\bbi-[a-z0-9-]+/g)].map((match) => match[0]).filter((name) => name !== 'bi-xxx');
assert.equal(iconTokens.length, 914, 'documented static icon token occurrence count must stay accurate');
assert.equal(new Set(iconTokens).size, 245, 'documented static icon token type count must stay accurate');
assert.match(iconDocs, /242種類をLucide互換マップで変換し、3種類/, 'brand audit documentation must list the current Lucide and brand glyph counts');


console.log(`Icon system regression passed: ${mappings.length} mappings, ${symbolIds.length} SVG symbols, profile compatibility and brand glyph preservation.`);
