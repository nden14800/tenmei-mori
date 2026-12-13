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
assert.ok(html.includes('name="viewport" content="width=device-width, initial-scale=1.0"'), 'viewport meta is present');
console.log('Mobile responsive regression checks passed.');
