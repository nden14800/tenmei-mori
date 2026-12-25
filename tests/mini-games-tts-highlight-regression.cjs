const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.resolve(__dirname,'..','index.html'),'utf8');
// 2026-12-25: 旧assets/js/tenmei-site-tts.js（段落ハイライト読み上げ）は現行に無く、
// AGENTS.mdで「TTS（読み上げ）は再実装しない」と決定済み。現行のsite-speech-reader.jsは
// 全ページ共通の隠し広告演出（tenmei-ad-easter-egg.js）の読み込みだけを担うため、
// 読み上げが勝手に復活していないことと、広告演出の読み込み契約を検査する。
const speech=fs.readFileSync(path.resolve(__dirname,'..','assets/js/site-speech-reader.js'),'utf8');
const games=fs.readFileSync(path.resolve(__dirname,'..','assets/js/tenmei-mini-games.js'),'utf8');

assert(html.includes('<script src="assets/js/site-speech-reader.js"></script>'), '共通スクリプトが読み込まれていません。');
assert(speech.includes("adScript.src = '/assets/js/tenmei-ad-easter-egg.js'"), '隠し広告演出の読み込みがありません。');
assert(speech.includes("adScript.dataset.tenmeiMockAds = 'true'"), '隠し広告演出の二重読み込み防止印がありません。');
assert(!speech.includes('SpeechSynthesisUtterance') && !html.includes('SpeechSynthesisUtterance'), '読み上げ（TTS）が決定に反して復活しています。');
assert(!html.includes('tenmei-article-audio'), '旧読み上げUIの参照が残っています。');

assert(html.includes("minigame:  ['🎮','杜のミニゲーム'"), '隠し機能の合言葉が登録されていません。');
assert(html.includes("if (key==='minigame')"), '合言葉からミニゲームを起動できません。');
assert(html.includes('window.TenmeiMiniGames.close()'), '隠し機能一括終了からミニゲームを閉じられません。');
assert(html.includes('assets/js/tenmei-mini-games.js'), 'ミニゲームJSが読み込まれていません。');
// 2026-12-25: 旧イベントカレンダーの絞り込み（data-event-*）は現行に無く、
// カレンダーは12星座の30日吉日カレンダー（createCardHTML）が担うため現行契約で検査する。
assert(html.includes('function createCardHTML(data)'), '12星座カード生成がありません。');
assert(html.includes('data.calendar.map((d, index) => {'), '吉日カレンダーの日付セル生成がありません。');
assert(html.includes("if (d.isToday) cellClass += ' is-today';"), '吉日カレンダーの今日表示がありません。');
assert(!html.includes('data-event-status'), '廃止済みイベント絞り込みの参照が残っています。');

['記憶の札','灯籠の道','鈴の反射'].forEach(name=>assert(games.includes(name),'ゲームがありません: '+name));
['memoryStart','puzzleStart','reactionStart','saveBest','localStorage','aria-modal','data-memory','data-puzzle','data-reaction'].forEach(n=>assert(games.includes(n),'ゲーム機能が不足: '+n));
assert(games.includes('window.TenmeiMiniGames={open,close}'), 'ミニゲーム起動APIがありません。');
assert(games.includes('prefers-reduced-motion:reduce'), '動きを抑える設定に対応していません。');
// 共通選択欄の意匠はindex.html側の共通規則が担う（旧TTS専用上書きの再発防止）。
assert(html.includes('.tenmei-choice__trigger'), '共通選択欄のトリガースタイルがありません。');
assert(!speech.includes('html.dark'), '共通スクリプトに専用のダークモード上書きが残っています。');
console.log('Mini games / speech-reader contract regression checks passed.');
