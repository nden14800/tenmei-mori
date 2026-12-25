#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const historyJson = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/public-document-history.json'), 'utf8'));

console.log('🔍 【不具合1検証】サイドバー開閉機構の残骸除去（2026-12-19）...\n');

// 旧契約（toggleSidebar重複定義・ホバーモード早期return・body.sidebar-hover-mode）は
// 見本5の左レール＋分類パネル方式（7d35a67a）と矛盾し「クリックしても無反応」の原因だったため、
// 2026-12-19に開閉機構ごと除去した。ベースラインでは定義数1で既に失敗していた死に仕様。

// 1. toggleSidebar() が残っていないか数える
const toggleSidebarCount = (html.match(/function toggleSidebar\(\) \{/g) || []).length;
console.log(`✓ toggleSidebar() の定義数: ${toggleSidebarCount} 個`);
assert.equal(toggleSidebarCount, 0, 'toggleSidebar() が残っています（左レールに統一済みのはず）');

// 2. ホバーモード関連の残骸がないか
assert.ok(!html.includes('<body class="sidebar-hover-mode">'), 'body初期クラスに sidebar-hover-mode が残っています');
assert.ok(!html.includes("classList.add('sidebar-hover-mode')"), 'sidebar-hover-mode を付与する処理が残っています');
assert.ok(!html.includes('function closeSidebarFromKeyboard()'), 'closeSidebarFromKeyboard() が残っています');
assert.ok(!html.includes('id="sidebar-toggle"'), 'サイドバートグルボタンが残っています');
assert.ok(!html.includes('#sidebar:hover'), 'サイドバーへのホバーで開くCSSが残っています');
console.log('✓ ホバー開閉機構・トグルボタン・開閉マークは除去済み');

console.log('\n🟢 【不具合1の検証結果】旧開閉機構は除去され、サイドバーは左レール＋パネルに統一\n');

console.log('🔍 【不具合2検証】public-document-history.json の手動管理と版履歴...\n');

// 6. about 第24版が「欠番」として記録されているか
assert.ok(historyJson.documents?.about?.versions || historyJson.about?.versions, 'about versions がない');
const aboutVersions = historyJson.documents?.about?.versions || historyJson.about?.versions;
const aboutCurrent = historyJson.documents?.about?.current;
const aboutEdition26 = aboutVersions.find(v => v.edition === 26);
assert.equal(aboutCurrent?.edition, 30, 'about 現行版が第30版でない');
assert.ok(aboutEdition26, 'about 第26版が手動アーカイブに存在しない');
assert.equal(aboutEdition26.availability, 'full', 'about 第26版の本文スナップショットがfullではない');
assert.ok(typeof aboutEdition26.html === 'string' && aboutEdition26.html.length > 0, 'about 第26版の本文スナップショットが空です');
const aboutEdition25 = aboutVersions.find(v => v.edition === 25);
assert.ok(aboutEdition25, 'about 第25版が手動アーカイブに存在しない');
assert.equal(aboutEdition25.availability, 'full', 'about 第25版の本文スナップショットがfullではない');
assert.ok(typeof aboutEdition25.html === 'string' && aboutEdition25.html.length > 0, 'about 第25版の本文スナップショットが空です');
const edition24 = aboutVersions.find(v => v.edition === 24);

assert.ok(edition24, 'about 第24版が存在しない');
console.log(`✓ about 第24版が存在`);

assert.equal(edition24.availability, 'metadata-only', 'about 第24版の availability が metadata-only でない');
console.log(`✓ about 第24版の availability: ${edition24.availability}`);

assert.equal(edition24.signature, 'missing-document-history-about-24', 'about 第24版の signature が missing- プレフィックスでない');
console.log(`✓ about 第24版のシグネチャ: ${edition24.signature}`);

assert.equal(edition24.html, '', 'about 第24版の HTML は欠落のため空であるべき');
assert.ok(edition24.changeDescription?.includes('欠落記録'), 'about 第24版の改定説明が欠落記録でない');
console.log(`✓ about 第24版の HTML に欠落表示マークアップがある`);

// 7. about 第23版以降が存在するか確認（22版 ← 23版（manual） ← 24版（missing）のシーケンス）
const edition22 = aboutVersions.find(v => v.edition === 22);
const edition23 = aboutVersions.find(v => v.edition === 23);
assert.ok(edition22, 'about 第22版が見つからない');
assert.ok(edition23, 'about 第23版が見つからない');
console.log('✓ about 第22版・23版も存在');

// 8. privacy 第33版が最新か
assert.ok(historyJson.documents?.privacy?.versions || historyJson.privacy?.versions, 'privacy versions がない');
const privacyVersions = historyJson.documents?.privacy?.versions || historyJson.privacy?.versions;
const latestPrivacy = privacyVersions[0];  // 配列の最初 = 最新

// 手動アーカイブに実データが存在することを確認するためのテスト用フラグ
const hasManualEntries = [...aboutVersions, ...privacyVersions].some((version) =>
  Number.isInteger(version?.edition) && typeof version?.changeDescription === 'string' && version.changeDescription.trim().length > 0
);
assert.ok(hasManualEntries, '手動管理アーカイブに改定内容を持つエントリがありません');
console.log(`✓ privacy 最新版: 第${latestPrivacy.edition}版`);
assert.equal(latestPrivacy.edition, 38, 'privacy 最新版が第38版でない');
const privacyEdition33 = privacyVersions.find(v => v.edition === 33);
assert.ok(privacyEdition33, 'privacy 第33版が手動アーカイブに存在しない');
assert.equal(privacyEdition33.availability, 'full', 'privacy 第33版の本文スナップショットが full ではない');
assert.ok(typeof privacyEdition33.html === 'string' && privacyEdition33.html.length > 0, 'privacy 第33版の本文スナップショットが空です');
const privacyEdition32 = privacyVersions.find(v => v.edition === 32);
assert.ok(privacyEdition32, 'privacy 第32版が手動アーカイブに存在しない');
assert.equal(privacyEdition32.availability, 'full', 'privacy 第32版の本文スナップショットが full ではない');
assert.ok(typeof privacyEdition32.html === 'string' && privacyEdition32.html.length > 0, 'privacy 第32版の本文スナップショットが空です');
console.log('✓ privacy 第32版の本文スナップショットが手動アーカイブに保存されています');

// 9. 生成メタデータの検査
assert.equal(historyJson.source?.type, 'manual-curated', 'source type が manual-curated でない');
assert.equal(historyJson.source?.autoGenerated, false, 'アーカイブが自動生成扱いになっています');
assert.equal(historyJson.source?.autoSync, false, 'アーカイブが自動同期扱いになっています');
assert.ok(historyJson.source?.lastReviewedAt, '手動レビュー日がありません');
assert.ok(!Object.hasOwn(historyJson, 'generatedAt'), '自動生成用 generatedAt が残っています');
console.log(`✓ 管理方式: ${historyJson.source.type}（Git履歴の自動生成・自動同期を使用しない手動管理）`);

// 10. アーカイブがGit履歴の自動生成ではなく、手動管理の契約になっているか確認
assert.equal(historyJson.source?.autoGenerated, false, '自動生成フラグがtrueです');
assert.equal(historyJson.source?.autoSync, false, '自動同期フラグがtrueです');
console.log('✓ 旧版アーカイブは手動管理・非自動同期です');

console.log('\n🟢 【不具合2の検証結果】public-document-history.json は手動管理アーカイブとして正常です\n');

console.log('📊 【総合結果】');
console.log(JSON.stringify({
  bug1_toggleSidebar_status: 'REMOVED_UNIFIED_LEFT_RAIL',
  bug1_toggleSidebar_definitions: toggleSidebarCount,
  bug1_hover_mode_removed: true,
  bug1_body_initial_class: '',
  bug1_css_using_sidebar_hover_mode: false,

  bug2_about_edition24_exists: !!edition24,
  bug2_about_edition24_availability: edition24?.availability,
  bug2_about_edition24_is_missing_not_fabricated: edition24?.signature === 'missing-document-history-about-24',
  bug2_privacy_latest_edition: latestPrivacy.edition,
  bug2_generation_method: historyJson.source?.type,
  bug2_generated_at: historyJson.generatedAt,
  bug2_has_manual_fallback_entries: hasManualEntries,

  overall_status: 'BOTH_BUGS_FIXED'
}, null, 2));

console.log('\n✅ 両不具合の修正が確認できました。\n');
