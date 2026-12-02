// Real Alma voice bank: pre-mastered clips from Alma's authentic recording + local IndexedDB
// parent recordings/uploads + Web Audio vocal clarity EQ & tempo control (zero AI voice synthesis).

export interface AlmaVoiceSettings {
  /** Tempo multiplier for voice playback (0.85 - 1.15, default 1.0 = natural pace). */
  tempo: number;
  /** Applies gentle high-pass + presence clarity EQ on real Alma recordings so child articulation sounds crisp. */
  clarityBoost: boolean;
  /** When true (default), automatically uses Alma-adapted AI voice for all content not manually recorded by Alma. */
  useAdaptedAiVoice: boolean;
}

export const DEFAULT_ALMA_VOICE_SETTINGS: AlmaVoiceSettings = {
  tempo: 1.0,
  clarityBoost: true,
  useAdaptedAiVoice: true,
};

export const ALMA_TEMPO_PRESETS: Array<{ value: number; label: string; desc: string }> = [
  { value: 0.88, label: 'Pelan', desc: '0.88×' },
  { value: 0.95, label: 'Santai', desc: '0.95×' },
  { value: 1.0, label: 'Pas', desc: '1.0×' },
  { value: 1.08, label: 'Ceria', desc: '1.08×' },
];

export interface AlmaBuiltinClip {
  slotKey: string;
  label: string;
  transcript: string;
  url: string;
}

// Clean solo-Alma clips extracted and clarity-mastered directly from /public/assets/aistudio/suara_almahyra_093694cc.ogg
export const ALMA_BUILTIN_CLIPS: AlmaBuiltinClip[] = [
  {
    slotKey: 'sapa',
    label: 'Sapaan Alma',
    transcript: '“Halo, namaku Alma!”',
    url: '/assets/alma-voice/alma_sapa.wav',
  },
  {
    slotKey: 'kenalan',
    label: 'Perkenalan Alma',
    transcript: '“Halo, aku Alma, sedang main kertas!”',
    url: '/assets/alma-voice/alma_kenalan.wav',
  },
  {
    slotKey: 'umur',
    label: 'Alma Umur 4',
    transcript: '“Alma umur empat!”',
    url: '/assets/alma-voice/alma_umur_empat.wav',
  },
  {
    slotKey: 'angka:4',
    label: 'Angka 4 (Empat)',
    transcript: '“Empat!”',
    url: '/assets/alma-voice/alma_angka_4.wav',
  },
  {
    slotKey: 'pamit',
    label: 'Pamit / Selesai',
    transcript: '“Bye bye!”',
    url: '/assets/alma-voice/alma_pamit.wav',
  },
];

export type AlmaVoiceCategoryId =
  | 'bawaan'
  | 'sapaan'
  | 'huruf'
  | 'angka'
  | 'suku-kata'
  | 'kata';

export interface AlmaVoiceStudioSlot {
  slotKey: string;
  label: string;
  promptHint: string;
  builtInUrl?: string;
}

export interface AlmaVoiceStudioCategory {
  id: AlmaVoiceCategoryId;
  label: string;
  description: string;
  slots: AlmaVoiceStudioSlot[];
}

const SETTINGS_STORAGE_KEY = 'almahyra_alma_voice_settings_v2';
const IDB_NAME = 'almahyra_real_alma_voice_db_v1';
const IDB_STORE = 'clips';

const NUMBER_WORDS_ID: Record<string, string> = {
  '1': 'satu',
  '2': 'dua',
  '3': 'tiga',
  '4': 'empat',
  '5': 'lima',
  '6': 'enam',
  '7': 'tujuh',
  '8': 'delapan',
  '9': 'sembilan',
  '10': 'sepuluh',
  '11': 'sebelas',
  '12': 'dua belas',
  '13': 'tiga belas',
  '14': 'empat belas',
  '15': 'lima belas',
  '16': 'enam belas',
  '17': 'tujuh belas',
  '18': 'delapan belas',
  '19': 'sembilan belas',
  '20': 'dua puluh',
};

const WORD_TO_NUMBER: Record<string, string> = Object.fromEntries(
  Object.entries(NUMBER_WORDS_ID).map(([num, word]) => [word, num]),
);

const BUILTIN_MAP: Record<string, string> = Object.fromEntries(
  ALMA_BUILTIN_CLIPS.map((clip) => [clip.slotKey, clip.url]),
);

