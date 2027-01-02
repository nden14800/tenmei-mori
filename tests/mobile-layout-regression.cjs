'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html', 'utf8');
const css = html.slice(html.indexOf('/* Mobile-first hardening · 2026-12 */'), html.indexOf('</style>', html.indexOf('/* Mobile-first hardening · 2026-12 */')));
assert.ok(css.includes('@media (max-width:760px)'), 'phone layout breakpoint is present');
// 段階2: モバイルのsafe-areaと下部タブ分の余白は土台ブロック（.tm-mobile-tabs等）で担う。
assert.ok(html.includes('padding-bottom: env(safe-area-inset-bottom'), 'safe-area support is present');
assert.ok(css.includes('min-height:48px'), 'coarse-pointer navigation targets are enlarged');
assert.ok(html.includes('var(--tm-mobile-tab-height)'), 'narrow-screen content width accounts for the bottom tabs');
assert.ok(css.includes('prefers-reduced-motion:reduce'), 'reduced-motion preference is respected');
assert.ok(html.includes('name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover"'), 'viewport meta with viewport-fit=cover is present');
// mobile-responsive.css は削除済み（2027-01-02）。output.css の @import 残存404を防ぎ、
// レスポンシブ規則は index.html 側にあることを検査する。
const outputCss = fs.readFileSync('output.css', 'utf8');
assert.ok(!outputCss.includes('mobile-responsive.css'), 'output.css must not import the deleted mobile-responsive.css');
assert.ok(html.includes('.login-lock-container'), 'member and visitor gates remain present');
assert.ok(html.includes('.news-bulletin-card') && html.includes('.column-library-card'), 'news and column lists remain present');
assert.ok(html.includes('#result-capture-container'), 'fortune slip container remains present');
assert.ok(html.includes('.howto-guide-settings-grid'), 'settings grids remain present');
assert.ok(html.includes('.footer-v5-nav'), 'footer navigation remains present');
assert.ok(html.includes('.tmh-events'), 'site-history event rows remain present');
assert.ok(html.includes('.member-login-primary'), 'login actions remain present');

console.log('Mobile responsive regression checks passed.');
