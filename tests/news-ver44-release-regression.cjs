const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
const article = html.match(/\{\s*id: 92,[\s\S]*?\n\},\n\n\{\s*id: 91,/)?.[0] || '';

assert(article, '最新の社務所だより ID92 を抽出できません。');
[
  '【機能改善・安定化】Ver.4.4',
  'date: "2026/12/06"',
  '内容を15項目にまとめています',
  '公開FAQを22項目',
  'Instagram・TikTok・Bluesky',
  '日本語を含む11言語',
  'leaflet-gesture-handling 1.2.2',
  'プライバシーポリシーを第38版',
  '最終的に実施しない可能性もあります',
  '現行バージョンの表記は<strong>Ver.4.4</strong>',
].forEach((value) => assert(article.includes(value), 'ID92に必要な内容がありません: ' + value));

assert(html.includes('<strong>Ver. 4.4</strong>'), 'ホームの現行バージョン表記が更新されていません。');
assert(html.includes("onclick=\"openVerDetail('v44')\""), '更新の軌跡にVer.4.4がありません。');
assert(html.includes("v44: {") && html.includes("ver: 'Ver. 4.4'"), 'Ver.4.4の詳細データがありません。');
assert(html.includes("id: 91,"), '前号ID91が保持されていません。');
assert(html.indexOf('id: 92,') < html.indexOf('id: 91,'), '最新記事が先頭にありません。');

console.log('Ver.4.4・社務所だよりID92の回帰テストに合格しました。');
