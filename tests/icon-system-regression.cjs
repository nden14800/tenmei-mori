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
const middleware = read('functions/_middleware.js');
const license = read('assets/icons/LUCIDE-LICENSE.txt');
const lineIcon = read('assets/icons/line.svg');

assert.match(middleware, /img-src[^;]*https:\/\/cdn\.prod\.website-files\.com/, 'Discord official brand SVG host must be allowed by the document image CSP');
assert.match(middleware, /img-src[^;]*https:\/\/github\.githubassets\.com/, 'GitHub official brand mark host must be allowed by the document image CSP');
assert.match(lineIcon, /<svg[^>]*viewBox="0 0 24 24"/);
assert.match(lineIcon, /fill="#06C755"/i, 'local LINE share icon must use the official LINE green');
assert.match(index, /cdn\.prod\.website-files\.com\/6257adef93867e50d84d30e2\/66e3d7f4ef6498ac018f2c55_Symbol\.svg/, 'Discord brand marks must reference the official Discord-hosted SVG asset');
const helpTriggers = [...index.matchAll(/<button class="tm-help-trigger"[\s\S]*?<\/button>/g)]
  .map(([markup]) => markup);
assert.equal(helpTriggers.length, 15, 'all 15 contextual help buttons must remain present');
assert.ok(helpTriggers.every((markup) =>
  markup.includes('<i class="bi bi-question-circle tm-help-trigger__mark" aria-hidden="true"></i>')
), 'every contextual help button must use the mapped Lucide question icon');
assert.doesNotMatch(index, /<span class="tm-help-trigger__mark"[^>]*>\s*\?\s*<\/span>/,
  'contextual help buttons must not use a plain question-mark character as an icon');
assert.match(index, /\.tm-help-trigger__mark\s*\{[^}]*width:\s*24px; height:\s*24px;/s,
  'Lucide question icons must retain the 24px help-button mark size');
const backend = read('workers/tenmei-mori-backend.js');

assert.ok(script.includes("'mtab-fortune': { inactive: 'bi-box-seam-fill', active: 'bi-box-seam-fill' }"), 'mobile Fortune tab must match the footer and desktop category icon');
assert.ok(script.includes("'mtab-other': { inactive: 'bi-list', active: 'bi-list' }"), 'mobile Other tab must match the footer and desktop category icon');
assert.ok(script.includes("'ホーム': 'bi-house-door-fill',\n    '占う': 'bi-box-seam-fill',\n    '読む': 'bi-journal-text',\n    '記録': 'bi-clock-history',\n    'その他': 'bi-list'"), 'all five desktop category headings must share the footer icon assignments');
const desktopLabNav = index.slice(index.indexOf('id="nav-lab"'), index.indexOf('</button>', index.indexOf('id="nav-lab"')));
const mobileLabNav = index.slice(index.indexOf('id="mnav-lab"'), index.indexOf('</button>', index.indexOf('id="mnav-lab"')));
assert.ok(desktopLabNav.includes('<i class="bi bi-flask" aria-hidden="true"></i>'), 'desktop Labs navigation must use the shared Lucide flask icon');
assert.ok(mobileLabNav.includes('<i class="bi bi-flask" aria-hidden="true"></i>'), 'mobile Labs navigation must use the shared Lucide flask icon');
assert.ok(!desktopLabNav.includes('<svg') && !mobileLabNav.includes('<svg'), 'Labs navigation must not contain a standalone inline SVG');

const mapBlock = script.match(/var ICON_MAP = Object\.freeze\(\{([\s\S]*?)\n  \}\);/);
assert.ok(mapBlock, 'ICON_MAP must exist');
const mappings = [...mapBlock[1].matchAll(/'(bi-[^']+)'\s*:\s*'([^']+)'/g)];
assert.ok(mappings.length >= 250, 'expected near-complete Bootstrap compatibility coverage');

