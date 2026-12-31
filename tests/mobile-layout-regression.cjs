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
assert.match(mobileResponsive, /\\.login-lock-container,[\\s\\S]*?position: fixed !important/, 'member and visitor gates stay above the fixed mobile tabs');
assert.match(mobileResponsive, /safe-area-inset-bottom, 0px\\)\\) 0 !important/, 'gate overlay reserves the mobile navigation and safe area');
assert.match(mobileResponsive, /#view-auth \\.auth-journey-panel[\\s\\S]*?border-top: 2px solid var\\(--tm-gold\\)/, 'passport issue screen retains the current paper treatment on mobile');
assert.match(mobileResponsive, /#view-news \\.news-bulletin-card,[\\s\\S]*?#view-column \\.column-library-card[\\s\\S]*?grid-template-columns: minmax\\(0, 1fr\\)/, 'news and column lists reflow into one column');
assert.match(mobileResponsive, /#view-result #result-capture-container[\\s\\S]*?#view-result \\.result-card-outer/, 'fortune slip fits narrow mobile widths');
assert.match(mobileResponsive, /#view-result:not\\(\\.printing\\) \\.result-v4-action-group \\.unified-result-grid/, 'result actions use a bounded mobile grid');
assert.match(mobileResponsive, /#view-settings \\.howto-guide-settings-grid/, 'settings grids reflow on mobile');
assert.match(mobileResponsive, /#site-footer \\.footer-v5-nav/, 'footer content can shrink and wrap');
assert.match(mobileResponsive, /#view-site-history \\.tmh-events li/, 'site-history event rows reflow on mobile');
assert.match(mobileResponsive, /\\.member-login-primary[\\s\\S]*?white-space: normal/, 'login and visitor-name actions can wrap on narrow screens');

console.log('Mobile responsive regression checks passed.');
