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
const mobileResponsive = fs.readFileSync('mobile-responsive.css', 'utf8');
const outputCss = fs.readFileSync('output.css', 'utf8');
assert.ok(outputCss.includes('@import url("./mobile-responsive.css")'), 'page-specific mobile corrections are loaded');
assert.ok(mobileResponsive.includes('.login-lock-container,') && mobileResponsive.includes('position: absolute !important'), 'member and visitor gates remain anchored to their section on mobile');
assert.ok(mobileResponsive.includes('z-index: calc(var(--tm-z-mobile-sheet, 1199) - 1) !important;'), 'mobile tabs and category sheets render above lock gates');
assert.ok(!mobileResponsive.includes('position: fixed !important;\\n    inset: 0 0 calc(var(--tm-mobile-tab-height'), 'lock gates do not follow mobile viewport scrolling');
assert.ok(mobileResponsive.includes('#view-auth .auth-journey-panel') && mobileResponsive.includes('border-top: 2px solid var(--tm-gold) !important;'), 'passport issue screen retains the current paper treatment on mobile');
assert.ok(mobileResponsive.includes('#view-news .news-bulletin-card,') && mobileResponsive.includes('#view-column .column-library-card') && mobileResponsive.includes('grid-template-columns: minmax(0, 1fr);'), 'news and column lists reflow into one column');
assert.ok(mobileResponsive.includes('#view-result #result-capture-container') && mobileResponsive.includes('#view-result .result-card-outer'), 'fortune slip fits narrow mobile widths');
assert.ok(mobileResponsive.includes('#view-result:not(.printing) .result-v4-action-group .unified-result-grid'), 'result actions use a bounded mobile grid');
assert.ok(mobileResponsive.includes('#view-settings .howto-guide-settings-grid'), 'settings grids reflow on mobile');
assert.ok(mobileResponsive.includes('#site-footer .footer-v5-nav'), 'footer content can shrink and wrap');
assert.ok(mobileResponsive.includes('#view-site-history .tmh-events li'), 'site-history event rows reflow on mobile');
assert.ok(mobileResponsive.includes('.member-login-primary,') && mobileResponsive.includes('white-space: normal;'), 'login and visitor-name actions can wrap on narrow screens');

console.log('Mobile responsive regression checks passed.');
