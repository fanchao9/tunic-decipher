# Tunic Decipher

A Next.js app for reading and translating the Tunic instruction manual.

Live at **https://tunic-decipher.vercel.app**

## Features

- **Manual**: browse the manual as two-page spreads, from the front cover through pages 1–54 to the back cover. Turn pages with the arrows or the `A` and `D` keys.
- **Collected pages**: pages start hidden behind a "MISSING" overlay, like in the game. Use the Table of Contents to mark pages as collected. Progress and the translations toggle are saved in the browser.
- **Translation boxes**: English translations drawn over the runes on each page, toggled with "Toggle Runic Translations".
- **Alphabet**: every rune with the sound it represents.
- **Translate**: type English and see it written in Tunic runes, using the CMU Pronouncing Dictionary for pronunciation.

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

| Path | Purpose |
|---|---|
| `src/app/page.tsx` | Server component. Preloads the first spreads' images so they start downloading before JavaScript runs. |
| `src/components/ManualApp.tsx` | The interactive app: tabs, manual viewer, alphabet and translator. |
| `src/components/ManualPageEditor.tsx` | One manual page: image, translation boxes and the "MISSING" overlay. |
| `src/components/ManualPageToc.tsx` | Table of Contents modal for marking pages as collected. |
| `src/components/useSpreadPreload.ts` | Loads the neighbouring spreads in the background so page turns are instant. |
| `src/components/useStoredState.ts` | State that is saved to `localStorage`. |
| `src/components/RuneGlyph.tsx` | Draws a rune from its line segments, and maps each sound to its segments. |
| `src/lib/manualPages.tsx` | Page data: image paths and translation boxes. |
| `src/lib/manualSpreads.ts` | Groups pages into spreads. |
| `src/lib/tunicTranslator.ts` | English → phonemes → Tunic glyphs. |

## Editing the manual

Page images live in `public/manual-pages` as `manual-fc.webp`, `manual-1.webp` to `manual-54.webp`, and `manual-bc.webp`.

Translation boxes are set per page in `src/lib/manualPages.tsx`:

```ts
{ id: 'p2-card2', x: 30, y: 64, englishText: 'Praying', maxWidth: 22 }
```

`x` and `y` are the box centre as a percentage of the page width and height. `maxWidth` is also a percentage, and `fontSize` (optional) is in `rem`.

If you replace an image but keep its filename, delete the `.next` folder and restart the dev server. Next.js caches resized images by URL and will keep serving the old one otherwise.

## Deployment

Deployed on Vercel at the URL above. To redeploy, connect the repository to Vercel and use the standard Next.js deployment workflow.
