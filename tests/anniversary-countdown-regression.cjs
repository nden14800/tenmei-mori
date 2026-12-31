'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=fs.readFileSync(path.join(__dirname,'..','assets/js/anniversary-countdown.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'..','assets/css/anniversary-countdown.css'),'utf8');

assert.equal((html.match(/id="anniversary-countdown"/g)||[]).length,1,'周年カウントダウンはホームに1つだけ配置してください。');
assert.match(html,/assets\/css\/anniversary-countdown\.css/,'周年カウントダウンCSSを読み込んでください。');
assert.match(html,/assets\/js\/anniversary-countdown\.js/,'周年カウントダウンJSを読み込んでください。');
assert.match(html,/class="home-v4-section-card anniversary-countdown"/,'Ver.5.0のホーム共通セクションを再利用してください。');
assert.match(html,/home-v4-section-head anniversary-countdown__head/,'Ver.5.0の共通見出しを再利用してください。');
assert.match(html,/id="new-year-countdown"/,'既存の新年カウントダウンを保持してください。');
assert.match(css,/var\(--tm-font-heading\)/);
assert.match(css,/var\(--tm-font-body\)/);
assert.match(css,/var\(--tm-border\)/);
assert.match(css,/font-size:14px/);
assert.match(css,/font-size:17px/);
assert.match(css,/@media\(max-width:768px\)/);
assert.doesNotMatch(css,/linear-gradient|radial-gradient|box-shadow|backdrop-filter/,'Ver.5.0にない装飾を追加しないでください。');
assert.match(js,/2027-01-02T07:00:00\.000Z/,'正式公開日時から算出した周年到達時刻を使ってください。');
assert.match(js,/Date\.now\(\)/,'タイマーの遅延に依存せず実時刻との差から計算してください。');
assert.match(js,/tenmei:timezone-changed/);
assert.match(js,/visibilitychange/);
assert.match(js,/timeZoneName:'longOffset'/);

function runAt(timeZone,isoInstant){
    const elements={
        'anniversary-countdown':{dataset:{},hidden:true,setAttribute(name,value){this[name]=value;}},
        'anniversary-countdown-message':{textContent:''},
        'anniversary-countdown-timer':{hidden:false},
        'anniversary-countdown-title':{textContent:''},
        'anniversary-countdown-timezone':{textContent:''},
        'anniversary-days':{textContent:''},
        'anniversary-hours':{textContent:''},
        'anniversary-minutes':{textContent:''},
        'anniversary-seconds':{textContent:''}
    };
    const fixedNow=new Date(isoInstant).getTime();
    class FixedDate extends Date { static now(){return fixedNow;} }
    const sandbox={
        Date:FixedDate,
        Intl,
        document:{
            hidden:false,
            getElementById(id){return elements[id]||null;},
            addEventListener(){}
        },
        window:{
            TenmeiTime:{getTimeZone(){return timeZone;}},
            setInterval(){},
            addEventListener(){}
        }
    };
    vm.runInNewContext(js,sandbox);
    return elements;
}
const tokyo=runAt('Asia/Tokyo','2027-01-02T06:59:58.000Z');
assert.equal(tokyo['anniversary-countdown'].hidden,false);
assert.equal(tokyo['anniversary-countdown-timer'].hidden,false);
assert.equal(tokyo['anniversary-countdown-title'].textContent,'正式公開1周年まで、あと少し。');
assert.equal(tokyo['anniversary-seconds'].textContent,'02');
assert.equal(tokyo['anniversary-countdown-timezone'].textContent,'表示タイムゾーン：Asia/Tokyo（UTC+09:00）');
const newYork=runAt('America/New_York','2027-01-02T06:59:58.000Z');
assert.equal(newYork['anniversary-seconds'].textContent,'02','選択タイムゾーンが違っても周年の到達瞬間は変えないでください。');
assert.equal(newYork['anniversary-countdown-timezone'].textContent,'表示タイムゾーン：America/New_York（UTC-05:00）');
const reached=runAt('Asia/Tokyo','2027-01-02T07:00:00.000Z');
assert.equal(reached['anniversary-countdown-timer'].hidden,true);
assert.match(reached['anniversary-countdown-title'].textContent,/1周年を迎えました/);
const before=runAt('Asia/Tokyo','2026-12-25T14:59:59.000Z');
assert.equal(before['anniversary-countdown'].hidden,true,'表示開始前はセクションを隠してください。');
const after=runAt('Asia/Tokyo','2027-01-04T15:00:00.000Z');
assert.equal(after['anniversary-countdown'].hidden,true,'表示期間終了後はセクションを隠してください。');
process.stdout.write('Anniversary countdown regression: PASS\\n');