export function clampAlmaVoiceTempo(raw: number): number {
  if (!Number.isFinite(raw)) return DEFAULT_ALMA_VOICE_SETTINGS.tempo;
  return Math.round(Math.min(1.15, Math.max(0.85, raw)) * 100) / 100;
}

export function loadAlmaVoiceSettings(): AlmaVoiceSettings {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_ALMA_VOICE_SETTINGS };
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_ALMA_VOICE_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AlmaVoiceSettings>;
    return {
      tempo: clampAlmaVoiceTempo(
        typeof parsed.tempo === 'number' ? parsed.tempo : DEFAULT_ALMA_VOICE_SETTINGS.tempo,
      ),
      clarityBoost:
        typeof parsed.clarityBoost === 'boolean'
          ? parsed.clarityBoost
          : DEFAULT_ALMA_VOICE_SETTINGS.clarityBoost,
      useAdaptedAiVoice:
        typeof parsed.useAdaptedAiVoice === 'boolean'
          ? parsed.useAdaptedAiVoice
          : DEFAULT_ALMA_VOICE_SETTINGS.useAdaptedAiVoice,
    };
  } catch {
    return { ...DEFAULT_ALMA_VOICE_SETTINGS };
  }
}

export function saveAlmaVoiceSettings(next: AlmaVoiceSettings): AlmaVoiceSettings {
  const sanitized: AlmaVoiceSettings = {
    tempo: clampAlmaVoiceTempo(next.tempo),
    clarityBoost: Boolean(next.clarityBoost),
    useAdaptedAiVoice: Boolean(next.useAdaptedAiVoice),
  };
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // Ignore storage quota errors
    }
  }
  return sanitized;
}

