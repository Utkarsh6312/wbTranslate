# Bangla Roman ↔ Hinglish Converter

Offline-first static web app that converts between Bengali script, Roman Bengali, and everyday Hinglish without any backend, API key, or network dependency after the site assets load.

## Why it is fully local

- All conversion logic runs in the browser.
- There is no backend, auth, database, or telemetry.
- No external AI, translation, or analytics APIs are used.
- History, custom phrases, custom words, and UI preferences are stored only in `localStorage`.

## Supported conversion modes

1. Bengali script → Roman Bengali
2. Bengali script → Hinglish
3. Roman Bengali → Hinglish
4. Hinglish → Roman Bengali

The converter auto-detects:

- Bengali script
- Roman Bengali
- Hinglish

If the signal is mixed or weak, the UI shows a low-confidence hint and lets the user override the input type manually.

## Conversion strategy

The engine is intentionally practical and lightweight:

1. Language detection with weighted lexical signals
2. Normalization of spacing, punctuation, and spelling variants
3. Bengali script transliteration to practical Roman Bengali
4. Phrase-first replacement with longest-match-first behavior
5. Regex-based grammar templates for common conversational forms
6. Word-level fallback dictionary
7. Cleanup and style shaping

This is not a general-purpose machine translation engine. It is a rule-based and phrase-based local converter optimized for conversational usage.

## Transliteration scheme

The Bengali script to Roman Bengali layer uses a practical everyday scheme instead of an academic one.

- `আ` / `া` -> `a`
- `অ` -> `o`
- `ই`, `ঈ`, `ি`, `ী` -> `i`
- `উ`, `ঊ`, `ু`, `ূ` -> `u`
- `এ` / `ে` -> `e`
- `ঐ` / `ৈ` -> `oi`
- `ও` / `ো` -> `o`
- `ঔ` / `ৌ` -> `ou`
- `চ` -> `ch`
- `ছ` -> `chh`
- `শ`, `ষ` -> `sh`
- `ফ` -> `f`
- `য` -> `j`
- `য়`, `য়` -> `y`

Practical rules used by the engine:

- Internal consonant clusters usually keep an `o` sound where everyday Roman Bengali expects it.
- High-frequency spoken words are overridden explicitly when raw character-by-character transliteration would look awkward.
- Common clusters and nasal combinations are normalized toward familiar spellings.

Examples:

- `আমি` -> `ami`
- `বাংলা` -> `bangla`
- `তুমি কোথায় যাচ্ছো` -> `tumi kothay jaccho`
- `প্রশ্ন` -> `proshno`
- `সংবাদ` -> `shongbad`
- `দুঃখ` -> `dukkho`

## Example conversions

| Input | Output mode | Output |
| --- | --- | --- |
| `আমি ভালো আছি` | Roman Bengali | `ami bhalo achi` |
| `আমি বাড়ি যাচ্ছি` | Hinglish | `main ghar ja raha hoon` |
| `ami tomake bhalobashi` | Hinglish | `main tumse pyaar karta hoon` |
| `main theek hoon` | Roman Bengali | `ami bhalo achi` |
| `tum kya kar rahe ho` | Roman Bengali | `tumi ki korcho` |

## MVP feature set

- Privacy badge: `100% local • no upload • no API key`
- Output styles: `Natural`, `Literal`, `Casual`
- Hinglish gender preference: `Neutral`, `Male`, `Female`
- Optional helper panels:
  - detected language
  - normalized input
  - intermediate Roman Bengali
  - confidence / rule summary
- Strict phrase-first mode toggle
- Custom dictionary priority toggle
- Local custom words and phrases
- Import/export custom dictionary JSON
- Recent conversion history with reuse, delete, and clear all
- Seed example chips for quick demos

## Project structure

```text
public/
  favicon.svg
src/
  app/
  components/
  data/
  engine/
  hooks/
  styles/
  tests/
  utils/
```

Key data files:

- `src/data/bnChars.json`
- `src/data/bnSpecialCases.json`
- `src/data/romanBnWordsToHinglish.json`
- `src/data/hinglishWordsToRomanBn.json`
- `src/data/romanBnPhrasesToHinglish.json`
- `src/data/hinglishPhrasesToRomanBn.json`
- `src/data/normalizationVariants.json`
- `src/data/grammarPatterns.json`
- `src/data/seedExamples.json`

## Development setup

Requirements:

- Node.js 20+
- npm 10+

Install:

```bash
npm install
```

Run locally:

```bash
npm run dev
```

## Test, lint, and build

```bash
npm run test:run
npm run lint
npm run build
```

Optional watch mode:

```bash
npm run test
```

## Deploying to GitHub Pages

This app is configured as a static Vite site.

### Automatic deployment

Use the included GitHub Actions workflow in `.github/workflows/deploy.yml`.

It:

1. Installs dependencies
2. Builds the app
3. Uploads `dist/`
4. Deploys to GitHub Pages

The Vite `base` path is derived automatically in GitHub Actions from `GITHUB_REPOSITORY`.

### Manual deployment

If you deploy under a custom subpath, set `VITE_BASE_PATH` before building:

```bash
VITE_BASE_PATH=/your-repo-name/ npm run build
```

Then publish the contents of `dist/`.

## Custom dictionary JSON format

The UI supports importing and exporting this shape:

```json
{
  "words": [
    { "id": "word_1", "source": "ami", "target": "main" }
  ],
  "phrases": [
    { "id": "phrase_1", "source": "ami tomake bhalobashi", "target": "main tumse pyaar karta hoon" }
  ]
}
```

Record-style imports are also accepted:

```json
{
  "words": {
    "ami": "main"
  },
  "phrases": {
    "ami bhalo achi": "main theek hoon"
  }
}
```

## Extending the dictionaries

To improve local coverage:

- Add more entries to the JSON files under `src/data/`
- Add more regex templates to `src/data/grammarPatterns.json`
- Add custom local overrides through the UI

The architecture is intentionally modular so later you can add:

- Roman Bengali → Bengali script
- local ONNX inference
- browser extension packaging
- PWA caching
- downloadable dictionary packs

## Limitations

- Bengali-to-Hinglish output is practical, not linguistically complete.
- Bengali often omits gender while Hinglish/Hindi often needs it, so gendered output is heuristic.
- Transliteration uses a consistent practical scheme, not an academic standard.
- Mixed-language text and informal spellings can reduce confidence.
- Literary, idiomatic, and context-heavy translation will still be imperfect.

## Seed coverage

The MVP ships with seeded offline data:

- 150+ Roman Bengali → Hinglish word mappings
- 150+ Hinglish → Roman Bengali word mappings
- 100+ phrase pairs in each direction
- 20+ normalization variants
- Bengali character and conjunct mappings for practical transliteration

## Disclaimer

This project is a practical local converter for conversational Bangla / Hinglish usage. It does not claim perfect translation quality and should not be presented as a full literary or professional translation system.
