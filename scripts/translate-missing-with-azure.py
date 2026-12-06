#!/usr/bin/env python3
"""Fill only missing static translations with Azure Translator.

Required environment variables: AZURE_TRANSLATOR_KEY.
Optional: AZURE_TRANSLATOR_REGION, AZURE_TRANSLATOR_ENDPOINT.
The script never modifies curated.json and resumes from azure-fallback.json.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

BUILDER_PATH = Path(__file__).with_name("build-static-translation-data.py")
SPEC = importlib.util.spec_from_file_location("translation_builder", BUILDER_PATH)
if SPEC is None or SPEC.loader is None:
    raise RuntimeError("Unable to load static translation source extractor")
BUILDER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(BUILDER)
LANGUAGES = BUILDER.LANGUAGES
OUTPUT_DIR = BUILDER.OUTPUT_DIR
source_strings = BUILDER.source_strings

TARGETS = {
    "en": "en", "ko": "ko", "zh": "zh-Hans", "zh_hant": "zh-Hant",
    "fr": "fr", "de": "de", "es": "es", "pt": "pt-BR",
    "vi": "vi", "id": "id", "th": "th",
}
BATCH_ITEMS = 80
MAX_BATCH_CHARS = 45000
ENDPOINT = os.getenv("AZURE_TRANSLATOR_ENDPOINT", "https://api.cognitive.microsofttranslator.com").rstrip("/")


def batches(items):
    batch, size = [], 0
    for item in items:
        length = len(item)
        if batch and (len(batch) >= BATCH_ITEMS or size + length > MAX_BATCH_CHARS):
            yield batch
            batch, size = [], 0
        batch.append(item)
        size += length
    if batch:
        yield batch


def translate_batch(texts, target, key, region):
    query = urllib.parse.urlencode({"api-version": "3.0", "from": "ja", "to": target})
    url = f"{ENDPOINT}/translate?{query}"
    headers = {
        "Ocp-Apim-Subscription-Key": key,
        "Content-Type": "application/json; charset=UTF-8",
    }
    if region:
        headers["Ocp-Apim-Subscription-Region"] = region
    payload = json.dumps([{"text": value} for value in texts], ensure_ascii=False).encode("utf-8")
    request = urllib.request.Request(url, data=payload, headers=headers, method="POST")
    for attempt in range(5):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                data = json.loads(response.read().decode("utf-8"))
            if len(data) != len(texts):
                raise RuntimeError("Azure returned a different number of translations than inputs")
            results = []
            for item in data:
                translations = item.get("translations") or []
                value = translations[0].get("text", "").strip() if translations else ""
                if not value:
                    raise RuntimeError("Azure returned an empty translation")
                results.append(value)
            return results
        except urllib.error.HTTPError as error:
            detail = error.read().decode("utf-8", errors="replace")[:1000]
            if error.code not in (429, 500, 502, 503, 504) or attempt == 4:
                raise RuntimeError(f"Azure Translator HTTP {error.code}: {detail}") from error
            time.sleep(min(2 ** attempt, 16))
        except (urllib.error.URLError, TimeoutError):
            if attempt == 4:
                raise
            time.sleep(min(2 ** attempt, 16))


def save(data, path):
    temporary = path.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true", help="Show missing entries and estimated character usage without calling Azure")
    args = parser.parse_args()
    key = os.getenv("AZURE_TRANSLATOR_KEY", "").strip()
    if not args.dry_run and not key:
        raise SystemExit("Set AZURE_TRANSLATOR_KEY in your environment; never commit it.")
    region = os.getenv("AZURE_TRANSLATOR_REGION", "").strip()
    curated_path = OUTPUT_DIR / "curated.json"
    fallback_path = OUTPUT_DIR / "azure-fallback.json"
    curated = json.loads(curated_path.read_text(encoding="utf-8"))
    fallback = json.loads(fallback_path.read_text(encoding="utf-8"))
    sources = source_strings()
    curated_languages = curated["languages"]
    fallback_languages = fallback["translations"]
    total_added = 0

    for language in LANGUAGES:
        curated_dict = curated_languages[language]
        target_dict = fallback_languages.setdefault(language, {})
        overlap = set(curated_dict) & set(target_dict)
        if overlap:
            raise RuntimeError(f"{language}: fallback overlaps {len(overlap)} ChatGPT-authored keys; refusing to overwrite")
        missing = [source for source in sources if source not in curated_dict and source not in target_dict]
        missing_chars = sum(len(value) for value in missing)
        print(f"{language}: {len(missing)} missing entries; {missing_chars:,} source characters", flush=True)
        if args.dry_run:
            total_added += len(missing)
            continue
        for batch in batches(missing):
            translated = translate_batch(batch, TARGETS[language], key, region)
            for source, value in zip(batch, translated):
                if source in curated_dict or source in target_dict:
                    raise RuntimeError(f"Refusing to overwrite existing translation: {language}/{source}")
                target_dict[source] = value
            save(fallback, fallback_path)
            total_added += len(batch)
            print(f"  saved {len(target_dict)} {language} fallback entries", flush=True)

    if args.dry_run:
        print(json.dumps({"status": "dry-run", "missingEntriesAcrossLanguages": total_added,
                          "estimatedSourceCharactersAcrossLanguages": sum(
                              sum(len(source) for source in sources
                                  if source not in curated_languages[lang]
                                  and source not in fallback_languages[lang])
                              for lang in LANGUAGES)},
                         ensure_ascii=False, indent=2))
        return
    fallback["entryCount"] = sum(len(values) for values in fallback_languages.values())
    save(fallback, fallback_path)
    print(json.dumps({"status": "ok", "addedTranslationsAcrossLanguages": total_added,
                      "fallbackEntriesByLanguage": {lang: len(fallback_languages[lang]) for lang in LANGUAGES}},
                     ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
