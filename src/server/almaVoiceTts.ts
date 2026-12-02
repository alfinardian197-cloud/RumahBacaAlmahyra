import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { formatIndonesianLetterForSpeech } from '../utils/indonesianPronunciation';

export type AlmaTtsKind = 'syllable' | 'word' | 'sentence';
export type AlmaTtsMood = 'sapa' | 'pujian' | 'petunjuk' | 'semangat' | 'cerita';

export const ALMA_TTS_MODEL = 'gemini-3.8-flash-lite-tts';
export const ALMA_TTS_VOICE_DESIGN_MODEL = 'gemini-3.8-flash-tts';
export const ALMA_TTS_LANGUAGE_CODE = 'id-ID';
export const ALMA_TTS_PREBUILT_VOICE = 'Leda';
// Shifts vocal-tract formants & F0 from ~250Hz young-woman register to ~293Hz child register
// matching Alma's real 4-year-old recording (~296Hz) while preserving exact speaking tempo.
export const ALMA_CHILD_VOCAL_PITCH_SCALE = 1.18;
export const ALMA_TTS_MAX_TEXT_LENGTH = 900;

// Adapted directly from Alma's real 4-year-old Indonesian voice recording acoustics:
// warm ~285-300Hz natural child register, soft unhurried ~3.6 syllables/sec home-spoken cadence,
// gentle friendly smile, and crystal-clear native Bahasa Indonesia articulation.
export const ALMA_VOICE_PERSONA_STYLE =
  'Adapt your voice to sound like a real, natural 4-year-old Indonesian preschool little girl named Alma talking warmly at home: warm mid-high child register (gentle, soft, light, innocent, never shrill, never squeaky, never cartoonish, never adult announcer, never robotic), relaxed and unhurried conversational tempo with smooth natural pauses. Speak authentic native Bahasa Indonesia (id-ID) with crystal-clear articulation, pure crisp Indonesian vowels (a, i, u, e, o), and distinct clean consonants so young children hear every syllable effortlessly.';

const MOOD_STYLE_HINTS: Record<AlmaTtsMood, string> = {
  sapa: 'Warm, smiling, natural everyday greeting tone, relaxed and friendly.',
  pujian: 'Happily proud and genuinely cheerful smile in the voice, warm and encouraging without shouting or screeching.',
  petunjuk: 'Gentle, calm, patient, and reassuring like a sweet little friend helping softly.',
  semangat: 'Bright, lively, and inviting with natural child enthusiasm and clear pacing.',
  cerita: 'Warm, cozy, expressive children storybook voice at an easy, natural, clear pace.',
};

const KIND_STYLE_HINTS: Record<AlmaTtsKind, string> = {
  syllable:
    'Pronounce this single Bahasa Indonesia open syllable clearly, naturally, and crisply in one smooth sound using Indonesian EYD pronunciation (never spell individual English letters and never stretch the vowel awkwardly).',
  word: 'Pronounce this Bahasa Indonesia word naturally with crystal-clear Indonesian articulation and clean syllable boundaries.',
  sentence:
    'Speak naturally in fluent native Bahasa Indonesia with crisp articulation, gentle rhythm, and pure Indonesian vowels.',
};

const CV_SYLLABLE_RE = /^([bcdfghjklmnpqrstvwxyz])([aiueo])$/i;

export function sanitizeAlmaTtsMood(raw: unknown): AlmaTtsMood {
  const val = String(raw ?? '').trim().toLowerCase();
  if (
    val === 'sapa' ||
    val === 'pujian' ||
    val === 'petunjuk' ||
    val === 'semangat' ||
    val === 'cerita'
  ) {
    return val;
  }
  return 'sapa';
}

export function sanitizeAlmaTtsKind(raw: unknown): AlmaTtsKind {
  const val = String(raw ?? '').trim().toLowerCase();
  if (val === 'syllable' || val === 'word' || val === 'sentence') {
    return val;
  }
  return 'sentence';
}

