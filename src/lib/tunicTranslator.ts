import { dictionary as cmuDictionary } from 'cmu-pronouncing-dictionary';
import { RuneMap, RuneSegment } from '../components/RuneGlyph';

// -------------------------------------------------------------------------
// Tunic phonetic translator (TypeScript port of src/lib/translator.py)
//
// Tunic is a phonetic script. Each glyph is a single rune that combines an
// optional consonant (drawn with the INNER lines) and an optional vowel
// (drawn with the OUTER lines). When a vowel is spoken *before* its paired
// consonant, the glyph is read in reverse, which the game marks with a small
// circle at the bottom of the rune.
//
// This module converts English text -> phonemes -> stacked Tunic glyphs.
// It is fully client-side and dependency-free so it works offline.
// -------------------------------------------------------------------------

export type PhonemeType = 'C' | 'V';

export const PHONEME_TYPES: Record<string, PhonemeType> = {
  // Consonants
  B: 'C', CH: 'C', D: 'C', DH: 'C', F: 'C', G: 'C', HH: 'C',
  JH: 'C', K: 'C', L: 'C', M: 'C', N: 'C', NG: 'C', P: 'C',
  R: 'C', S: 'C', SH: 'C', T: 'C', TH: 'C', V: 'C', W: 'C',
  Y: 'C', Z: 'C', ZH: 'C',
  // Vowels
  AA: 'V', AE: 'V', AH: 'V', AO: 'V', AW: 'V', AY: 'V', EH: 'V',
  ER: 'V', EY: 'V', IH: 'V', IY: 'V', OW: 'V', OY: 'V', UH: 'V',
  UW: 'V', YUW: 'V',
};

export const PHONEME_TO_RUNE_KEY: Record<string, string> = {
  // Vowels
  AA: 'ar',   // father / car
  AE: 'aaa',  // bad
  AH: 'uh',   // cup / schwa
  AO: 'or',   // door / law
  AW: 'ow',   // now
  AY: 'eye',  // fly
  EH: 'eh',   // bed
  ER: 'er',   // her
  EY: 'ay',   // day
  IH: 'ih',   // sit
  IY: 'ee',   // see
  OW: 'oh',   // go
  OY: 'oy',   // boy
  UH: 'oo',   // should
  UW: 'uu',   // blue
  // Consonants
  B: 'b',
  CH: 'ch',
  D: 'd',
  DH: 'th_also', // this
  F: 'f',
  G: 'g',
  HH: 'h',
  JH: 'j',
  K: 'k',
  L: 'l',
  M: 'm',
  N: 'n',
  NG: 'ng',
  P: 'p',
  R: 'r',
  S: 's',
  SH: 'sh',
  T: 't',
  TH: 'th',      // thin
  V: 'v',
  W: 'w',
  Y: 'y',
  Z: 'z',
  ZH: 'sh',      // no dedicated glyph closest is "sh"
};

export interface TunicGlyph {
  consonant: string | null;
  vowel: string | null;
  invert: boolean;
}

// Manual overrides. The CMU dictionary below covers ~134k words, so this is
// only for words CMU lacks or ones you want to pronounce differently
// (e.g. game-specific terms). Add entries as CMU phonemes.
const WORD_DICTIONARY: Record<string, string[]> = {
  // e.g. tunic: ['T', 'UW', 'N', 'IH', 'K'],
};

function parseCmuEntry(entry: string): string[] {
  return entry
    .trim()
    .split(/\s+/)
    .map((ph) => ph.replace(/\d/g, ''))
    .filter(Boolean);
}

export function englishToPhonemes(word: string): string[] {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return [];

  // Local overrides
  if (WORD_DICTIONARY[clean]) return WORD_DICTIONARY[clean];

  const cmuEntry = cmuDictionary[clean];
  if (cmuEntry) return parseCmuEntry(cmuEntry);

  return [];
}

export function buildTunicGlyphs(phonemes: string[]): TunicGlyph[] {
  const glyphs: TunicGlyph[] = [];
  let i = 0;

  while (i < phonemes.length) {
    const currentPh = phonemes[i];
    const currentType = PHONEME_TYPES[currentPh];

    const nextPh = i + 1 < phonemes.length ? phonemes[i + 1] : null;
    const nextType = nextPh ? PHONEME_TYPES[nextPh] : null;

    if (currentType === 'C' && nextType === 'V') {
      // C + V
      glyphs.push({ consonant: currentPh, vowel: nextPh, invert: false });
      i += 2;
    } else if (currentType === 'V' && nextType === 'C') {
      // V + C (inverted)
      glyphs.push({ consonant: nextPh, vowel: currentPh, invert: true });
      i += 2;
    } else if (currentType === 'C') {
      glyphs.push({ consonant: currentPh, vowel: null, invert: false });
      i += 1;
    } else if (currentType === 'V') {
      glyphs.push({ consonant: null, vowel: currentPh, invert: false });
      i += 1;
    } else {
      i += 1;
    }
  }

  return glyphs;
}

export function glyphToSegments(glyph: TunicGlyph): RuneSegment[] {
  const segments: RuneSegment[] = [];

  if (glyph.consonant) {
    const key = PHONEME_TO_RUNE_KEY[glyph.consonant];
    const consonantSegments = key ? RuneMap[key] : undefined;
    if (consonantSegments) segments.push(...consonantSegments);
  }

  if (glyph.vowel) {
    const key = PHONEME_TO_RUNE_KEY[glyph.vowel];
    const vowelSegments = key ? RuneMap[key] : undefined;
    if (vowelSegments) segments.push(...vowelSegments);
  }

  if (glyph.invert) {
    segments.push('circle-bottom');
  }

  return Array.from(new Set(segments));
}

export interface TranslatedWord {
  word: string;
  phonemes: string[];
  glyphs: Array<{ segments: RuneSegment[]; glyph: TunicGlyph }>;
}

export function translateToTunic(input: string): TranslatedWord[] {
  const words = input.split(/\s+/).filter(Boolean);

  return words.map((word) => {
    const phonemes = englishToPhonemes(word);
    const glyphs = buildTunicGlyphs(phonemes).map((glyph) => ({
      glyph,
      segments: glyphToSegments(glyph),
    }));
    return { word, phonemes, glyphs };
  });
}