export function normalizeAlmaVoiceSlotKey(raw: string): string {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function resolveBuiltInAlmaClipUrl(slotKey: string): string | null {
  const normalized = normalizeAlmaVoiceSlotKey(slotKey);
  return BUILTIN_MAP[normalized] ?? null;
}

/**
 * Computes ordered candidate real-Alma voice slot keys for exact/short utterances.
 * Deliberately avoids matching full educational sentences or story pages to short built-in clips
 * (such as "Halo, namaku Alma!" or "Empat!") so full sentences are always spoken completely
 * by Alma's adapted AI voice.
 */
export function extractAlmaVoiceSlotCandidates(
  rawText: string,
  options?: { kind?: 'syllable' | 'word' | 'sentence'; mood?: string },
): string[] {
  const cleaned = String(rawText ?? '')
    .replace(/[“”"'!?.,:;()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  if (!cleaned) return [];

  const candidates: string[] = [];
  const pushUnique = (key: string) => {
    const norm = normalizeAlmaVoiceSlotKey(key);
    if (norm && !candidates.includes(norm)) {
      candidates.push(norm);
    }
  };

  if (options?.kind === 'syllable' && /^[a-z]{2,4}$/.test(cleaned)) {
    pushUnique(`suku:${cleaned}`);
  }

  // Exact single letter A-Z
  if (/^[a-z]$/.test(cleaned)) {
    pushUnique(`huruf:${cleaned}`);
  }

  // Exact number 1-20 ("4", "empat", "angka 4", "angka 4 empat")
  if (/^(?:[1-9]|1\d|20)$/.test(cleaned)) {
    pushUnique(`angka:${cleaned}`);
  } else if (WORD_TO_NUMBER[cleaned]) {
    pushUnique(`angka:${WORD_TO_NUMBER[cleaned]}`);
  } else {
    const exactAngka = cleaned.match(/^angka\s+([1-9]|1\d|20)(?:\s+[a-z]+(?:\s+[a-z]+)?)?$/);
    if (exactAngka && cleaned.length <= 24) {
      pushUnique(`angka:${exactAngka[1]}`);
    }
  }

  // Single Indonesian word (e.g. "bola", "baju", "buku")
  if (/^[a-z]{2,14}$/.test(cleaned)) {
    if (options?.kind === 'word' || !options?.kind) {
      pushUnique(`kata:${cleaned}`);
    }
    if (/^[bcdfghjklmnpqrstvwxyz][aiueo]$/.test(cleaned)) {
      pushUnique(`suku:${cleaned}`);
    }
  }

  // Short exact greeting / goodbye phrases only (never hijack long instructional sentences)
  if (cleaned.length <= 36) {
    if (/^(bye\s*bye|dadah|sampai jumpa)$/.test(cleaned)) {
      pushUnique('pamit');
    } else if (/^(halo\s+)?namaku alma$/.test(cleaned)) {
      pushUnique('sapa');
    } else if (/^alma umur (4|empat)$/.test(cleaned)) {
      pushUnique('umur');
    } else if (/^(halo\s+)?aku alma sedang main kertas$/.test(cleaned)) {
      pushUnique('kenalan');
    }
  }

  return candidates;
}

export function buildAlmaVoiceStudioCatalog(): AlmaVoiceStudioCategory[] {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const numbers = Array.from({ length: 20 }, (_, i) => String(i + 1));
  const coreSyllables = [
    'ba', 'bi', 'bu', 'be', 'bo',
    'ca', 'ci', 'cu', 'ce', 'co',
    'da', 'di', 'du', 'de', 'do',
    'ka', 'ki', 'ku', 'ke', 'ko',
    'la', 'li', 'lu', 'le', 'lo',
    'ma', 'mi', 'mu', 'me', 'mo',
    'na', 'ni', 'nu', 'ne', 'no',
    'pa', 'pi', 'pu', 'pe', 'po',
    'ra', 'ri', 'ru', 're', 'ro',
    'sa', 'si', 'su', 'se', 'so',
    'ta', 'ti', 'tu', 'te', 'to',
  ];
  const coreWords = [
    'bola',
    'baju',
    'buku',
    'ibu',
    'mata',
    'kaki',
    'roti',
    'susu',
    'topi',
    'meja',
    'kuda',
    'padi',
  ];

  return [
    {
      id: 'bawaan',
      label: 'Rekaman Asli Alma',
      description: 'Klip suara asli Alma yang sudah dijernihkan dan diatur temponya dari rekaman yang Anda unggah.',
      slots: ALMA_BUILTIN_CLIPS.map((clip) => ({
        slotKey: clip.slotKey,
        label: clip.label,
        promptHint: clip.transcript,
        builtInUrl: clip.url,
      })),
    },
    {
      id: 'sapaan',
      label: 'Sapaan & Pujian',
      description: 'Rekam suara Alma untuk menyapa, memberi pujian saat benar, dan memberi semangat belajar.',
      slots: [
        { slotKey: 'sapa', label: 'Sapaan Utama', promptHint: 'Contoh: “Halo, namaku Alma!”', builtInUrl: BUILTIN_MAP['sapa'] },
        { slotKey: 'pujian', label: 'Pujian Hebat', promptHint: 'Contoh: “Hebat sekali! Kamu pintar!”' },
        { slotKey: 'petunjuk', label: 'Petunjuk Lembut', promptHint: 'Contoh: “Ayo coba lagi pelan-pelan ya!”' },
        { slotKey: 'semangat', label: 'Ajak Semangat', promptHint: 'Contoh: “Ayo kita main bersama!”' },
        { slotKey: 'pamit', label: 'Pamit / Selesai', promptHint: 'Contoh: “Bye bye!”', builtInUrl: BUILTIN_MAP['pamit'] },
      ],
    },
    {
      id: 'suku-kata',
      label: 'Suku Kata',
      description: 'Rekam Alma mengucapkan suku kata ba, bi, bu, be, bo dengan artikulasi bahasa Indonesia yang jelas.',
      slots: coreSyllables.map((syl) => ({
        slotKey: `suku:${syl}`,
        label: syl.toUpperCase(),
        promptHint: `Ucapkan jelas: “${syl === 'be' || syl.endsWith('e') ? `${syl[0]}é` : syl}”`,
      })),
    },
    {
      id: 'huruf',
      label: 'Huruf A–Z',
      description: 'Rekam Alma menyebutkan huruf A sampai Z dengan ejaan bahasa Indonesia.',
      slots: letters.map((letter) => ({
        slotKey: `huruf:${letter.toLowerCase()}`,
        label: `${letter} ${letter.toLowerCase()}`,
        promptHint: `Ucapkan huruf “${letter}”`,
      })),
    },
    {
      id: 'angka',
      label: 'Angka 1–20',
      description: 'Angka 4 sudah terisi suara asli Alma (“Empat!”). Rekam angka lain agar makin lengkap.',
      slots: numbers.map((num) => ({
        slotKey: `angka:${num}`,
        label: `Angka ${num}`,
        promptHint: `Ucapkan “${NUMBER_WORDS_ID[num]}”`,
        builtInUrl: BUILTIN_MAP[`angka:${num}`],
      })),
    },
    {
      id: 'kata',
      label: 'Kata Dasar',
      description: 'Rekam Alma membacakan kata-kata sederhana untuk latihan membaca.',
      slots: coreWords.map((word) => ({
        slotKey: `kata:${word}`,
        label: word,
        promptHint: `Ucapkan jelas: “${word}”`,
      })),
    },
  ];
}

// --- Client-side IndexedDB persistence & in-memory Blob URL cache ---
const customBlobUrlCache = new Map<string, string>();
let idbLoaded = false;
let idbLoadPromise: Promise<void> | null = null;

function openVoiceDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'slotKey' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function warmAlmaVoiceBankCache(): Promise<string[]> {
  if (typeof window === 'undefined' || typeof indexedDB === 'undefined') {
    return Array.from(customBlobUrlCache.keys());
  }
  if (idbLoaded) {
    return Array.from(customBlobUrlCache.keys());
  }
  if (!idbLoadPromise) {
    idbLoadPromise = (async () => {
      const db = await openVoiceDb();
      if (!db) {
        idbLoaded = true;
        return;
      }
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const store = tx.objectStore(IDB_STORE);
          const req = store.getAll();
          req.onsuccess = () => {
            const rows = (req.result ?? []) as Array<{ slotKey: string; blob: Blob }>;
            for (const row of rows) {
              if (row?.slotKey && row?.blob instanceof Blob) {
                const key = normalizeAlmaVoiceSlotKey(row.slotKey);
                if (!customBlobUrlCache.has(key)) {
                  customBlobUrlCache.set(key, URL.createObjectURL(row.blob));
                }
              }
            }
            idbLoaded = true;
            resolve();
          };
          req.onerror = () => {
            idbLoaded = true;
            resolve();
          };
        } catch {
          idbLoaded = true;
          resolve();
        }
      });
    })();
  }
  await idbLoadPromise;
  return Array.from(customBlobUrlCache.keys());
}

