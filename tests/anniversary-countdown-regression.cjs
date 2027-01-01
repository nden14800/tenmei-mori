'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=fs.readFileSync(path.join(__dirname,'..','assets/js/anniversary-countdown.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'..','assets/css/anniversary-countdown.css'),'utf8');

assert.equal((html.match(/id="anniversary-countdown"/g)||[]).length,1,'周年カウントダウンはホームに1つだけ配置してください。');
assert.match(html,/assets\/css\/anniversary-countdown\.css/);
assert.match(html,/assets\/js\/anniversary-countdown\.js/);
assert.match(html,/class="home-v4-section-card anniversary-countdown"/);
assert.match(html,/home-v4-section-head anniversary-countdown__head/);
assert.match(html,/id="new-year-countdown"/,'既存の新年カウントダウンを保持してください。');
assert.match(css,/var\(--tm-font-heading\)/);
assert.match(css,/var\(--tm-font-body\)/);
assert.match(css,/var\(--tm-border\)/);
assert.match(css,/font-size:14px/);
assert.match(css,/padding:16px 0!important/,'周年セクションをコンパクトにしてください。');
assert.match(css,/grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
assert.doesNotMatch(css,/linear-gradient|radial-gradient|box-shadow|backdrop-filter/);
assert.match(js,/FIRST_RELEASE_YEAR=2026/);
assert.match(js,/Date\.UTC\(anniversaryYear,0,2,7,0,0,0\)/,'毎年1月2日16:00 JSTの到達時刻を算出してください。');
assert.doesNotMatch(js,/2027-01-02T07:00:00\.000Z/,'2027年だけの固定日時にしないでください。');
assert.match(js,/Date\.now\(\)/);
assert.match(js,/tenmei:timezone-changed/);
assert.match(js,/visibilitychange/);
assert.match(js,/timeZoneName:'longOffset'/);
assert.match(js,/countdownClock\.subscribe\(update\)/,'周年カウントダウンは共通クロックに登録してください。');
assert.doesNotMatch(js,/window\.setInterval\(update,1000\)/,'独立したsetIntervalを残さないでください。');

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
        document:{hidden:false,getElementById(id){return elements[id]||null;},addEventListener(){}},
        window:{TenmeiTime:{getTimeZone(){return timeZone;}},TenmeiCountdownClock:{subscribe(listener){listener(FixedDate.now());return function(){};},refresh(){}},setInterval(){},addEventListener(){}}
    };
    vm.runInNewContext(js,sandbox);
    return elements;
}
const firstBefore=runAt('Asia/Tokyo','2027-01-02T06:59:58.000Z');
assert.equal(firstBefore['anniversary-countdown'].hidden,false);
assert.equal(firstBefore['anniversary-countdown-timer'].hidden,false);
assert.equal(firstBefore['anniversary-countdown-title'].textContent,'正式公開1周年まで');
assert.equal(firstBefore['anniversary-seconds'].textContent,'02');
assert.equal(firstBefore['anniversary-countdown-timezone'].textContent,'タイムゾーン：Asia/Tokyo（UTC+09:00）');
const newYork=runAt('America/New_York','2027-01-02T06:59:58.000Z');
assert.equal(newYork['anniversary-seconds'].textContent,'02','選択タイムゾーンが違っても周年到達瞬間は変えないでください。');
assert.equal(newYork['anniversary-countdown-timezone'].textContent,'タイムゾーン：America/New_York（UTC-05:00）');
const firstReached=runAt('Asia/Tokyo','2027-01-02T07:00:00.000Z');
assert.equal(firstReached['anniversary-countdown-timer'].hidden,true);
assert.equal(firstReached['anniversary-countdown-title'].textContent,'正式公開1周年を迎えました');
const secondBefore=runAt('Asia/Tokyo','2028-01-02T06:59:58.000Z');
assert.equal(secondBefore['anniversary-countdown-title'].textContent,'正式公開2周年まで');
assert.equal(secondBefore['anniversary-seconds'].textContent,'02');
const secondReached=runAt('Asia/Tokyo','2028-01-02T07:00:00.000Z');
assert.equal(secondReached['anniversary-countdown-title'].textContent,'正式公開2周年を迎えました');
const beforeWindow=runAt('Asia/Tokyo','2027-12-25T14:59:59.000Z');
assert.equal(beforeWindow['anniversary-countdown'].hidden,true);
const afterWindow=runAt('Asia/Tokyo','2028-01-03T15:00:00.000Z');
assert.equal(afterWindow['anniversary-countdown'].hidden,true);
const december=runAt('Asia/Tokyo','2026-12-31T03:00:00.000Z');
assert.equal(december['anniversary-countdown'].hidden,false);
assert.equal(december['anniversary-countdown-title'].textContent,'正式公開1周年まで');
process.stdout.write('Anniversary countdown regression: PASS\n');
