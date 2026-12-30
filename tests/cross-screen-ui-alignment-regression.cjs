'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const html = fs.readFileSync('index.html', 'utf8');

assert.match(html, /id="tenmei-cross-screen-ui-alignment"/, 'shared alignment contract exists');
assert.match(html, /:where\(button, input, select, textarea, \[role="button"\]\)/, 'shared controls use a common box model and font');
assert.match(html, /:where\(button, \[role="button"\]\) \{ line-height: 1\.45;/, 'button text line-height is normalized');
assert.match(html, /:where\(\.view-section\) :is\(h1, h2, h3, h4\) \{ text-wrap: balance;/, 'headings use balanced wrapping');
assert.match(html, /fullscreenControlOptions: \{[\s\S]*?content: '<i class="bi bi-arrows-fullscreen"[\s\S]*?bi-fullscreen-exit/, 'fullscreen plugin uses explicit Lucide enter and exit icons');
assert.equal((html.match(/fullscreenControl:\s*true/g) || []).length, 1, 'only one fullscreen control is registered in the map options');
assert.match(html, /leaflet-control-zoom-fullscreen\.leaflet-fullscreen-on > i:nth-child\(2\) \{ display: inline-flex;/, 'exit state shows only the exit icon');
assert.match(html, /leaflet-control-zoom-fullscreen > i:nth-child\(2\) \{ display: none;/, 'default state hides the exit icon');
console.log('Cross-screen UI alignment and map fullscreen regression checks passed.');
