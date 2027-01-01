#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
const directory = path.join(root, 'assets/data/static-translations');
const manifest = JSON.parse(read('assets/data/static-translations/manifest.json'));
const languages = ['en', 'ko', 'zh', 'zh_hant', 'fr', 'de', 'es', 'pt', 'vi', 'id', 'th'];
const curatedByLanguage = Object.fromEntries(languages.map((language) => [
  language,
  JSON.parse(read(`assets/data/static-translations/curated.${language}.json`)),
]));
const curated = curatedByLanguage.en;
const translationModule = read('assets/js/static-translation.js');
const translationBuilder = read('scripts/build-static-translation-data.py');

assert.equal(manifest.generation.mode, 'chatgpt-authored-only');
assert.deepEqual(manifest.curatedFiles, Object.fromEntries(languages.map((language) => [language, `curated.${language}.json`])));
assert.equal(manifest.curatedGenerationVersion, curated.generationVersion, 'Manifest generation must match the curated dictionary');
assert.equal(manifest.curatedEntryCount, Object.keys(curated.entries).length);
assert.deepEqual(manifest.languages, languages);
assert.ok(Number.isInteger(manifest.entryCount) && manifest.entryCount > 0);
for (const language of languages) assert.equal(curatedByLanguage[language].language, language);

const curatedKeys = Object.keys(curated.entries).sort();
assert.equal(curated.entryCount, curatedKeys.length, 'Curated entryCount must match the actual dictionary size');
assert.equal(curatedKeys.length, manifest.curatedEntryCount);
assert.ok(curatedKeys.length <= manifest.entryCount, 'ChatGPT-authored entries cannot exceed the current source inventory');
for (const language of languages) {
  assert.deepEqual(Object.keys(curatedByLanguage[language].entries).sort(), curatedKeys);
  assert.equal(curatedByLanguage[language].entryCount, curatedKeys.length);
  assert.equal(curatedByLanguage[language].generationVersion, curated.generationVersion);
  assert.ok(Object.values(curatedByLanguage[language].entries).every((value) => typeof value === 'string' && value.trim()), `${language} has an empty ChatGPT translation`);
}

const english = curated.entries;
for (const [source, expected] of Object.entries({
  'アクセシビリティ': 'Accessibility',
  '会員登録': 'Sign up',
  '本文へ移動': 'Skip to content',
  '集計中...': 'Calculating…',
  '難航する': 'Encounter difficulties',
  '養生せよ': 'Take care of your health',
})) {
  if (source in english) assert.equal(english[source], expected, `Known English translation error remains: ${source}`);
}
assert.ok(!Object.values(english).includes('Contact Us'));
assert.ok(!Object.values(english).includes('Click here for more information.'));
assert.ok(translationModule.includes("curated.' + language + '.json"));
assert.ok(translationModule.includes('loadCuratedDictionary(language).then((curated) =>'));
assert.ok(!translationModule.includes('legacyTranslations'));
assert.ok(!translationModule.includes('fetch(`/assets/data/static-translations/${language}.json`'));
assert.ok(translationModule.includes('まだ翻訳が用意されていない項目は'));
assert.ok(!translationModule.includes('従来の機械翻訳辞書で補完します'));
assert.ok(translationModule.includes('ChatGPT作成の翻訳がない項目は日本語のまま表示されます'));
assert.ok(translationModule.includes('if (translatedValue !== normalized) translated += 1;'));
assert.ok(translationBuilder.includes('chatgpt-authored-only'));
assert.ok(translationBuilder.includes('Only reviewed ChatGPT-authored entries'));
assert.ok(!translationBuilder.includes('argostranslate'));
assert.ok(!translationBuilder.includes('OpenCC'));
assert.ok(!translationBuilder.includes('translate_mapping'));
assert.ok(translationBuilder.includes('curated.{language}.json'));

assert.ok(translationBuilder.includes('USER_FACING_JS'), 'Translation inventory must include user-facing external JavaScript sources.');
assert.ok(translationBuilder.includes('source_fingerprint = fingerprint(sources)'), 'Translation source fingerprint must use the LF-based fingerprint helper.');


// 言語選択ダイアログの説明が、実際の翻訳方式（ChatGPT作成の辞書のみ・未収録は日本語のまま）と食い違わないことを保証する。
const languageDialog = read('index.html').match(/<dialog id="translation-dialog"[\s\S]*?<\/dialog>/)?.[0] || '';
assert.ok(languageDialog, '言語選択ダイアログを抽出できません。');
assert.ok(!/Argos|OpenCC|ローカル翻訳ツール|自動生成し/.test(languageDialog), '言語選択ダイアログに廃止済みの翻訳方式の説明が残っています。');
assert.ok(languageDialog.includes('ChatGPTを用いて作成した翻訳'), '言語選択ダイアログにChatGPT作成の翻訳辞書である旨がありません。');
assert.ok((languageDialog.match(/辞書にない項目は日本語のまま表示/g) || []).length === 2, '言語選択ダイアログに、未収録項目は日本語のまま表示される旨が導入文と注記の両方にありません。');
assert.ok(languageDialog.includes('本文は翻訳APIへ送信しません'), '言語選択ダイアログに本文を翻訳APIへ送信しない旨がありません。');

console.log(JSON.stringify({
  status: 'ok',
  languages: languages.length,
  totalKeysPerLanguage: manifest.entryCount,
  chatgptOnlyKeys: manifest.curatedEntryCount,
  chatgptOnlyCoveragePercent: Number((manifest.curatedEntryCount / manifest.entryCount * 100).toFixed(1)),
  untranslatedKeysPerLanguage: manifest.entryCount - manifest.curatedEntryCount,
  englishGenericFallbacks: 0,
}, null, 2));