const intentionalFallbackIcons = new Set();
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
  'mtab-home': 'bi-house-door-fill',
  'mtab-fortune': 'bi-box-seam-fill',
  'mtab-read': 'bi-journal-text',
  'mtab-record': 'bi-clock-history',
  'mtab-other': 'bi-list'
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
assert.ok(mapBlock[1].includes("'bi-shield-exclamation': 'triangle-alert'"), 'account deletion warning must use an alert-shaped icon');
assert.ok(mapBlock[1].includes("'bi-exclamation-circle-fill': 'triangle-alert'"), 'important/error notices must not be represented by a neutral info icon');
assert.ok(mapBlock[1].includes("'bi-person-plus-fill': 'user-round'"), 'new account registration must use a person icon rather than a group icon');


const symbolIds = [...sprite.matchAll(/<symbol id="tm-icon-([^"]+)"/g)].map((match) => match[1]);
assert.ok(symbolIds.length >= 160, 'expected the initial Lucide symbol set');
assert.ok(symbolIds.includes('loader-circle'), 'the official Lucide loader-circle symbol must be available for loading states');
assert.ok(mapBlock[1].includes("'bi-loader-circle': 'loader-circle'"), 'loading indicator must resolve to the shared Lucide loader-circle icon');
assert.match(index, /<i class="bi bi-loader-circle loader-svg" role="status" aria-label="読み込み中"><\/i>/, 'global loading overlay must use the shared Lucide spinner');
assert.match(index, /<i class="bi bi-loader-circle tm-loader-svg" aria-hidden="true"><\/i>/, 'inline loading state must use the shared Lucide spinner');
assert.doesNotMatch(index, /class="loader-path"|class="tm-loader-path"|@keyframes tenmei-spin|@keyframes tm-spin/, 'legacy custom spinner artwork and animations must be removed');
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
assert.match(css, /img\.tm-brand-mark\s*\{[^}]*width:\s*20px;[^}]*height:\s*20px;[^}]*flex:\s*0 0 20px/s,
  'official brand marks must use fixed 20px dimensions independent of inherited font size');
assert.match(css, /img\.tm-brand-mark--large\s*\{[^}]*width:\s*32px;[^}]*height:\s*32px;[^}]*flex-basis:\s*32px/s,
  'large Discord brand marks must remain fixed at 32px');
assert.match(css, /img\.tm-brand-mark--facebook\s*\{[^}]*width:\s*28px;[^}]*height:\s*28px;[^}]*flex-basis:\s*28px/s,
  'Facebook official SVG artboard whitespace must be compensated so the visible mark matches adjacent 20px marks');
assert.match(css, /img\.tm-brand-mark--discord\s*\{[^}]*background:\s*#5865f2;/s,
  'white Discord symbol must sit on the official Discord blurple backing, not a white tile');
assert.doesNotMatch(css, /\.tm-brand-mark\s*\{[^}]*width:\s*1\.25em/s,
  'brand mark dimensions must not scale with oversized parent font-size');
assert.match(css, /nav-group-title \.tm-nav-group-icon/, 'desktop sidebar Lucide icons must have dedicated sizing');
const resultShareCss = index.slice(index.indexOf('#view-result:not(.printing) .action-card-btn i'), index.indexOf('#view-result:not(.printing) .result-actions-container'));
assert.match(resultShareCss, /\.action-card-btn svg\s*\{[^}]*width:\s*24px !important;[^}]*height:\s*24px !important;[^}]*margin:\s*0 !important/s,
  'converted Lucide share icons must be constrained to a consistent 24px box with no inherited oversized spacing');
assert.match(resultShareCss, /\.action-card-btn i\s*\{[^}]*color:inherit !important/s,
  'remaining brand-font share glyphs must inherit the themed button foreground');
assert.match(resultShareCss, /\.action-card-btn\.btn-x\s*\{[^}]*color:var\(--tm-text\) !important/s,
  'X share glyph must use readable theme text color rather than fixed light text in light mode');
