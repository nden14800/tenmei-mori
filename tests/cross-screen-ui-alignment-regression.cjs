'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const html = fs.readFileSync('index.html', 'utf8');

assert.match(html, /id="tenmei-cross-screen-ui-alignment"/, 'shared alignment contract exists');
assert.match(html, /:where\(button, \.btn, input, select, textarea, \[role="button"\]\)/, 'shared controls use a common box model and font');
assert.match(html, /:where\(button, \.btn, \[role="button"\]\) \{[\s\S]*?align-items: center;[\s\S]*?justify-content: center;/, 'buttons center their contents on both axes');
assert.match(html, /min-height: 44px;/, 'site controls share a minimum touch height');
assert.match(html, /:where\(h1, h2, h3, h4\) \{ text-wrap: balance;/, 'headings use balanced wrapping');
const fullscreenOptions = html.match(/fullscreenControlOptions:\s*\{([^}]*)\}/);
assert.ok(fullscreenOptions, 'fullscreen plugin options exist');
assert.doesNotMatch(fullscreenOptions[1], /content\s*:/, 'fullscreen plugin keeps its native icon content');
assert.equal((html.match(/fullscreenControl:\s*true/g) || []).length, 1, 'only one fullscreen control is registered in the map options');
assert.match(html, /Control\.FullScreen\.min\.css/, 'official fullscreen plugin stylesheet is loaded');
assert.doesNotMatch(html, /leaflet-control-zoom-fullscreen[^}]*\.tm-icon-svg|leaflet-control-zoom-fullscreen[^}]*bi-arrows-fullscreen/, 'custom fullscreen icon styling is not layered over the plugin');
console.log('Cross-screen UI alignment and native map fullscreen regression checks passed.');