export function buildAlmaTtsStylePrompt(
  mood: AlmaTtsMood = 'sapa',
  kind: AlmaTtsKind = 'sentence',
): string {
  return `${ALMA_VOICE_PERSONA_STYLE} ${MOOD_STYLE_HINTS[mood]} ${KIND_STYLE_HINTS[kind]}`;
}

/**
 * Formats an Indonesian syllable cleanly for Gemini 3.8 native neural TTS (id-ID).
 * Unlike legacy browser speechSynthesis, neural TTS reads natural Indonesian natively,
 * so we avoid awkward vowel stretching ("baa"/"bii"/"buu") and only use "é" for e-taling
 * so "be/ce/de/me" never sound like English "bi/si/di/mi".
 */
function formatSyllableForNeuralIndonesian(raw: string): string {
  const clean = raw.trim().toLowerCase();
  if (!clean) return '';
  if (clean === 'e') return 'é';
  const match = clean.match(CV_SYLLABLE_RE);
  if (match) {
    const [, consonant, vowel] = match;
    if (vowel === 'e') return `${consonant}é`;
    return `${consonant}${vowel}`;
  }
  return clean;
}

/**
 * Prepares clean, natural Bahasa Indonesia text for Gemini 3.8 TTS (id-ID):
 * preserves natural cadence (no stretched vowels) while ensuring single letters A-Z
 * use official EYD names and isolated "-e" syllables use clear Indonesian e-taling ("é").
 */
export function prepareAlmaTtsInput(
  rawText: string,
  kind: AlmaTtsKind = 'sentence',
  _hyphenatedSyllables?: string,
): { ok: true; text: string } | { ok: false; error: string } {
  const cleaned = String(rawText ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) {
    return { ok: false, error: 'Teks suara wajib diisi.' };
  }
  if (cleaned.length > ALMA_TTS_MAX_TEXT_LENGTH) {
    return {
      ok: false,
      error: `Teks suara terlalu panjang (maksimal ${ALMA_TTS_MAX_TEXT_LENGTH} karakter).`,
    };
  }

  if (kind === 'syllable') {
    return { ok: true, text: formatSyllableForNeuralIndonesian(cleaned) };
  }

  if (kind === 'word') {
    if (/^[A-Za-z]$/.test(cleaned)) {
      return { ok: true, text: formatIndonesianLetterForSpeech(cleaned, 'id') };
    }
    if (CV_SYLLABLE_RE.test(cleaned)) {
      return { ok: true, text: formatSyllableForNeuralIndonesian(cleaned) };
    }
    return { ok: true, text: cleaned };
  }

  // Sentence mode: keep natural Bahasa Indonesia, only normalize explicit EYD letter cues
  // and explicit "ba, bi, bu, be, bo" / "Ejaan suku kata: bo-la → bola" cues cleanly.
  let result = cleaned;

  // Leading alphabet cue like "C, untuk Ceri..." -> "cé, untuk Ceri..."
  result = result.replace(
    /^([A-Z])(?=[,:])/,
    (_, letter: string) => formatIndonesianLetterForSpeech(letter, 'id'),
  );

  // Range of letters like "A sampai Z" or "A–Z"
  result = result.replace(
    /\b([A-Z])\s*(?:sampai|hingga|[–-])\s*([A-Z])\b/g,
    (_, first: string, second: string) =>
      `${formatIndonesianLetterForSpeech(first, 'id')} sampai ${formatIndonesianLetterForSpeech(second, 'id')}`,
  );

  // Explicit letter mentions like "huruf W" or "bunyi C"
  result = result.replace(
    /\b(huruf|bunyi)\s+([A-Za-z])\b/gi,
    (_, prefix: string, letter: string) =>
      `${prefix} ${formatIndonesianLetterForSpeech(letter, 'id')}`,
  );

  // Explicit syllable list after "suku kata ..." (e.g. "suku kata ba, bi, bu, be, bo")
  result = result.replace(
    /\b(suku\s+kata)\s+((?:[bcdfghjklmnpqrstvwxyz][aiueo])(?:\s*[,·–-]\s*(?:[bcdfghjklmnpqrstvwxyz][aiueo]))+)/gi,
    (_, prefix: string, list: string) => {
      const converted = list
        .split(/\s*[,·–-]\s*/)
        .map((syl) => formatSyllableForNeuralIndonesian(syl))
        .join(', ');
      return `${prefix} ${converted}`;
    },
  );

  // Explicit "Ejaan suku kata: bo-la → bola" replay cue
  result = result.replace(
    /\b(ejaan\s+suku\s+kata\s*:\s*)([a-zA-Z]+(?:-[a-zA-Z]+)+)\s*(?:→|->)\s*([a-zA-Z]+)/gi,
    (_, prefix: string, hyphenated: string, wholeWord: string) => {
      const spokenParts = hyphenated
        .split('-')
        .map((part) => formatSyllableForNeuralIndonesian(part))
        .join(', ');
      return `${prefix}${spokenParts}, ${wholeWord}`;
    },
  );

  // Quoted "-e" syllable like '"be"' or '"me"' -> '"bé"' / '"mé"'
  result = result.replace(
    /"([bcdfghjklmnpqrstvwxyz]e)"/gi,
    (_, syl: string) => `"${formatSyllableForNeuralIndonesian(syl)}"`,
  );

  return { ok: true, text: result };
}