const shareSectionStart = index.indexOf('<section class="result-v4-action-group result-v4-action-group--share"');
const shareSectionEnd = index.indexOf('<section class="result-v4-action-group result-v4-action-group--instagram"', shareSectionStart);
const shareSection = index.slice(shareSectionStart, shareSectionEnd);
assert.match(shareSection, /<img class="tm-brand-mark tm-brand-mark--discord" src="https:\/\/cdn\.prod\.website-files\.com\//, 'Discord share composer action must use the official Discord symbol asset');
assert.match(shareSection, /<span>参拝記録チャンネルへ<\/span><small>Discordで分かち合う<\/small>/, 'Discord share composer action must keep its explicit destination and brand labels');
const discordShareRecoveryMarkup = [...index.matchAll(/btn\.innerHTML = '([^']*参拝記録チャンネルへ[^']*)';/g)]
  .map((match) => match[1]);
assert.equal(discordShareRecoveryMarkup.length, 2, 'Discord share button must have both success-reset and error-reset states');
for (const markup of discordShareRecoveryMarkup) {
  assert.match(markup, /<img class="tm-brand-mark tm-brand-mark--discord" src="https:\/\/cdn\.prod\.website-files\.com\//,
    'Discord share button reset states must restore the official Discord symbol and destination label');
  assert.match(markup, /<span>参拝記録チャンネルへ<\/span>/,
    'Discord share button reset states must preserve the destination label');
}
assert.doesNotMatch(shareSection, /style=["'][^"']*font-size:\s*(?:2[89]|[3-9]\d)px/i,
  'share buttons must not retain inline oversized icon font sizes');
assert.match(css, /nav-group:not\(:first-child\) \.nav-group-title\s*\{[^}]*box-sizing:\s*border-box/s, 'desktop category headings must use predictable box sizing');
assert.match(css, /nav-group:not\(:first-child\) \.nav-group-title\s*\{[^}]*justify-content:\s*center/s, 'desktop category icon and label must be centered');
assert.match(index, /#sidebar \.nav-group:first-child \.nav-btn\s*\{[^}]*justify-content:\s*center !important;[^}]*align-items:\s*center !important;/s, 'desktop home icon and label group must be centered');
assert.match(index, /#sidebar \.nav-group:first-child \.nav-btn \.nav-icon-box\s*\{[^}]*width:\s*auto !important;[^}]*height:\s*auto !important;/s, 'desktop home icon box must not retain the oversized legacy height');
assert.match(script, /new MutationObserver/, 'dynamic icon content must be observed');
assert.ok(index.includes('<div class="stick-icon"><img src="favicon/favicon.svg" alt="" aria-hidden="true" width="20" height="20"></div>'),
  'homepage and draw-pool fortune-stick marks must use the canonical favicon artwork');
assert.ok(index.includes("stick.innerHTML = `") && index.includes('<div class="stick-icon"><img src="favicon/favicon.svg"'),
  'the selectable draw-pool fortune sticks must use the same canonical favicon artwork');
assert.doesNotMatch(index, /<div class="stick-icon">天<\/div>/,
  'fortune sticks must not retain the separately drawn kanji mark');
assert.doesNotMatch(index, /\.stick-icon \.bi\.bi-flower1::before/,
  'fortune-stick branding must not be recreated through a Bootstrap icon pseudo-element');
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
  assert.doesNotMatch(index, new RegExp('\\b' + brand + '\\b'), 'obsolete Bootstrap brand glyph must be removed from index.html: ' + brand);
  assert.ok(!mapBlock[1].includes("'" + brand + "'"), 'brand marks must not be mapped to generic Lucide approximations: ' + brand);
}
assert.match(index, /tm-brand-mark--discord[^>]*src="https:\/\/cdn\.prod\.website-files\.com\//,
  'Discord links/actions must use the official Discord-hosted symbol asset');
assert.match(index, /tm-brand-mark--github[^>]*src="https:\/\/github\.githubassets\.com\//,
  'GitHub links must use the official GitHub-hosted Invertocat asset');
assert.match(css, /img\.tm-brand-mark--discord\s*\{[^}]*background:\s*#5865f2;[^}]*\}/s,
  'official white Discord symbol must sit on its dedicated official Blurple backing');
assert.doesNotMatch(css, /img\.tm-brand-mark--discord\s*\{[^}]*background:\s*#fff;/s,
  'Discord symbol must not inherit the neutral GitHub mark background');
assert.match(css, /\.tm-brand-mark--github[\s\S]*?background:\s*#fff;/,
  'official GitHub mark must remain unmodified on a neutral background');

assert.ok(index.includes('<button type="button" onclick="shareToFB()" class="action-card-btn btn-fb" aria-label="Facebookで共有" title="Facebookで共有"><img class="tm-brand-mark tm-brand-mark--facebook" src="assets/brand/facebook-logo-primary.svg"'),
  'Facebook share control must use the supplied official Primary Logo');
const fbShareButton = index.match(/<button[^>]*onclick="shareToFB\(\)"[^>]*>([\s\S]*?)<\/button>/);
assert.ok(fbShareButton, 'Facebook share action must remain present');
assert.doesNotMatch(fbShareButton[1], /<span>/,
  'Facebook logo must not be joined to a visible Facebook wordmark');
assert.ok(index.includes('<button type="button" onclick="shareToThreads()" class="action-card-btn btn-threads" aria-label="Threadsで共有" title="Threadsで共有"><img class="tm-brand-mark tm-brand-mark--threads" src="assets/brand/threads-logo-black.svg"'),
  'Threads share control must use the official standalone symbol');
assert.ok(index.includes('<img class="tm-brand-mark tm-brand-mark--threads-dark" src="assets/brand/threads-logo-white.svg"'),
  'Threads dark theme must use the official white standalone symbol');
assert.ok(index.includes('<span>Threads</span></button>'),
  'Threads name must be a separate UI label so the icon-only artwork aligns with other cards');
const generalShareStart = index.indexOf('<section class="result-v4-action-group result-v4-action-group--share"');
const generalShareEnd = index.indexOf('<section class="result-v4-action-group result-v4-action-group--instagram"', generalShareStart);
const generalShareMarkup = index.slice(generalShareStart, generalShareEnd);
assert.doesNotMatch(generalShareMarkup, /shareToInstagram|tm-brand-mark--instagram/,
  'Instagram must be kept out of the multi-network share group');
assert.ok(index.includes('<section class="result-v4-action-group result-v4-action-group--instagram"'),
  'Instagram must have its own separate share section');
assert.ok(index.includes('<img class="tm-brand-mark tm-brand-mark--instagram" src="assets/brand/instagram-glyph-black.svg"'),
  'Instagram light theme must use the official black glyph');
assert.ok(index.includes('<img class="tm-brand-mark tm-brand-mark--instagram-dark" src="assets/brand/instagram-glyph-white.svg"'),
  'Instagram dark theme must use the official white glyph');
assert.match(index, /result-v4-instagram-action \{ display:flex; justify-content:center; \}/,
  'the standalone Instagram action must be centered rather than left-aligned');
assert.match(index, /result-v4-action-group--share \.action-card-btn:not\(\.grid-span-full\) \{[\s\S]*?min-height:84px[\s\S]*?flex-direction:column/s,
  'share cards must share consistent centered vertical geometry');
assert.doesNotMatch(index, /filter:\\s*brightness\\(0\\) invert\\(1\\)/,
  'official Meta marks must not be recolored with CSS filters');
assert.match(index, /@media \(max-width:767px\)[\s\S]*?action-card-btn:not\(\.grid-span-full\)[\s\S]*?min-height:96px[\s\S]*?width:40px !important; height:40px !important/s,
  'all social share cards must use the same 40px icon and 96px minimum height on mobile, matching LINE minimum sizing');
assert.match(index, /lineit\/share\?url=\$\{encodeURIComponent\(getShareUrl\(\)\)\}&text=\$\{encodeURIComponent\(fullText\)\}/, 'LINE Social Plugins share action must provide both the page URL and share text');
for (const [platform, handler] of [
  ['TikTok', 'shareToTikTok'], ['Bluesky', 'shareToBluesky'], ['Reddit', 'shareToReddit']
]) {
  const button = index.match(new RegExp('<button[^>]*onclick="' + handler + '\\(\\)"[^>]*>([\\s\\S]*?)<\\/button>'));
  assert.ok(button, platform + ' share action must remain present');
  assert.ok(button[1].includes('<i class="bi bi-share" aria-hidden="true"></i>'),
    platform + ' share action must retain the neutral generic share icon while its official sharing use remains unverified');
  assert.doesNotMatch(button[1], /tm-brand-mark|bi-(?:facebook|instagram|threads|tiktok|bluesky|twitter-x|line)/i,
    platform + ' share action must not use an unverified third-party brand mark');
}
assert.match(index, /function shareToReddit\(\)[\s\S]*?https:\/\/www\.reddit\.com\/submit\?url=\$\{encodeURIComponent\(getShareUrl\(\)\)\}&title=\$\{encodeURIComponent\(title\)\}/,
  'Reddit sharing must submit the current fortune URL with a prefilled title');
for (const asset of [
  'assets/brand/facebook-logo-primary.svg',
  'assets/brand/threads-logo-wordmark-black.svg',
  'assets/brand/threads-logo-wordmark-white.svg',
  'assets/brand/instagram-glyph-black.svg',
  'assets/brand/instagram-glyph-white.svg'
]) {
  assert.ok(fs.existsSync(path.join(root, asset)), 'official Meta brand asset must be committed: ' + asset);
}
assert.doesNotMatch(index, /filter:\s*brightness\(0\) invert\(1\)/,
  'official Meta marks must not be recolored with CSS filters');
const xShareButton = index.match(/<button onclick="shareToX\(\)"[\s\S]*?<\/button>/);
assert.ok(xShareButton, 'X share action must remain present');
assert.match(xShareButton[0], /<svg class="tm-brand-mark tm-brand-mark--x" viewBox="0 0 24 24"/,
  'X share action must use the official X mark in the share button');
assert.match(xShareButton[0], /X \(Twitter\)/, 'X share action must retain its recognizable label');
assert.ok(index.includes('<button type="button" onclick="shareToLine()" class="action-card-btn btn-line" aria-label="LINEで送る"><svg class="tm-brand-mark tm-brand-mark--line" viewBox="0 0 24 24" role="presentation" aria-hidden="true" focusable="false"><path fill="#06C755" d="' + lineIcon.match(/<path[^>]*d="([^"]+)"/)[1] + '"></path></svg><span>LINEで送る</span></button>'), 'LINE Social Plugins custom button must inline its LINE mark so preview hosts cannot break the image path');
assert.match(index, /btn-line \.tm-brand-mark--line \{[^}]*width:28px[^}]*height:28px/s, 'LINE share icon must have an explicit desktop size');
assert.match(index, /max-width: 767px[^}]*btn-line \.tm-brand-mark--line \{[^}]*width:40px/s, 'LINE share icon must meet the 40px mobile minimum');
assert.doesNotMatch(index, /src=["'](?:\.\/)?assets\/icons\/line\.svg/, 'LINE share icon must not depend on a separately resolved image URL');
assert.ok(index.includes('#view-result:not(.printing) .action-card-btn.btn-line span { color:#06c755; }'), 'LINE custom share button must retain the official LINE green accent');
assert.doesNotMatch(index, /<i class="bi bi-facebook"/, 'standalone Facebook f mark must not be rendered');
assert.match(index, /footer-v5-social-youtube:hover\{color:#fff;\}/, 'branded footer glyphs must retain their white foreground on hover');
assert.ok(index.includes('<i class="bi bi-link-45deg" aria-hidden="true"></i>'),
  'version-history reference links must use the mapped Lucide link icon');
assert.ok(index.split('<i class="bi bi-chevron-down" aria-hidden="true"></i>').length - 1 >= 2,
  'both generated article table-of-contents chevrons must use the mapped Lucide icon');
assert.ok(!index.includes('<svg xmlns="http://www.w3.org/2000/svg" width="13"') &&
  !index.includes('<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">'),
  'legacy Bootstrap-style inline SVG glyphs must not bypass the Lucide icon system');

assert.equal((index.match(/class="bi bi-chevron-down howto-guide-faq-chevron"/g) || []).length, 15,
  'all FAQ questions must retain the shared Lucide chevron-down icon');
assert.match(index, /\.howto-guide-faq-chevron\s*\{[^}]*width:\s*20px; height:\s*20px;[^}]*background:\s*transparent;[^}]*font-size:\s*20px/s,
  'FAQ chevrons must use the unboxed 20px Lucide icon treatment');
assert.match(index, /\.howto-guide-faq-item\[open\] \.howto-guide-faq-chevron\s*\{[^}]*transform:\s*rotate\(180deg\)/s,
  'FAQ chevron must continue to rotate when the disclosure opens');

const iconPreload = index.indexOf('rel="preload" href="assets/icons/lucide-sprite.svg" as="fetch" crossorigin');
const iconCssLink = index.indexOf('assets/css/tenmei-icon-system.css');
const iconPendingBootstrap = index.indexOf("document.documentElement.classList.add('tm-icons-pending')");
const bodyStart = index.indexOf('<body');
assert.ok(iconPreload > 0 && iconPreload < bodyStart,
  'Lucide sprite must begin loading in the document head before first paint');
assert.ok(iconCssLink > 0 && iconPendingBootstrap > iconCssLink && iconPendingBootstrap < bodyStart,
  'legacy icon placeholders must be hidden synchronously before body markup can paint');
assert.ok(css.includes("html.tm-icons-pending i.bi {\n  visibility: hidden !important;"),
  'legacy Bootstrap glyphs must stay hidden while the Lucide sprite is loading');
const initialRefresh = script.indexOf("refresh(document);\n      // Reveal icons only after every initial legacy glyph has been converted.");
const initialReveal = script.indexOf("document.documentElement.classList.remove('tm-icons-pending');", initialRefresh);
assert.ok(initialRefresh >= 0 && initialReveal > initialRefresh,
  'legacy icon placeholders must only be revealed after initial Lucide conversion');
const spriteFailure = script.indexOf("}).catch(function (error) {", initialReveal);
const fallbackReveal = script.indexOf("document.documentElement.classList.remove('tm-icons-pending');", spriteFailure);
assert.ok(spriteFailure > initialReveal && fallbackReveal > spriteFailure,
  'Bootstrap fallback icons must become visible if the Lucide sprite fails');


const faviconSvgPath = 'favicon/favicon.svg';
assert.ok(fs.existsSync(path.join(root, faviconSvgPath)), 'the canonical site mark must exist');
assert.match(index, /<img class="maintenance-brand-mark" src="favicon\/favicon\.svg" alt="" aria-hidden="true" width="32" height="32">/,
  'maintenance branding must use the exact canonical favicon artwork rather than a standalone text glyph');
assert.match(index, /<div class="result-stamp-mark"><img src="favicon\/favicon\.svg" alt="" aria-hidden="true" width="40" height="40"><\/div>/,
  'the fortune result card must use the exact canonical favicon artwork rather than a separately redrawn seal');
assert.match(index, /\.maintenance-brand-mark\s*\{[^}]*width:32px;[^}]*height:32px;/s,
  'maintenance favicon must have a deliberate compact size');
assert.match(index, /\.result-stamp-mark img\s*\{[^}]*width:\s*100%;[^}]*height:\s*100%;/s,
  'fortune result favicon must fill its responsive mark container');
assert.doesNotMatch(index, /<span class="maintenance-brand-mark"[^>]*>天<\/span>/,
  'maintenance must not retain the text-only substitute for the site mark');
assert.doesNotMatch(index, /result-stamp-mark"><div style="width:22px;height:22px;[^>]*>天<\/div>/,
  'fortune result must not retain the separately drawn red-square/white-kanji mark');

const faviconBlockStart = index.indexOf('<!-- Favicon: declare before blocking inline scripts');
const firstInlineScript = index.indexOf('<script>');
assert.ok(faviconBlockStart > 0 && faviconBlockStart < firstInlineScript,
  'favicon links must be declared before any blocking inline script to prevent an initial fallback icon flash');
const faviconBlock = index.slice(faviconBlockStart, index.indexOf('</head>', faviconBlockStart));
for (const iconPath of [
  'favicon/favicon.svg',
  'favicon/favicon-96x96.png',
  'favicon/favicon.ico',
  'favicon/apple-touch-icon.png',
  'favicon/site.webmanifest'
]) {
  assert.ok(faviconBlock.includes(iconPath + '?v=20261229'),
    `favicon URL must be versioned to bypass stale browser favicon cache: ${iconPath}`);
}
assert.equal((index.match(/<!-- Favicon: declare before blocking inline scripts/g) || []).length, 1,
  'the document must have exactly one early favicon declaration block');

assert.match(index, /id="mindset-skip-checkbox" onchange="setMindsetSkipPreference\(this\.checked\)"/,
  'the guide skip preference must update immediately when the checkbox changes');
assert.match(index, /function setMindsetSkipPreference\(shouldSkip\)[\s\S]*?localStorage\.removeItem\('tenmei_mindset_skip'\)/,
  'the guide skip preference must be removable without clearing all site storage');
assert.match(index, /function resetMindsetSkipPreference\(\)[\s\S]*?showView\('omikuji-mindset'\)/,
  'the draw screen must provide a direct way to restore the guide');
assert.match(index, /class="omikuji-draw-v4-show-guide" onclick="resetMindsetSkipPreference\(\)"/,
  'the guide reset action must remain accessible from the draw screen');
assert.match(css, /\.action-card-btn\.btn-fb > img\.tm-brand-mark--facebook\s*\{[^}]*width:\s*40px !important;[^}]*height:\s*40px !important;[^}]*\}/s,
  'Facebook artwork must override the more-specific generic share-image sizing rule');
