'use strict';

// Run while checked out at the exact commit shown in the browser when the
// screenshot was captured, before committing the new screenshot.
// Example: node scripts/history/update-shot-source.cjs shimen main
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const era = process.argv[2] || 'shimen';
const kind = process.argv[3] || 'main';
const allowedEras = ['kaisei', 'bento', 'wamodern', 'seihitsu', 'keizoku', 'shimen'];
const allowedKinds = ['main', 'sub'];
if (!allowedEras.includes(era) || !allowedKinds.includes(kind)) {
    throw new Error('Usage: node scripts/history/update-shot-source.cjs <era> <main|sub>');
}

const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const committedAt = execFileSync('git', ['show', '-s', '--format=%cI', sha], { encoding: 'utf8' }).trim();
const outputPath = path.resolve(__dirname, '../../assets/history/shot-sources-' + era + '.js');
let sources = {};
if (fs.existsSync(outputPath)) {
    const existing = fs.readFileSync(outputPath, 'utf8');
    const marker = 'window.__tmHistoryShotSources.' + era + ' = ';
    const start = existing.indexOf(marker);
    if (start >= 0) {
        const jsonStart = start + marker.length;
        const jsonEnd = existing.indexOf(';', jsonStart);
        if (jsonEnd >= 0) sources = JSON.parse(existing.slice(jsonStart, jsonEnd));
    }
}
sources[kind] = { sha, committedAt };
const newline = String.fromCharCode(10);
const output = [
    'window.__tmHistoryShotSources = window.__tmHistoryShotSources || {};',
    'window.__tmHistoryShotSources.' + era + ' = ' + JSON.stringify(sources, null, 4) + ';',
    ''
].join(newline);
fs.writeFileSync(outputPath, output, 'utf8');
process.stdout.write('Recorded ' + era + ':' + kind + ' source ' + sha.slice(0, 8) + ' (' + committedAt + ')' + newline);