export function getTtsCacheKey(
  preparedText: string,
  mood: AlmaTtsMood,
  kind: AlmaTtsKind,
): string {
  return crypto
    .createHash('sha256')
    .update(
      `${ALMA_TTS_MODEL}:v6-child-vocal-${ALMA_CHILD_VOCAL_PITCH_SCALE}:${ALMA_TTS_LANGUAGE_CODE}:${ALMA_TTS_PREBUILT_VOICE}:${mood}:${kind}:${preparedText}`,
    )
    .digest('hex');
}

// Bounded in-memory LRU cache + safe optional /tmp disk cache so repeated syllables (ba-bi-bu-be-bo),
// letters, and greetings play instantly and preserve Gemini API quota across restarts.
const MAX_CACHE_ENTRIES = 300;
const wavCache = new Map<string, Buffer>();
const DISK_CACHE_DIR = path.join(os.tmpdir(), 'almahyra-tts-cache');

function getDiskCachePath(key: string): string {
  return path.join(DISK_CACHE_DIR, `${key}.wav`);
}

function getCachedWav(key: string): Buffer | null {
  const hit = wavCache.get(key);
  if (hit) {
    wavCache.delete(key);
    wavCache.set(key, hit);
    return hit;
  }
  try {
    const filePath = getDiskCachePath(key);
    if (fs.existsSync(filePath)) {
      const diskBuf = fs.readFileSync(filePath);
      if (diskBuf.length >= 44) {
        setCachedWavMemory(key, diskBuf);
        return diskBuf;
      }
    }
  } catch {
    // Ignore disk cache read errors (e.g. read-only environments)
  }
  return null;
}

function setCachedWavMemory(key: string, buffer: Buffer): void {
  if (wavCache.has(key)) {
    wavCache.delete(key);
  } else if (wavCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = wavCache.keys().next().value;
    if (oldestKey) wavCache.delete(oldestKey);
  }
  wavCache.set(key, buffer);
}

function setCachedWav(key: string, buffer: Buffer): void {
  setCachedWavMemory(key, buffer);
  try {
    fs.mkdirSync(DISK_CACHE_DIR, { recursive: true });
    fs.writeFileSync(getDiskCachePath(key), buffer);
  } catch {
    // Ignore disk cache write errors on read-only filesystems
  }
}

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey = '';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY ?? '').trim();
  if (!apiKey) return null;
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    cachedClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

