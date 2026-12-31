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
    // ID2「運勢・天命乃杜」を公開いたしました。」の公開日時: 2026-01-02 16:00 JST.
    // 1周年の到達時刻は2027-01-02 16:00 JST (= 2027-01-02T07:00:00Z).
    var anniversaryAt=Date.parse('2027-01-02T07:00:00.000Z');
    var visibleFrom=Date.parse('2026-12-25T15:00:00.000Z'); // 2026-12-26 00:00 JST
    var visibleUntil=Date.parse('2027-01-04T15:00:00.000Z'); // 2027-01-05 00:00 JST
    function getTimeZone(){
        try{
            return window.TenmeiTime&&typeof window.TenmeiTime.getTimeZone==='function'
                ?window.TenmeiTime.getTimeZone()
                :Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
        }catch(error){return 'UTC';}
    }
    function updateTimeZoneLabel(timeZone,now){
        if(!label)return;
        var offset='UTC';
        try{
            var parts=new Intl.DateTimeFormat('en-US',{timeZone:timeZone,timeZoneName:'longOffset'}).formatToParts(now);
            var zonePart=parts.find(function(part){return part.type==='timeZoneName';});
            if(zonePart&&zonePart.value){
                offset=zonePart.value.replace(/^GMT/,'UTC');
                if(offset==='UTC')offset='UTC+00:00';
            }
        }catch(error){}
        label.textContent='表示タイムゾーン：'+timeZone+'（'+offset+'）';
    }
    function pad(value){return String(value).padStart(2,'0');}
    function update(){
        var now=Date.now();
        if(now<visibleFrom||now>=visibleUntil){root.hidden=true;return;}
        root.hidden=false;
        var timeZone=getTimeZone();
        updateTimeZoneLabel(timeZone,new Date(now));
        if(now>=anniversaryAt){
            timer.hidden=true;
            heading.textContent='天命乃杜は、正式公開から1周年を迎えました。';
            message.textContent='2026年1月2日の正式公開から、1年が経ちました。いつもご利用ありがとうございます。';
            root.setAttribute('aria-label','天命乃杜の正式公開1周年');
            return;
        }
        timer.hidden=false;
        heading.textContent='正式公開1周年まで、あと少し。';
        message.textContent='2027年1月2日16:00（日本時間）に、正式公開から1周年を迎えます。';
        root.setAttribute('aria-label','天命乃杜の正式公開1周年カウントダウン');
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
    update();
    window.setInterval(update,1000);
    window.addEventListener('tenmei:timezone-changed',update);
    document.addEventListener('visibilitychange',function(){if(!document.hidden)update();});
})();
