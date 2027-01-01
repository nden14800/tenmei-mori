(function(){
    'use strict';
    var root=document.getElementById('anniversary-countdown');
    if(!root||root.dataset.initialized==='true')return;
    root.dataset.initialized='true';
    var message=document.getElementById('anniversary-countdown-message');
    var timer=document.getElementById('anniversary-countdown-timer');
    var heading=document.getElementById('anniversary-countdown-title');
    var label=document.getElementById('anniversary-countdown-timezone');
    var fields={
        days:document.getElementById('anniversary-days'),
        hours:document.getElementById('anniversary-hours'),
        minutes:document.getElementById('anniversary-minutes'),
        seconds:document.getElementById('anniversary-seconds')
    };
    // 社務所だよりID2の正式公開日時: 2026-01-02 16:00 JST。
    // 日本時間の毎年1月2日16:00を周年到達時刻とする（JSTは通年UTC+09:00）。
    var JST_OFFSET=9*60*60*1000;
    var FIRST_RELEASE_YEAR=2026;
    function getTimeZone(){
        try{
            return window.TenmeiTime&&typeof window.TenmeiTime.getTimeZone==='function'
                ?window.TenmeiTime.getTimeZone()
                :Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
        }catch(error){return 'UTC';}
    }
    function getOffsetLabel(timeZone,now){
        try{
            var parts=new Intl.DateTimeFormat('en-US',{timeZone:timeZone,timeZoneName:'longOffset'}).formatToParts(now);
            var zonePart=parts.find(function(part){return part.type==='timeZoneName';});
            if(zonePart&&zonePart.value){
                var offset=zonePart.value.replace(/^GMT/,'UTC');
                return offset==='UTC'?'UTC+00:00':offset;
            }
        }catch(error){}
        return 'UTC';
    }
    function pad(value){return String(value).padStart(2,'0');}
    function update(timestamp){
        var now=typeof timestamp==='number'?timestamp:Date.now();
        var jstDate=new Date(now+JST_OFFSET);
        var jstYear=jstDate.getUTCFullYear();
        var thisYearAnniversary=Date.UTC(jstYear,0,2,7,0,0,0);
        var thisYearWindowEnd=Date.UTC(jstYear,0,3,15,0,0,0); // 1月4日00:00 JST
        var isAnniversaryPeriod=now>=thisYearAnniversary&&now<thisYearWindowEnd;
        var anniversaryYear=isAnniversaryPeriod?jstYear:(now<thisYearAnniversary?jstYear:jstYear+1);
        var anniversaryAt=Date.UTC(anniversaryYear,0,2,7,0,0,0);
        var visibleFrom=Date.UTC(anniversaryYear-1,11,25,15,0,0,0); // 前年12月26日00:00 JST
        var visibleUntil=Date.UTC(anniversaryYear,0,3,15,0,0,0); // 1月4日00:00 JST
        if(now<visibleFrom||now>=visibleUntil){root.hidden=true;return;}
        root.hidden=false;
        // 新年挨拶・新年カウントダウンと重なる期間は周年表示へ統合し、二重表示しない。
        var newYearRoot=document.getElementById('new-year-countdown');
        if(newYearRoot)newYearRoot.hidden=true;
        var timeZone=getTimeZone();
        if(label)label.textContent='タイムゾーン：'+timeZone+'（'+getOffsetLabel(timeZone,new Date(now))+'）';
        var anniversaryNumber=anniversaryYear-FIRST_RELEASE_YEAR;
        if(isAnniversaryPeriod){
            timer.hidden=true;
            heading.textContent='正式公開'+anniversaryNumber+'周年を迎えました';
            message.textContent=anniversaryYear+'年1月2日、正式公開から'+anniversaryNumber+'年。';
            root.setAttribute('aria-label','天命乃杜の正式公開'+anniversaryNumber+'周年');
            return;
        }
        timer.hidden=false;
        heading.textContent='正式公開'+anniversaryNumber+'周年まで';
        var jstMonth=jstDate.getUTCMonth()+1,jstDay=jstDate.getUTCDate();
        message.textContent=((jstMonth===1&&(jstDay===1||jstDay===2))?'あけましておめでとうございます。':'')+anniversaryYear+'年1月2日 16:00（日本時間）';
        root.setAttribute('aria-label','天命乃杜の正式公開'+anniversaryNumber+'周年カウントダウン');
        var totalSeconds=Math.max(0,Math.floor((anniversaryAt-now)/1000));
        var values={
            days:Math.floor(totalSeconds/86400),
            hours:Math.floor(totalSeconds%86400/3600),
            minutes:Math.floor(totalSeconds%3600/60),
            seconds:totalSeconds%60
        };
        Object.keys(fields).forEach(function(key){
            if(fields[key])fields[key].textContent=key==='days'?String(values[key]):pad(values[key]);
        });
    }
    var countdownClock=window.TenmeiCountdownClock;
    function refreshCountdowns(){
        if(countdownClock&&typeof countdownClock.refresh==='function')countdownClock.refresh();
        else update(Date.now());
    }
    if(countdownClock&&typeof countdownClock.subscribe==='function')countdownClock.subscribe(update);
    else {
        update(Date.now());
        (function scheduleAlignedUpdate(){
            window.setTimeout(function(){update(Date.now());scheduleAlignedUpdate();},Math.max(1,1000-(Date.now()%1000)));
        })();
    }
    window.addEventListener('tenmei:timezone-changed',refreshCountdowns);
    document.addEventListener('visibilitychange',function(){if(!document.hidden)refreshCountdowns();});
})();