export interface SynthesizeAlmaVoiceParams {
  text: string;
  kind?: AlmaTtsKind;
  mood?: AlmaTtsMood;
  hyphenatedSyllables?: string;
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('Quota exceeded');
}

async function requestGeminiTtsWav(
  ai: GoogleGenAI,
  model: string,
  text: string,
  style: string,
  prebuiltVoiceName?: string,
): Promise<Buffer | null> {
  const speechConfig: {
    languageCode: string;
    voiceConfig?: { prebuiltVoiceConfig: { voiceName: string } };
  } = {
    languageCode: ALMA_TTS_LANGUAGE_CODE,
  };

  if (prebuiltVoiceName) {
    speechConfig.voiceConfig = {
      prebuiltVoiceConfig: { voiceName: prebuiltVoiceName },
    };
  }

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: 'user',
        parts: [
          {
            text,
            speechMetadata: {
              style,
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig,
    },
  });

  const parts = response.candidates?.[0]?.content?.parts ?? [];
  const audioPart = parts.find((part) => Boolean(part.inlineData?.data));
  const base64Audio = audioPart?.inlineData?.data;
  if (!base64Audio) return null;

  const wavBuffer = Buffer.from(base64Audio, 'base64');
  return wavBuffer.length >= 44 ? wavBuffer : null;
}

/**
 * Repairs RIFF & data chunk sizes on WAV buffers emitted from non-seekable ffmpeg pipes
 * so Safari/WebKit, Chrome, Firefox, iOS, and Android all decode the WAV cleanly.
 */
export function patchStreamingWavHeader(wavBuffer: Buffer): Buffer {
  if (wavBuffer.length < 44) return wavBuffer;
  if (
    wavBuffer.toString('ascii', 0, 4) !== 'RIFF' ||
    wavBuffer.toString('ascii', 8, 12) !== 'WAVE'
  ) {
    return wavBuffer;
  }
  const fixed = Buffer.from(wavBuffer);
  fixed.writeUInt32LE(Math.max(0, fixed.length - 8), 4);

  // Locate the 'data' subchunk header
  let offset = 12;
  while (offset + 8 <= fixed.length) {
    const chunkId = fixed.toString('ascii', offset, offset + 4);
    const chunkSize = fixed.readUInt32LE(offset + 4);
    if (chunkId === 'data') {
      fixed.writeUInt32LE(Math.max(0, fixed.length - offset - 8), offset + 4);
      break;
    }
    if (chunkSize === 0 || chunkSize === 0xffffffff) break;
    offset += 8 + chunkSize + (chunkSize % 2);
  }
  return fixed;
}

/**
 * Applies studio-grade rubberband formant+pitch child vocal-tract adaptation (1.18x, ~293Hz)
 * with exact tempo preservation and vocal articulation clarity EQ.
 * Falls back transparently to the original WAV if ffmpeg/rubberband is unavailable.
 */
