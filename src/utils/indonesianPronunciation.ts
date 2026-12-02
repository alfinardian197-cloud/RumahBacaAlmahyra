// Pure Indonesian EYD letter & syllable pronunciation normalizer for Web Speech API.
// Prevents TTS engines from reading Indonesian letters/syllables with English letter names
// (e.g. "be" -> "bi", "ca" -> "si-ei", "co" -> "si-ou", "do" -> "du", "W" -> "dabelyu").

export type SpeechPronunciationMode = 'id' | 'fallback';

export interface VoiceLike {
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

// Official Ejaan Bahasa Indonesia (EYD) pronunciation for A-Z
export const INDONESIAN_LETTER_SPEECH: Record<
  string,
  { id: string; fallback: string; displaySpelling: string }
> = {
  A: { id: 'aa', fallback: 'ah', displaySpelling: 'a' },
  B: { id: 'bé', fallback: 'beh', displaySpelling: 'be' },
  C: { id: 'cé', fallback: 'cheh', displaySpelling: 'ce' },
  D: { id: 'dé', fallback: 'deh', displaySpelling: 'de' },
  E: { id: 'é', fallback: 'eh', displaySpelling: 'e' },
  F: { id: 'ef', fallback: 'ef', displaySpelling: 'ef' },
  G: { id: 'gé', fallback: 'geh', displaySpelling: 'ge' },
  H: { id: 'ha', fallback: 'hah', displaySpelling: 'ha' },
  I: { id: 'ii', fallback: 'ee', displaySpelling: 'i' },
  J: { id: 'jé', fallback: 'jeh', displaySpelling: 'je' },
  K: { id: 'ka', fallback: 'kah', displaySpelling: 'ka' },
  L: { id: 'el', fallback: 'el', displaySpelling: 'el' },
  M: { id: 'em', fallback: 'em', displaySpelling: 'em' },
  N: { id: 'en', fallback: 'en', displaySpelling: 'en' },
  O: { id: 'oo', fallback: 'oh', displaySpelling: 'o' },
  P: { id: 'pé', fallback: 'peh', displaySpelling: 'pe' },
  Q: { id: 'ki', fallback: 'kee', displaySpelling: 'ki' },
  R: { id: 'er', fallback: 'air', displaySpelling: 'er' },
  S: { id: 'es', fallback: 'es', displaySpelling: 'es' },
  T: { id: 'té', fallback: 'teh', displaySpelling: 'te' },
  U: { id: 'uu', fallback: 'oo', displaySpelling: 'u' },
  V: { id: 'fé', fallback: 'feh', displaySpelling: 'fe' },
  W: { id: 'wé', fallback: 'weh', displaySpelling: 'we' },
  X: { id: 'eks', fallback: 'eks', displaySpelling: 'eks' },
  Y: { id: 'yé', fallback: 'yeh', displaySpelling: 'ye' },
  Z: { id: 'zét', fallback: 'zet', displaySpelling: 'zet' },
};

const CV_SYLLABLE_RE = /^([bcdfghjklmnpqrstvwxyz])([aiueo])$/i;
const SINGLE_VOWEL_RE = /^[aiueo]$/i;

const PREFERRED_ID_VOICE_PATTERNS = [
  'google bahasa indonesia',
  'damayanti',
  'gadis',
  'ardi',
  'bahasa indonesia',
  'indonesia',
];

/**
 * Selects the best available Indonesian speech synthesis voice.
 * Falls back to Malay (ms-MY / ms) only if no Indonesian voice exists,
 * since Malay shares Indonesian vowel & consonant phonology (a-i-u-e-o, c=/tʃ/).
 */
export function selectBestIndonesianVoice<T extends VoiceLike>(voices: T[]): T | null {
  if (!voices.length) return null;

  const normalizeLang = (lang: string) => lang.toLowerCase().replace(/_/g, '-').trim();

  const scored = voices
    .map((voice) => {
      const lang = normalizeLang(voice.lang);
      const name = voice.name.toLowerCase();
      let score = 0;

      if (lang === 'id-id' || lang === 'id') {
        score += 100;
      } else if (lang.startsWith('id-')) {
        score += 90;
      } else if (name.includes('indonesia')) {
        score += 85;
      } else if (lang === 'ms-my' || lang === 'ms' || lang.startsWith('ms-')) {
        score += 45;
      } else {
        return { voice, score: 0 };
      }

      for (let i = 0; i < PREFERRED_ID_VOICE_PATTERNS.length; i++) {
        if (name.includes(PREFERRED_ID_VOICE_PATTERNS[i])) {
          score += 30 - i * 3;
          break;
        }
      }

      if (name.includes('natural') || name.includes('neural') || name.includes('online')) {
        score += 8;
      }

      return { voice, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored[0]?.voice ?? null;
}

/**
 * Returns the Indonesian EYD spoken cue for a single letter A-Z.
 */
export function formatIndonesianLetterForSpeech(
  letter: string,
  mode: SpeechPronunciationMode = 'id',
): string {
  const key = letter.trim().toUpperCase();
  const entry = INDONESIAN_LETTER_SPEECH[key];
  if (!entry) return letter;
  return mode === 'id' ? entry.id : entry.fallback;
}

function mapConsonantForFallback(consonant: string, nextVowel: string): string {
  const c = consonant.toLowerCase();
  if (c === 'c') return 'ch';
  if (c === 'g' && (nextVowel === 'e' || nextVowel === 'i')) return 'gh';
  if (c === 'q') return 'k';
  return c;
}

function mapClosedSyllableForFallback(syllable: string): string {
  // Converts simple Indonesian closed syllables (e.g. "pel", "kan", "rum", "put", "nang", "pat", "dik")
  // into English-voice-friendly Indonesian sounds.
  let s = syllable.toLowerCase();
  s = s.replace(/^c/, 'ch');
  s = s.replace(/^g(?=[ei])/, 'gh');
  s = s.replace(/c/g, 'ch');
  s = s.replace(/u/g, 'oo');
  s = s.replace(/i/g, 'ee');
  s = s.replace(/a/g, 'ah');
  return s;
}

/**
 * Formats an Indonesian syllable (e.g. "ba", "bi", "bu", "be", "bo", "ca", "co", "I", "pel")
 * so TTS pronounces it cleanly in Indonesian rather than spelling English letters or English words.
 */
export function formatIndonesianSyllableForSpeech(
  syllable: string,
  mode: SpeechPronunciationMode = 'id',
): string {
  const clean = syllable.trim().toLowerCase();
  if (!clean) return '';

  if (SINGLE_VOWEL_RE.test(clean)) {
    if (mode === 'id') {
      const vowelIdMap: Record<string, string> = {
        a: 'aa',
        i: 'ii',
        u: 'uu',
        e: 'é',
        o: 'oo',
      };
      return vowelIdMap[clean] ?? clean;
    }
    const vowelFallbackMap: Record<string, string> = {
      a: 'ah',
      i: 'ee',
      u: 'oo',
      e: 'eh',
      o: 'oh',
    };
    return vowelFallbackMap[clean] ?? clean;
  }

  const cvMatch = clean.match(CV_SYLLABLE_RE);
  if (cvMatch) {
    const [, consonant, vowel] = cvMatch;
    if (mode === 'id') {
      // Doubled a/i/u prevents 2-letter acronym spelling ("B-A", "B-I", "C-A", "C-U").
      // Acute accents é/ó force Indonesian e-taling (/e/) & open /o/ and block English words
      // ("be"->"bi", "me"->"mi", "do"->"du", "to"->"tu", "go"->"gou", "co"->"C-O").
      if (vowel === 'a') return `${consonant}aa`;
      if (vowel === 'i') return `${consonant}ii`;
      if (vowel === 'u') return `${consonant}uu`;
      if (vowel === 'e') return `${consonant}é`;
      if (vowel === 'o') return `${consonant}ó`;
    } else {
      const mappedConsonant = mapConsonantForFallback(consonant, vowel);
      const vowelFallback: Record<string, string> = {
        a: 'ah',
        i: 'ee',
        u: 'oo',
        e: 'eh',
        o: 'oh',
      };
      return `${mappedConsonant}${vowelFallback[vowel] ?? vowel}`;
    }
  }

  if (mode === 'fallback') {
    return mapClosedSyllableForFallback(clean);
  }

  return clean;
}

/**
 * Formats an Indonesian word for speech.
 * With an Indonesian voice, the natural word is pronounced accurately in Indonesian.
 * With a non-Indonesian fallback voice, uses hyphenated Indonesian syllables when available.
 */
export function formatIndonesianWordForSpeech(
  word: string,
  hyphenatedSyllables?: string,
  mode: SpeechPronunciationMode = 'id',
): string {
  const trimmed = word.trim();
  if (!trimmed) return '';

  if (mode === 'id') {
    // If someone passes a single CV syllable or single letter as a word, format it properly.
    if (trimmed.length === 1 && /^[a-zA-Z]$/.test(trimmed)) {
      return formatIndonesianLetterForSpeech(trimmed, 'id');
    }
    if (CV_SYLLABLE_RE.test(trimmed)) {
      return formatIndonesianSyllableForSpeech(trimmed, 'id');
    }
    return trimmed;
  }

  if (hyphenatedSyllables && hyphenatedSyllables.trim()) {
    const parts = hyphenatedSyllables
      .split(/[-·\s]+/)
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      return parts.map((p) => formatIndonesianSyllableForSpeech(p, 'fallback')).join('-');
    }
  }

  return mapClosedSyllableForFallback(trimmed);
}

/**
 * Splits a word + hyphenated syllable breakdown (e.g. "bola", "bo-la")
 * into Indonesian PAUD reading steps: ["bo", "la", "bola"].
 */
export function buildWordSpellingSteps(word: string, hyphenatedSyllables: string): string[] {
  const parts = hyphenatedSyllables
    .split(/[-·\s]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const cleanWord = word.trim();
  if (!cleanWord) return parts;
  if (parts.length <= 1) return [cleanWord];
  return [...parts, cleanWord];
}

function isPureSyllableList(text: string): string[] | null {
  const tokens = text
    .split(/[\s,·–-]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length < 2) return null;
  const allShortSyllables = tokens.every(
    (t) => CV_SYLLABLE_RE.test(t) || SINGLE_VOWEL_RE.test(t),
  );
  return allShortSyllables ? tokens : null;
}

/**
 * Normalizes any Indonesian instructional text before sending it to Web Speech API
 * so single letters (A-Z) and isolated/listed syllables (ba-bi-bu-be-bo) always use
 * proper Indonesian EYD pronunciation instead of English letter spelling.
 */
export function normalizeTextForIndonesianSpeech(
  rawText: string,
  mode: SpeechPronunciationMode = 'id',
): string {
  const trimmed = rawText.trim();
  if (!trimmed) return '';

  // Case 1: Single standalone letter (e.g., "A", "B", "c", "W")
  if (/^[A-Za-z]$/.test(trimmed)) {
    return formatIndonesianLetterForSpeech(trimmed, mode);
  }

  // Case 2: Single standalone CV syllable (e.g., "ba", "bi", "bu", "be", "bo", "ca", "co")
  if (CV_SYLLABLE_RE.test(trimmed)) {
    return formatIndonesianSyllableForSpeech(trimmed, mode);
  }

  // Case 3: Pure list of syllables (e.g., "ba, bi, bu, be, bo" or "ca - ci - cu - ce - co")
  const pureSyllables = isPureSyllableList(trimmed);
  if (pureSyllables) {
    return pureSyllables
      .map((syl) => formatIndonesianSyllableForSpeech(syl, mode))
      .join(', ');
  }

  let result = trimmed;

  // Case 4: Leading alphabet cue like "A, untuk Apel..." or "W, untuk Wortel..."
  result = result.replace(
    /^([A-Z])(?=[,:])/,
    (_, letter: string) => formatIndonesianLetterForSpeech(letter, mode),
  );

  // Case 5: Range of letters like "A sampai Z" or "A–Z"
  result = result.replace(
    /\b([A-Z])\s*(?:sampai|hingga|[–-])\s*([A-Z])\b/g,
    (_, first: string, second: string) =>
      `${formatIndonesianLetterForSpeech(first, mode)} sampai ${formatIndonesianLetterForSpeech(second, mode)}`,
  );

  // Case 6: Explicit letter mentions like "huruf B", "Huruf C", "bunyi G"
  result = result.replace(
    /\b(huruf|bunyi)\s+([A-Za-z])\b/gi,
    (_, prefix: string, letter: string) =>
      `${prefix} ${formatIndonesianLetterForSpeech(letter, mode)}`,
  );

  // Case 7: Explicit syllable sequence after "suku kata ..." (e.g. "suku kata ba, bi, bu, be, bo")
  result = result.replace(
    /\b(suku\s+kata)\s+((?:[bcdfghjklmnpqrstvwxyz][aiueo])(?:\s*[,·–-]\s*(?:[bcdfghjklmnpqrstvwxyz][aiueo]))+)/gi,
    (_, prefix: string, list: string) => {
      const converted = list
        .split(/\s*[,·–-]\s*/)
        .map((syl) => formatIndonesianSyllableForSpeech(syl, mode))
        .join(', ');
      return `${prefix} ${converted}`;
    },
  );

  // Case 7b: Explicit "Ejaan suku kata: bo-la → bola" or "I-ni → Ini" replay cue
  result = result.replace(
    /\b(ejaan\s+suku\s+kata\s*:\s*)([a-zA-Z]+(?:-[a-zA-Z]+)+)\s*(?:→|->)\s*([a-zA-Z]+)/gi,
    (_, prefix: string, hyphenated: string, wholeWord: string) => {
      const spokenParts = hyphenated
        .split('-')
        .map((part) => formatIndonesianSyllableForSpeech(part, mode))
        .join(', ');
      const spokenWord = formatIndonesianWordForSpeech(wholeWord, hyphenated, mode);
      return `${prefix}${spokenParts}, ${spokenWord}`;
    },
  );

  // Case 8: Quoted single CV syllable like '"ba"' or '"ju"'
  result = result.replace(
    /"([bcdfghjklmnpqrstvwxyz][aiueo])"/gi,
    (_, syl: string) => `"${formatIndonesianSyllableForSpeech(syl, mode)}"`,
  );

  // Case 9: Two CV syllables blended in instructional phrasing: "ba ditambah ju", "bo dan la", "ba, ju."
  result = result.replace(
    /\b([bcdfghjklmnpqrstvwxyz][aiueo])\s+(ditambah|dan)\s+([bcdfghjklmnpqrstvwxyz][aiueo])\b/gi,
    (_, first: string, joiner: string, second: string) =>
      `${formatIndonesianSyllableForSpeech(first, mode)} ${joiner} ${formatIndonesianSyllableForSpeech(second, mode)}`,
  );

  result = result.replace(
    /\b([bcdfghjklmnpqrstvwxyz][aiueo])\s*[,–-]\s*([bcdfghjklmnpqrstvwxyz][aiueo])(?=[.!?,\s)]|$)/gi,
    (_, first: string, second: string) =>
      `${formatIndonesianSyllableForSpeech(first, mode)}, ${formatIndonesianSyllableForSpeech(second, mode)}`,
  );

  return result;
}
