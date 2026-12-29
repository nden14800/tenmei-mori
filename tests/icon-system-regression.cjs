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

const mapBlock = script.match(/var ICON_MAP = Object\.freeze\(\{([\s\S]*?)\n  \}\);/);
assert.ok(mapBlock, 'ICON_MAP must exist');
const mappings = [...mapBlock[1].matchAll(/'(bi-[^']+)'\s*:\s*'([^']+)'/g)];
assert.ok(mappings.length >= 200, 'expected broad Bootstrap compatibility coverage');

const symbolIds = [...sprite.matchAll(/<symbol id="tm-icon-([^"]+)"/g)].map((match) => match[1]);
assert.ok(symbolIds.length >= 160, 'expected the initial Lucide symbol set');
assert.equal(new Set(symbolIds).size, symbolIds.length, 'sprite symbol IDs must be unique');
for (const [, target] of mappings) {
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
assert.match(script, /new MutationObserver/, 'dynamic icon content must be observed');
assert.match(script, /element\.closest\('\.stick-icon'\)/, 'the sacred fortune-stick mark must remain untouched');
assert.match(css, /prefers-reduced-motion/);
assert.match(license, /ISC License/);

console.log(`Icon system regression passed: ${mappings.length} mappings, ${symbolIds.length} SVG symbols.`);