async function applyChildVocalTractProfile(wavBuffer: Buffer): Promise<Buffer> {
  if (wavBuffer.length < 44) return wavBuffer;

  const filterGraph = [
    `rubberband=pitch=${ALMA_CHILD_VOCAL_PITCH_SCALE}:formant=shifted:pitchq=quality:window=short`,
    'highpass=f=120',
    'equalizer=f=3200:width_type=q:width=1.3:g=1.8',
  ].join(',');

  return new Promise<Buffer>((resolve) => {
    let settled = false;
    const finish = (out: Buffer) => {
      if (settled) return;
      settled = true;
      resolve(out);
    };

    try {
      const proc = spawn(
        'ffmpeg',
        [
          '-hide_banner',
          '-loglevel',
          'error',
          '-f',
          'wav',
          '-i',
          'pipe:0',
          '-af',
          filterGraph,
          '-ar',
          '24000',
          '-ac',
          '1',
          '-f',
          'wav',
          'pipe:1',
        ],
        { stdio: ['pipe', 'pipe', 'pipe'] },
      );

      const outChunks: Buffer[] = [];
      const timer = setTimeout(() => {
        try {
          proc.kill('SIGKILL');
        } catch {
          // Ignore
        }
        finish(wavBuffer);
      }, 6000);

      proc.stdout.on('data', (chunk: Buffer) => {
        outChunks.push(chunk);
      });

      proc.on('error', () => {
        clearTimeout(timer);
        finish(wavBuffer);
      });

      proc.on('close', (code) => {
        clearTimeout(timer);
        if (code === 0 && outChunks.length > 0) {
          const combined = Buffer.concat(outChunks);
          if (combined.length >= 44 && combined.toString('ascii', 0, 4) === 'RIFF') {
            finish(patchStreamingWavHeader(combined));
            return;
          }
        }
        finish(wavBuffer);
      });

      proc.stdin.on('error', () => {
        // Ignore EPIPE if ffmpeg exits early
      });
      proc.stdin.end(wavBuffer);
    } catch {
      finish(wavBuffer);
    }
  });
}

export async function synthesizeAlmaVoiceWav(
  params: SynthesizeAlmaVoiceParams,
): Promise<
  | { ok: true; wavBuffer: Buffer; cached: boolean }
  | { ok: false; status: number; error: string }
> {
  const kind = sanitizeAlmaTtsKind(params.kind);
  const mood = sanitizeAlmaTtsMood(params.mood);
  const prepared = prepareAlmaTtsInput(params.text, kind, params.hyphenatedSyllables);
  if (!prepared.ok) {
    return { ok: false, status: 400, error: prepared.error };
  }

  const cacheKey = getTtsCacheKey(prepared.text, mood, kind);
  const cached = getCachedWav(cacheKey);
  if (cached) {
    return { ok: true, wavBuffer: cached, cached: true };
  }

  const ai = getGeminiClient();
  if (!ai) {
    return {
      ok: false,
      status: 503,
      error: 'Layanan suara AI belum aktif karena GEMINI_API_KEY belum tersedia di server.',
    };
  }

  try {
    const style = buildAlmaTtsStylePrompt(mood, kind);

    // Primary: high-throughput gemini-3.8-flash-lite-tts with youthful Leda voice + native id-ID + Alma child style.
    // Falls back to Kore if Leda isn't accepted, and never retries redundantly on 429 quota limits.
    let wavBuffer: Buffer | null = null;
    try {
      wavBuffer = await requestGeminiTtsWav(
        ai,
        ALMA_TTS_MODEL,
        prepared.text,
        style,
        ALMA_TTS_PREBUILT_VOICE,
      );
    } catch (primaryErr) {
      if (isQuotaError(primaryErr)) {
        // Only try the voice-design model once if lite hit quota
        wavBuffer = await requestGeminiTtsWav(
          ai,
          ALMA_TTS_VOICE_DESIGN_MODEL,
          prepared.text,
          style,
        );
      } else {
        wavBuffer = await requestGeminiTtsWav(
          ai,
          ALMA_TTS_MODEL,
          prepared.text,
          style,
          'Kore',
        );
      }
    }

    if (!wavBuffer) {
      return {
        ok: false,
        status: 502,
        error: 'Model suara AI tidak mengembalikan data audio yang lengkap.',
      };
    }

    const childWavBuffer = await applyChildVocalTractProfile(wavBuffer);
    setCachedWav(cacheKey, childWavBuffer);
    return { ok: true, wavBuffer: childWavBuffer, cached: false };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal membuat suara AI Alma.';
    console.error('[ALMAHYRA TTS] Gemini TTS error:', message);
    return {
      ok: false,
      status: isQuotaError(err) ? 429 : 502,
      error: `Gagal menghasilkan suara AI: ${message}`,
    };
  }
}
