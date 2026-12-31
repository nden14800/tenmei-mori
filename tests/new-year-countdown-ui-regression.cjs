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
assert.match(section, /id="new-year-countdown-timezone"/, 'タイムゾーン表示を動的に更新できる要素が必要です。');
assert.doesNotMatch(section, /日本時間（JST）/, '固定の日本時間ラベルを残さないでください。');
assert.match(section, /id="new-year-countdown-timer"/, 'カウントダウン表示がありません。');
assert.doesNotMatch(section, /new-year-countdown__eyebrow|new-year-countdown__footnote/, '新規の英字飾りや独立した極小注記を追加しないでください。');

assert.match(styles, /var\(--tm-font-heading\)/, '数字はV5の見出し書体トークンを使ってください。');
assert.match(styles, /var\(--tm-font-body\)/, '本文はV5の本文書体トークンを使ってください。');
assert.match(styles, /var\(--tm-border\)/, '区切りはV5の罫線トークンを使ってください。');
assert.match(styles, /font-size:13px/, 'コンパクト化した補助文字は13px以上にしてください。');
assert.match(styles, /font-size:16px/, '説明文はコンパクト化したV5本文サイズ16pxにしてください。');
assert.match(styles, /@media\(max-width:768px\)/, 'モバイル用の2列表示が必要です。');
assert.doesNotMatch(styles, /linear-gradient|radial-gradient|box-shadow|border-radius|::before|backdrop-filter/, 'カード風グラデーション・影・円形装飾を使わず紙面意匠にしてください。');
assert.ok(styles.startsWith('<style id="new-year-countdown-styles">'), '新年カウントダウンのCSSブロックが正しくありません。');

assert.match(controller, /window\.TenmeiTime&&typeof window\.TenmeiTime\.getTimeZone==='function'/, 'サイト共通の選択タイムゾーンを参照してください。');
assert.match(controller, /new Intl\.DateTimeFormat\('en-US',\{timeZone:timeZone/, '選択されたIANAタイムゾーンで日時を分解してください。');
assert.match(controller, /function startOfLocalYear\(year\)/, '選択タイムゾーンの1月1日午前0時を算出してください。');
assert.match(controller, /tenmei:timezone-changed/, '設定変更時にカウントダウンを即時更新してください。');
assert.match(controller, /function updateTimeZoneLabel\(timeZone,now\)/, '選択タイムゾーン名と現在のUTCオフセットを表示してください。');
assert.match(controller, /timeZoneName:'longOffset'/, 'DSTを含む現在のオフセットをIntlから取得してください。');
assert.doesNotMatch(controller, /Asia\/Tokyo|Date\.UTC\([^;]+-9\*60\*60\*1000/, '日本時間固定の計算を残さないでください。');
assert.match(controller, /date\.month===12&&date\.day>=26&&date\.day<=31/, '12月26〜31日の表示条件を維持してください。');
assert.match(controller, /date\.month===1&&date\.day>=1&&date\.day<=3/, '1月1〜3日の挨拶表示を維持してください。');
assert.match(controller, /countdownClock\.subscribe\(update\)/, '新年カウントダウンは共通クロックに登録してください。');
assert.doesNotMatch(controller, /window\.setInterval\(update,1000\)/, '独立したsetIntervalを残さないでください。');
const anniversaryController = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'anniversary-countdown.js'), 'utf8');
assert.match(anniversaryController, /countdownClock\.subscribe\(update\)/, '周年カウントダウンも同じ共通クロックに登録してください。');
assert.doesNotMatch(anniversaryController, /window\.setInterval\(update,1000\)/, '周年カウントダウンに独立したsetIntervalを残さないでください。');
assert.doesNotMatch(controller, /new-year-countdown__eyebrow/, '削除した英字飾りへの参照を残さないでください。');
assert.match(html, /id="countdown-overlay"/, '既存のおみくじ用カウントダウンを変更しないでください。');

new Function(controller.slice(controller.indexOf('>') + 1));

// Execute the real controller at the same instant in several zones.
const vm = require('node:vm');
function runAt(timeZone, isoInstant) {
    const elements = {
        'new-year-countdown': { dataset: {}, hidden: false, setAttribute(name, value) { this[name] = value; } },
        'new-year-countdown-timezone': { textContent: '' },
        'new-year-countdown-message': { textContent: '' },
        'new-year-countdown-timer': { hidden: false },
        'new-year-countdown-title': { textContent: '' },
        'new-year-days': { textContent: '' },
        'new-year-hours': { textContent: '' },
        'new-year-minutes': { textContent: '' },
        'new-year-seconds': { textContent: '' }
    };
    class FixedDate extends Date {
        constructor(...args) { super(...(args.length ? args : [isoInstant])); }
        static now() { return new Date(isoInstant).getTime(); }
    }
    const sandbox = {
        Date: FixedDate,
        Intl,
        document: {
            hidden: false,
            getElementById(id) { return elements[id] || null; },
            addEventListener() {}
        },
        window: {
            TenmeiTime: { getTimeZone() { return timeZone; } },
            setInterval() {},
            setTimeout() { return 1; },
            clearTimeout() {},
            addEventListener() {}
        }
    };
    vm.runInNewContext(controller.slice(controller.indexOf('>') + 1), sandbox);
    return elements;
}
const tokyo = runAt('Asia/Tokyo', '2026-12-31T15:00:00.000Z');
assert.equal(tokyo['new-year-countdown-timer'].hidden, true, '東京では現地1月1日になった瞬間に挨拶へ切り替えてください。');
assert.equal(tokyo['new-year-countdown-title'].textContent, '新しい一年が、はじまりました。');
assert.equal(tokyo['new-year-countdown-timezone'].textContent, 'タイムゾーン：Asia/Tokyo（UTC+09:00）');
const newYork = runAt('America/New_York', '2026-12-31T15:00:00.000Z');
assert.equal(newYork['new-year-countdown-timer'].hidden, false, 'ニューヨークでは同じ瞬間も12月31日なのでカウントダウンを表示してください。');
assert.equal(newYork['new-year-hours'].textContent, '14', 'ニューヨークの現地新年まで14時間であることを確認してください。');
assert.equal(newYork['new-year-countdown-timezone'].textContent, 'タイムゾーン：America/New_York（UTC-05:00）');
const london = runAt('Europe/London', '2026-12-31T15:00:00.000Z');
assert.equal(london['new-year-hours'].textContent, '09', 'ロンドンの現地新年まで9時間であることを確認してください。');
assert.equal(london['new-year-countdown-timezone'].textContent, 'タイムゾーン：Europe/London（UTC+00:00）');
process.stdout.write('New Year countdown selected-timezone regression: PASS\\n');
