'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const headEnd = html.indexOf('</head>');
const styleStart = html.indexOf('<style id="new-year-countdown-styles">');
const styleEnd = html.indexOf('</style>', styleStart);
const sectionStart = html.indexOf('<section id="new-year-countdown"');
const sectionEnd = html.indexOf('</section>', sectionStart);
const controllerStart = html.indexOf('<script id="new-year-countdown-controller">');
const controllerEnd = html.indexOf('</script>', controllerStart);

assert.ok(styleStart >= 0 && styleStart < headEnd, '新年カウントダウンCSSは初回描画前にhead内で読み込まれる必要があります。');
assert.ok(sectionStart >= 0 && sectionEnd > sectionStart, '新年カウントダウンのセクションがありません。');
assert.ok(controllerStart >= 0 && controllerEnd > controllerStart, '新年カウントダウンの制御スクリプトがありません。');

const section = html.slice(sectionStart, sectionEnd);
const styles = html.slice(styleStart, styleEnd);
const controller = html.slice(controllerStart, controllerEnd);

assert.match(section, /class="home-v4-section-card new-year-countdown"/, 'V5ホームと同じ紙面セクション構造を使ってください。');
assert.match(section, /class="home-v4-section-head new-year-countdown__head"/, 'V5ホーム共通の見出し構造を使ってください。');
assert.match(section, /class="home-v4-section-note"/, '時刻の補助表示はV5ホームの補助文字スタイルを使ってください。');
assert.match(section, /id="new-year-countdown-timer"/, 'カウントダウン表示がありません。');
assert.doesNotMatch(section, /new-year-countdown__eyebrow|new-year-countdown__footnote/, '新規の英字飾りや独立した極小注記を追加しないでください。');

assert.match(styles, /var\(--tm-font-heading\)/, '数字はV5の見出し書体トークンを使ってください。');
assert.match(styles, /var\(--tm-font-body\)/, '本文はV5の本文書体トークンを使ってください。');
assert.match(styles, /var\(--tm-border\)/, '区切りはV5の罫線トークンを使ってください。');
assert.match(styles, /font-size:14px/, '補助文字は14px以上にしてください。');
assert.match(styles, /font-size:17px/, '説明文はV5本文サイズ17pxにしてください。');
assert.match(styles, /@media\(max-width:768px\)/, 'モバイル用の2列表示が必要です。');
assert.doesNotMatch(styles, /linear-gradient|radial-gradient|box-shadow|border-radius|::before|backdrop-filter/, 'カード風グラデーション・影・円形装飾を使わず紙面意匠にしてください。');
assert.ok(styles.startsWith('<style id="new-year-countdown-styles">'), '新年カウントダウンのCSSブロックが正しくありません。');

assert.match(controller, /window\.TenmeiTime&&typeof window\.TenmeiTime\.getTimeZone==='function'/, 'サイト共通の選択タイムゾーンを参照してください。');
assert.match(controller, /new Intl\.DateTimeFormat\('en-US',\{timeZone:timeZone/, '選択されたIANAタイムゾーンで日時を分解してください。');
assert.match(controller, /function startOfLocalYear\(year\)/, '選択タイムゾーンの1月1日午前0時を算出してください。');
assert.match(controller, /tenmei:timezone-changed/, '設定変更時にカウントダウンを即時更新してください。');
assert.doesNotMatch(controller, /Asia\/Tokyo|Date\.UTC\([^;]+-9\*60\*60\*1000/, '日本時間固定の計算を残さないでください。');
assert.match(controller, /date\.month===12&&date\.day>=26&&date\.day<=31/, '12月26〜31日の表示条件を維持してください。');
assert.match(controller, /date\.month===1&&date\.day>=1&&date\.day<=3/, '1月1〜3日の挨拶表示を維持してください。');
assert.match(controller, /window\.setInterval\(update,1000\)/, '1秒ごとの更新を維持してください。');
assert.doesNotMatch(controller, /new-year-countdown__eyebrow/, '削除した英字飾りへの参照を残さないでください。');
assert.match(html, /id="countdown-overlay"/, '既存のおみくじ用カウントダウンを変更しないでください。');

new Function(controller.slice(controller.indexOf('>') + 1));
process.stdout.write('New Year countdown Ver.5 paper UI regression: PASS\n');