export function getCustomRecordedAlmaUrlSync(slotKey: string): string | null {
  const key = normalizeAlmaVoiceSlotKey(slotKey);
  return customBlobUrlCache.get(key) ?? null;
}

export function getRecordedAlmaSlotKeysSync(): string[] {
  return Array.from(customBlobUrlCache.keys());
}

export async function saveRecordedAlmaClip(slotKey: string, blob: Blob): Promise<string> {
  const key = normalizeAlmaVoiceSlotKey(slotKey);
  const previous = customBlobUrlCache.get(key);
  if (previous) {
    try {
      URL.revokeObjectURL(previous);
    } catch {
      // Ignore
    }
  }
  const objectUrl = URL.createObjectURL(blob);
  customBlobUrlCache.set(key, objectUrl);

  const db = await openVoiceDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put({ slotKey: key, blob, updatedAt: Date.now() });
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  return objectUrl;
}

export async function deleteRecordedAlmaClip(slotKey: string): Promise<void> {
  const key = normalizeAlmaVoiceSlotKey(slotKey);
  const previous = customBlobUrlCache.get(key);
  if (previous) {
    try {
      URL.revokeObjectURL(previous);
    } catch {
      // Ignore
    }
    customBlobUrlCache.delete(key);
  }

  const db = await openVoiceDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
}

export function resolveBestAlmaClipUrlSync(
  rawText: string,
  options?: { kind?: 'syllable' | 'word' | 'sentence'; mood?: string },
): { url: string; slotKey: string; isCustom: boolean } | null {
  const candidates = extractAlmaVoiceSlotCandidates(rawText, options);

  // 1. Parent's custom real Alma recordings always take highest priority
  for (const key of candidates) {
    const customUrl = getCustomRecordedAlmaUrlSync(key);
    if (customUrl) {
      return { url: customUrl, slotKey: key, isCustom: true };
    }
  }

  // 2. Built-in clarity-mastered solo clips from Alma's uploaded .ogg recording
  for (const key of candidates) {
    const builtInUrl = resolveBuiltInAlmaClipUrl(key);
    if (builtInUrl) {
      return { url: builtInUrl, slotKey: key, isCustom: false };
    }
  }

  return null;
}

if (typeof window !== 'undefined') {
  void warmAlmaVoiceBankCache();
}