console.log(`Icon system regression passed: ${mappings.length} mappings, ${symbolIds.length} SVG symbols, profile compatibility and official brand asset compliance.`);

// Icon migration replaces legacy <i> elements with SVGElement instances.
// SVGElement.className is an SVGAnimatedString (read-only), so update the class attribute.
assert.match(index, /icon\.setAttribute\('class', `bi \$\{copy\.iconClass\}`\)/,
  'member login dialog icon updates must work after the icon system converts <i> to <svg>');
assert.match(index, /arrowIcon\.setAttribute\('class', isHidden \? 'bi bi-chevron-up' : 'bi bi-chevron-down'\)/,
  'home description arrow updates must work after the icon system converts <i> to <svg>');
assert.match(index, /nextIcon\.setAttribute\('class', isLast \? 'bi bi-check2' : 'bi bi-arrow-right'\)/,
  'tutorial next icon updates must work after the icon system converts <i> to <svg>');
assert.doesNotMatch(index, /if \(icon\) icon\.className = `bi \$\{copy\.iconClass\}`/,
  'member login dialog must not assign SVGElement.className');
assert.doesNotMatch(index, /arrowIcon\.className\s*=/,
  'home description toggle must not assign SVGElement.className');
assert.doesNotMatch(index, /icon\.className\s*=\s*isCollapsed \? 'bi bi-chevron-up'/,
  'zodiac ranking toggle must not assign SVGElement.className');
assert.doesNotMatch(index, /nextIcon\.className\s*=/,
  'tutorial navigation must not assign SVGElement.className');
assert.match(index, /icon\.setAttribute\('class', shouldShow \? 'bi bi-eye-slash' : 'bi bi-eye'\)/,
  'password visibility icon updates must work after the icon system converts <i> to <svg>');
assert.match(index, /button\.querySelector\('i\.bi, svg\[data-tm-icon="lucide"\]'\)/,
  'password visibility toggle must find both legacy and converted SVG icons');

assert.match(script, /if \(icon\.tagName\.toLowerCase\(\) === 'svg'\) \{\s*icon\.setAttribute\('class', 'bi ' \+ legacyClass \+ ' tm-nav-group-icon'\);\s*\} else \{\s*icon\.className = 'bi ' \+ legacyClass \+ ' tm-nav-group-icon';\s*\}/,
  'desktop sidebar heading icon updates must use setAttribute for converted SVG elements');
assert.match(script, /else \{\s*icon\.className = 'bi ' \+ legacyClass \+ ' tm-nav-group-icon';\s*\}/,
  'legacy HTML icon elements may use className only in the non-SVG branch');
