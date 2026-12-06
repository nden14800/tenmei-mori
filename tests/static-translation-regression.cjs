#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
const directory = path.join(root, 'assets/data/static-translations');
const manifest = JSON.parse(read('assets/data/static-translations/manifest.json'));
const curated = JSON.parse(read('assets/data/static-translations/curated.json'));
const fallback = JSON.parse(read('assets/data/static-translations/azure-fallback.json'));
const azureGenerator = read('scripts/translate-missing-with-azure.py');
const translationModule = read('assets/js/static-translation.js');
const translationBuilder = read('scripts/build-static-translation-data.py');
const languages = ['en', 'ko', 'zh', 'zh_hant', 'fr', 'de', 'es', 'pt', 'vi', 'id', 'th'];

assert.equal(manifest.generation.mode, 'chatgpt-first-azure-fallback');
assert.equal(manifest.fallbackFile, 'azure-fallback.json');
assert.equal(manifest.curatedFile, 'curated.json');
assert.equal(manifest.curatedGenerationVersion, curated.generationVersion, 'Manifest generation must match the curated dictionary');
assert.equal(manifest.curatedEntryCount, Object.keys(curated.languages.en).length);
assert.deepEqual(manifest.languages, languages);
assert.ok(Number.isInteger(manifest.entryCount) && manifest.entryCount > 0);
assert.deepEqual(Object.keys(curated.languages).sort(), [...languages].sort());

const curatedKeys = Object.keys(curated.languages.en).sort();
assert.equal(curated.entryCount, curatedKeys.length, 'Curated entryCount must match the actual dictionary size');
assert.equal(curatedKeys.length, manifest.curatedEntryCount);
assert.ok(curatedKeys.length <= manifest.entryCount, 'ChatGPT-authored entries cannot exceed the current source inventory');
for (const language of languages) {
  assert.deepEqual(Object.keys(curated.languages[language]).sort(), curatedKeys);
  assert.ok(Object.values(curated.languages[language]).every((value) => typeof value === 'string' && value.trim()), `${language} has an empty ChatGPT translation`);
}

const english = curated.languages.en;
for (const [source, expected] of Object.entries({
  'アクセシビリティ': 'Accessibility',
  'コンテンツ': 'Content',
  '会員登録': 'Sign up',
  '本文へ移動': 'Skip to content',
  '集計中...': 'Calculating…',
  '難航する': 'Encounter difficulties',
  '養生せよ': 'Take care of your health',
})) {
  assert.equal(english[source], expected, `Known English translation error remains: ${source}`);
}
assert.ok(!Object.values(english).includes('Contact Us'));
assert.ok(!Object.values(english).includes('Click here for more information.'));
assert.ok(translationModule.includes('curated.json'));
assert.ok(translationModule.includes('loadCuratedDictionary().then(({ curated, fallback }) =>'));
assert.ok(translationModule.includes('azure_fallback_overlaps_curated_'));
assert.ok(translationModule.includes('...fallbackDictionary, ...curatedDictionary'));
assert.deepEqual(Object.keys(fallback.translations).sort(), [...languages].sort());
for (const language of languages) {
  const overlap = Object.keys(curated.languages[language]).filter((key) => Object.hasOwn(fallback.translations[language], key));
  assert.deepEqual(overlap, [], `${language} Azure fallback must never overlap ChatGPT translations`);
  assert.ok(Object.values(fallback.translations[language]).every((value) => typeof value === 'string' && value.trim()));
}
assert.ok(azureGenerator.includes('AZURE_TRANSLATOR_KEY'));
assert.ok(azureGenerator.includes('Refusing to overwrite existing translation'));
assert.ok(azureGenerator.includes('source not in curated_dict and source not in target_dict'));
assert.ok(!translationModule.includes('legacyTranslations'));
assert.ok(!translationModule.includes('fetch(`/assets/data/static-translations/${language}.json`'));
assert.ok(translationModule.includes('Azure Translatorで事前作成した静的辞書から補います'));
assert.ok(!translationModule.includes('従来の機械翻訳辞書で補完します'));
assert.ok(translationModule.includes('ChatGPT翻訳・Azure翻訳のどちらにも未収録の項目は日本語のまま表示されます'));
assert.ok(translationModule.includes('if (translatedValue !== normalized) translated += 1;'));
assert.ok(translationBuilder.includes('chatgpt-first-azure-fallback'));
assert.ok(translationBuilder.includes('Azure fallback overlaps'));
assert.ok(translationBuilder.includes('azure-fallback.json'));
assert.ok(translationBuilder.includes('ChatGPT-authored entries are never overwritten'));
assert.ok(!translationBuilder.includes('argostranslate'));
assert.ok(!translationBuilder.includes('OpenCC'));
assert.ok(!translationBuilder.includes('translate_mapping'));
assert.ok(translationBuilder.includes('curated.json'));

assert.ok(translationBuilder.includes('USER_FACING_JS'), 'Translation inventory must include user-facing external JavaScript sources.');
assert.ok(translationBuilder.includes('source_fingerprint = fingerprint(sources)'), 'Translation source fingerprint must use the LF-based fingerprint helper.');


// 言語選択ダイアログの説明が、実際の翻訳方式（ChatGPT作成の辞書のみ・未収録は日本語のまま）と食い違わないことを保証する。
const languageDialog = read('index.html').match(/<dialog id="translation-dialog"[\s\S]*?<\/dialog>/)?.[0] || '';
assert.ok(languageDialog, '言語選択ダイアログを抽出できません。');
assert.ok(!/Argos|OpenCC|ローカル翻訳ツール|自動生成し/.test(languageDialog), '言語選択ダイアログに廃止済みの翻訳方式の説明が残っています。');
assert.ok(languageDialog.includes('ChatGPT翻訳を優先'), '言語選択ダイアログにChatGPT優先の説明がありません。');
assert.ok((languageDialog.match(/辞書にない項目は日本語のまま表示/g) || []).length === 2, '言語選択ダイアログに、未収録項目は日本語のまま表示される旨が導入文と注記の両方にありません。');
assert.ok(languageDialog.includes('閲覧中に本文を翻訳APIへ送信しません'), '閲覧中に本文を翻訳APIへ送信しない旨がありません。');

console.log(JSON.stringify({
  status: 'ok',
  languages: languages.length,
  totalKeysPerLanguage: manifest.entryCount,
  chatgptAuthoredKeys: manifest.curatedEntryCount,
  azureFallbackKeys: manifest.fallbackEntryCount,
  fallbackCoverageByLanguage: manifest.fallbackEntryCounts,
  remainingUntranslatedPerLanguage: Object.fromEntries(languages.map((language) => [language, Math.max(0, manifest.entryCount - manifest.curatedEntryCount - (manifest.fallbackEntryCounts?.[language] || 0))])),
  englishGenericFallbacks: 0,
}, null, 2));
