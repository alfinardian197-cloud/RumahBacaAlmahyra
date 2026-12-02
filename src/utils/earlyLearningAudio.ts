// Hybrid Real-Alma + Alma-Adapted AI Voice engine:
// 1. Plays real Alma voice clips (custom parent recordings + clarity-mastered solo clips from Alma's recording)
//    whenever an exact match exists.
// 2. Automatically uses Alma-adapted neural AI voice (POST /api/tts, id-ID, modeled after Alma's ~290Hz warm
//    natural 4-year-old Indonesian voice acoustics) with Blob LRU caching & sequential prefetch so ALL letters,
//    numbers, syllables, words, games, and stories always speak clearly and naturally.
// 3. Falls back smoothly to device Indonesian EYD speechSynthesis only when offline.
import {
  getCustomRecordedAlmaUrlSync,
  loadAlmaVoiceSettings,
  resolveBestAlmaClipUrlSync,
  resolveBuiltInAlmaClipUrl,
  warmAlmaVoiceBankCache,
} from './almaVoiceBank';
import {
  formatIndonesianSyllableForSpeech,
  formatIndonesianWordForSpeech,
  normalizeTextForIndonesianSpeech,
  selectBestIndonesianVoice,
  type SpeechPronunciationMode,
} from './indonesianPronunciation';

export const ALMA_REAL_GREETING_AUDIO_URL = '/assets/alma-voice/alma_sapa.wav';

export type AlmaVoiceMood = 'sapa' | 'pujian' | 'petunjuk' | 'semangat' | 'cerita';
export type AlmaVoiceKind = 'syllable' | 'word' | 'sentence';

let audioCtx: AudioContext | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let voiceListenerAttached = false;
let voicesWarmupDone = false;
let activeSequenceId = 0;
let activeSequenceTimer: number | null = null;
let activeAudioElement: HTMLAudioElement | null = null;
let activeBufferSource: AudioBufferSourceNode | null = null;
let activeFetchAbort: AbortController | null = null;

const decodedBufferCache = new Map<string, AudioBuffer>();
const MAX_CLIENT_AUDIO_CACHE = 200;
const clientAudioUrlCache = new Map<string, string>();
const inflightTtsRequests = new Map<string, Promise<string | null>>();

let aiTtsQuotaCooldownUntil = 0;

function getClientTtsCacheKey(
  text: string,
  kind: AlmaVoiceKind,
  mood: AlmaVoiceMood,
  hyphenatedSyllables?: string,
): string {
  return `v6::${kind}::${mood}::${hyphenatedSyllables ?? ''}::${text.trim()}`;
}

function cacheClientAudioUrl(key: string, url: string): void {
  if (clientAudioUrlCache.has(key)) {
    clientAudioUrlCache.delete(key);
  } else if (clientAudioUrlCache.size >= MAX_CLIENT_AUDIO_CACHE) {
    const oldest = clientAudioUrlCache.entries().next().value;
    if (oldest) {
      const [oldKey, oldUrl] = oldest;
      clientAudioUrlCache.delete(oldKey);
      try {
        URL.revokeObjectURL(oldUrl);
      } catch {
        // Ignore
      }
    }
  }
  clientAudioUrlCache.set(key, url);
}

async function fetchAdaptedAlmaVoiceUrl(params: {
  text: string;
  kind: AlmaVoiceKind;
  mood: AlmaVoiceMood;
  hyphenatedSyllables?: string;
  signal?: AbortSignal;
}): Promise<string | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return null;

  const trimmed = params.text.trim();
  if (!trimmed || trimmed.length > 900) return null;

  const key = getClientTtsCacheKey(trimmed, params.kind, params.mood, params.hyphenatedSyllables);
  const cached = clientAudioUrlCache.get(key);
  if (cached) {
    clientAudioUrlCache.delete(key);
    clientAudioUrlCache.set(key, cached);
    return cached;
  }

  const existingPromise = inflightTtsRequests.get(key);
  if (existingPromise) {
    return existingPromise;
  }

  if (Date.now() < aiTtsQuotaCooldownUntil) {
    return null;
  }

  const requestPromise = (async () => {
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: trimmed,
          kind: params.kind,
          mood: params.mood,
          hyphenatedSyllables: params.hyphenatedSyllables,
        }),
        signal: params.signal,
      });

      if (response.status === 429) {
        aiTtsQuotaCooldownUntil = Date.now() + 60_000;
        return null;
      }
      if (!response.ok) return null;
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('audio')) return null;

      const blob = await response.blob();
      if (blob.size < 44) return null;

      const objectUrl = URL.createObjectURL(blob);
      cacheClientAudioUrl(key, objectUrl);
      return objectUrl;
    } catch {
      return null;
    } finally {
      inflightTtsRequests.delete(key);
    }
  })();

  inflightTtsRequests.set(key, requestPromise);
  return requestPromise;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function stopActiveAudioPlayback(): void {
  if (activeFetchAbort) {
    try {
      activeFetchAbort.abort();
    } catch {
      // Ignore
    }
    activeFetchAbort = null;
  }
  if (activeBufferSource) {
    try {
      activeBufferSource.onended = null;
      activeBufferSource.stop();
      activeBufferSource.disconnect();
    } catch {
      // Ignore
    }
    activeBufferSource = null;
  }
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
      activeAudioElement.onended = null;
      activeAudioElement.onerror = null;
    } catch {
      // Ignore
    }
    activeAudioElement = null;
  }
}

const MASTER_VOLUME_STORAGE_KEY = 'almahyra_master_volume_v1';
let masterAudioVolume = (() => {
  try {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(MASTER_VOLUME_STORAGE_KEY);
      if (saved !== null) {
        const parsed = Number(saved);
        if (Number.isFinite(parsed)) return Math.min(1, Math.max(0, parsed));
      }
    }
  } catch {
    // Ignore
  }
  return 0.85;
})();

export function getMasterAudioVolume(): number {
  return masterAudioVolume;
}

export function setMasterAudioVolume(volume: number): number {
  const clamped = Math.min(1, Math.max(0, Number.isFinite(volume) ? volume : 0.85));
  masterAudioVolume = clamped;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(MASTER_VOLUME_STORAGE_KEY, String(clamped));
    }
  } catch {
    // Ignore
  }
  if (activeAudioElement) {
    activeAudioElement.volume = clamped;
  }
  if (bgmGainNode && audioCtx) {
    bgmGainNode.gain.setTargetAtTime(bgmEnabled ? clamped * 0.06 : 0.0001, audioCtx.currentTime, 0.08);
  }
  return clamped;
}

let bgmEnabled = false;
let bgmTimer: number | null = null;
let bgmGainNode: GainNode | null = null;
let bgmNoteIndex = 0;
const ARENA_BGM_NOTES = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46, 523.25, 659.25, 783.99, 1046.5];

export function isArenaBgmEnabled(): boolean {
  return bgmEnabled;
}

export function setArenaBgmEnabled(enabled: boolean): boolean {
  bgmEnabled = enabled;
  if (typeof window === 'undefined') return bgmEnabled;

  if (!enabled) {
    if (bgmTimer !== null) {
      window.clearInterval(bgmTimer);
      bgmTimer = null;
    }
    if (bgmGainNode && audioCtx) {
      try {
        bgmGainNode.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
      } catch {
        // Ignore
      }
    }
    return false;
  }

  const ctx = getAudioContext();
  if (!ctx) {
    bgmEnabled = false;
    return false;
  }

  if (!bgmGainNode) {
    bgmGainNode = ctx.createGain();
    bgmGainNode.gain.value = Math.max(0.001, masterAudioVolume * 0.055);
    bgmGainNode.connect(ctx.destination);
  } else {
    bgmGainNode.gain.setTargetAtTime(Math.max(0.001, masterAudioVolume * 0.055), ctx.currentTime, 0.08);
  }

  const playNextBgmNote = () => {
    if (!bgmEnabled || !audioCtx || !bgmGainNode) return;
    try {
      const now = audioCtx.currentTime;
      const freq = ARENA_BGM_NOTES[bgmNoteIndex % ARENA_BGM_NOTES.length];
      bgmNoteIndex += 1;
      const osc = audioCtx.createOscillator();
      const env = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      env.gain.setValueAtTime(0.001, now);
      env.gain.exponentialRampToValueAtTime(1, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(env);
      env.connect(bgmGainNode);
      osc.start(now);
      osc.stop(now + 0.45);
    } catch {
      // Ignore
    }
  };

  if (bgmTimer !== null) {
    window.clearInterval(bgmTimer);
  }
  playNextBgmNote();
  bgmTimer = window.setInterval(playNextBgmNote, 560);
  return true;
}

function playHtmlAudioUrl(
  url: string,
  runId: number,
  tempo: number,
  onEnd?: () => void,
): Promise<boolean> {
  return new Promise((resolve) => {
    if (runId !== activeSequenceId || typeof window === 'undefined') {
      resolve(false);
      return;
    }
    try {
      stopActiveAudioPlayback();
      const audio = new Audio(url);
      audio.volume = masterAudioVolume;
      // Keep native 1.0x when close to 1.0 to avoid browser WSOLA resampling artifacts on neural WAVs
      if (Number.isFinite(tempo) && Math.abs(tempo - 1) >= 0.03) {
        audio.playbackRate = Math.min(1.3, Math.max(0.75, tempo));
      }
      activeAudioElement = audio;

      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        if (activeAudioElement === audio) {
          activeAudioElement = null;
        }
        onEnd?.();
        resolve(ok);
      };

      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => finish(false));
      }
    } catch {
      onEnd?.();
      resolve(false);
    }
  });
}

/**
 * Plays a real Alma audio clip with optional Web Audio vocal-clarity EQ (high-pass rumble filter
 * + gentle presence articulation lift + smooth dynamics) and exact tempo control.
 */
async function playRealAlmaUrl(
  url: string,
  runId: number,
  options?: { tempoOverride?: number; onEnd?: () => void },
): Promise<boolean> {
  if (runId !== activeSequenceId || typeof window === 'undefined') {
    return false;
  }

  const settings = loadAlmaVoiceSettings();
  const tempo =
    options?.tempoOverride && Number.isFinite(options.tempoOverride)
      ? Math.min(1.2, Math.max(0.8, options.tempoOverride))
      : settings.tempo;

  const ctx = settings.clarityBoost ? getAudioContext() : null;
  if (!ctx || typeof fetch === 'undefined') {
    return playHtmlAudioUrl(url, runId, tempo, options?.onEnd);
  }

  try {
    let buffer = decodedBufferCache.get(url);
    if (!buffer) {
      const response = await fetch(url);
      if (!response.ok) {
        return playHtmlAudioUrl(url, runId, tempo, options?.onEnd);
      }
      const arrayBuf = await response.arrayBuffer();
      buffer = await ctx.decodeAudioData(arrayBuf.slice(0));
      if (decodedBufferCache.size >= 80) {
        const oldest = decodedBufferCache.keys().next().value;
        if (oldest) decodedBufferCache.delete(oldest);
      }
      decodedBufferCache.set(url, buffer);
    }

    if (runId !== activeSequenceId) return false;
    stopActiveAudioPlayback();

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = tempo;

    // Gentle vocal articulation chain: removes low rumble & lifts clarity around 2.8kHz
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 110;

    const presence = ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 2800;
    presence.Q.value = 1.2;
    presence.gain.value = 2.4;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.ratio.value = 2.2;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.08;

    source.connect(highpass);
    highpass.connect(presence);
    presence.connect(compressor);
    compressor.connect(ctx.destination);

    activeBufferSource = source;

    return await new Promise<boolean>((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        if (activeBufferSource === source) {
          activeBufferSource = null;
        }
        options?.onEnd?.();
        resolve(true);
      };
      source.onended = done;
      source.start(0);
    });
  } catch {
    return playHtmlAudioUrl(url, runId, tempo, options?.onEnd);
  }
}

function ensureVoicesWarm(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const synth = window.speechSynthesis;
  if (!voiceListenerAttached) {
    voiceListenerAttached = true;
    const refresh = () => {
      try {
        const list = synth.getVoices();
        if (list.length > 0) cachedVoices = list;
      } catch {
        // Ignore
      }
    };
    refresh();
    try {
      synth.addEventListener?.('voiceschanged', refresh);
    } catch {
      synth.onvoiceschanged = refresh;
    }
  }
  try {
    const live = synth.getVoices();
    if (live.length > 0) {
      cachedVoices = live;
    }
  } catch {
    // Ignore
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  ensureVoicesWarm();
}

export function getIndonesianSpeechVoice(): SpeechSynthesisVoice | null {
  const voices = ensureVoicesWarm();
  return selectBestIndonesianVoice(voices);
}

function getPronunciationMode(voice: SpeechSynthesisVoice | null): SpeechPronunciationMode {
  return voice ? 'id' : 'fallback';
}

function withReadyVoices(callback: (voice: SpeechSynthesisVoice | null) => void): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callback(null);
    return;
  }

  const existing = ensureVoicesWarm();
  if (existing.length > 0 || voicesWarmupDone) {
    voicesWarmupDone = true;
    callback(selectBestIndonesianVoice(existing));
    return;
  }

  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    voicesWarmupDone = true;
    callback(selectBestIndonesianVoice(ensureVoicesWarm()));
  };

  const timer = window.setTimeout(finish, 120);
  try {
    const onChanged = () => {
      window.clearTimeout(timer);
      window.speechSynthesis.removeEventListener?.('voiceschanged', onChanged);
      finish();
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', onChanged);
  } catch {
    window.clearTimeout(timer);
    finish();
  }
}

function speakWithOfflineDeviceFallback(
  text: string,
  runId: number,
  options?: {
    kind?: AlmaVoiceKind;
    hyphenatedSyllables?: string;
    rate?: number;
    pitch?: number;
    rawPhonetic?: boolean;
    onEnd?: () => void;
  },
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return;
  }

  withReadyVoices((voice) => {
    if (runId !== activeSequenceId) return;
    try {
      const settings = loadAlmaVoiceSettings();
      const mode = getPronunciationMode(voice);
      let spokenText: string;
      if (options?.rawPhonetic) {
        spokenText = text.trim();
      } else if (options?.kind === 'syllable') {
        spokenText = formatIndonesianSyllableForSpeech(text, mode);
      } else if (options?.kind === 'word') {
        spokenText = formatIndonesianWordForSpeech(text, options.hyphenatedSyllables, mode);
      } else {
        spokenText = normalizeTextForIndonesianSpeech(text, mode);
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(spokenText);
      utterance.lang = voice?.lang || 'id-ID';
      utterance.rate = Math.min(
        1.15,
        Math.max(0.75, (options?.rate ?? (options?.kind === 'syllable' ? 0.85 : 0.92)) * settings.tempo),
      );
      // Child-friendly Indonesian pitch when offline or quota-limited (avoids adult register)
      utterance.pitch = options?.pitch ?? 1.34;
      utterance.volume = masterAudioVolume;
      if (voice) {
        try {
          utterance.voice = voice;
        } catch {
          // Keep lang = 'id-ID' if browser rejects voice assignment
        }
      }

      if (options?.onEnd) {
        let called = false;
        const done = () => {
          if (called) return;
          called = true;
          options.onEnd?.();
        };
        utterance.onend = done;
        utterance.onerror = done;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      options?.onEnd?.();
    }
  });
}

export function playToneSequence(
  notes: Array<{ freq: number; duration: number; delay: number; type?: OscillatorType }>,
  muted = false,
): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = note.type ?? 'triangle';
      osc.frequency.setValueAtTime(note.freq, now + note.delay);

      gain.gain.setValueAtTime(0.001, now + note.delay);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.002, 0.14 * masterAudioVolume), now + note.delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + note.delay + note.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.delay);
      osc.stop(now + note.delay + note.duration + 0.02);
    }
  } catch {
    // Ignore audio context restrictions
  }
}

export function playTapSound(muted = false): void {
  playToneSequence([{ freq: 523.25, duration: 0.09, delay: 0, type: 'sine' }], muted);
}

export function playSuccessSound(muted = false): void {
  playToneSequence(
    [
      { freq: 523.25, duration: 0.14, delay: 0, type: 'triangle' },
      { freq: 659.25, duration: 0.14, delay: 0.1, type: 'triangle' },
      { freq: 783.99, duration: 0.24, delay: 0.2, type: 'triangle' },
    ],
    muted,
  );
}

export function playStarFanfare(muted = false): void {
  playToneSequence(
    [
      { freq: 523.25, duration: 0.12, delay: 0, type: 'triangle' },
      { freq: 659.25, duration: 0.12, delay: 0.09, type: 'triangle' },
      { freq: 783.99, duration: 0.12, delay: 0.18, type: 'triangle' },
      { freq: 1046.5, duration: 0.3, delay: 0.27, type: 'sine' },
    ],
    muted,
  );
}

export function playHintSound(muted = false): void {
  playToneSequence(
    [
      { freq: 392.0, duration: 0.14, delay: 0, type: 'sine' },
      { freq: 349.23, duration: 0.18, delay: 0.12, type: 'sine' },
    ],
    muted,
  );
}

export function stopIndonesianSpeech(): void {
  activeSequenceId += 1;
  if (activeSequenceTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(activeSequenceTimer);
    activeSequenceTimer = null;
  }
  stopActiveAudioPlayback();
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

/**
 * Plays a specific real Alma voice slot by key (custom recording first, then pre-mastered clip).
 */
export function playAlmaSlotAudio(
  slotKey: string,
  options?: { muted?: boolean; onEnd?: () => void },
): void {
  if (options?.muted || typeof window === 'undefined') {
    options?.onEnd?.();
    return;
  }
  stopIndonesianSpeech();
  const runId = activeSequenceId;

  void (async () => {
    await warmAlmaVoiceBankCache();
    if (runId !== activeSequenceId) return;
    const url =
      getCustomRecordedAlmaUrlSync(slotKey) ?? resolveBuiltInAlmaClipUrl(slotKey);
    if (!url) {
      options?.onEnd?.();
      return;
    }
    await playRealAlmaUrl(url, runId, { onEnd: options?.onEnd });
  })();
}

/**
 * Plays Alma's authentic clarity-mastered greeting clip ("Halo, namaku Alma!").
 */
export function playAlmaRealGreeting(muted = false, onEnd?: () => void): void {
  playAlmaSlotAudio('sapa', { muted, onEnd });
}

export interface SpeakIndonesianOptions {
  muted?: boolean;
  mood?: AlmaVoiceMood;
  kind?: AlmaVoiceKind;
  hyphenatedSyllables?: string;
  rate?: number;
  pitch?: number;
  rawPhonetic?: boolean;
  onEnd?: () => void;
}

/**
 * Speaks Indonesian text naturally:
 * 1. Exact Real Alma recording (parent-recorded or clarity-mastered solo clip) when matched.
 * 2. Alma-adapted natural AI voice (POST /api/tts, id-ID) by default so ALL features speak cleanly.
 * 3. Offline device Indonesian EYD speechSynthesis safety net.
 */
export function speakIndonesian(text: string, options?: SpeakIndonesianOptions): void {
  const trimmed = text.trim();
  if (!trimmed || options?.muted) {
    options?.onEnd?.();
    return;
  }
  if (typeof window === 'undefined') {
    options?.onEnd?.();
    return;
  }

  stopIndonesianSpeech();
  const runId = activeSequenceId;
  const kind: AlmaVoiceKind = options?.kind ?? 'sentence';
  const mood: AlmaVoiceMood = options?.mood ?? 'sapa';

  void (async () => {
    await warmAlmaVoiceBankCache();
    if (runId !== activeSequenceId) return;

    // 1. Exact real Alma recording first
    const matchedClip = resolveBestAlmaClipUrlSync(trimmed, { kind, mood });
    if (matchedClip) {
      const played = await playRealAlmaUrl(matchedClip.url, runId, {
        onEnd: options?.onEnd,
      });
      if (played || runId !== activeSequenceId) return;
    }

    const settings = loadAlmaVoiceSettings();

    // 2. Alma-adapted natural AI voice (default ON)
    if (settings.useAdaptedAiVoice) {
      const controller = new AbortController();
      activeFetchAbort = controller;

      const aiAudioUrl = await fetchAdaptedAlmaVoiceUrl({
        text: trimmed.slice(0, 900),
        kind,
        mood,
        hyphenatedSyllables: options?.hyphenatedSyllables,
        signal: controller.signal,
      });

      if (runId !== activeSequenceId) return;

      if (aiAudioUrl) {
        // Respect user's explicit tempo setting (or explicit slow/fast reader slider);
        // keep 1.0x native for normal speeds so neural audio has zero resampling distortion.
        const explicitSliderRate =
          options?.rate && Number.isFinite(options.rate) && (options.rate < 0.88 || options.rate > 1.08)
            ? options.rate
            : null;
        const effectiveTempo = explicitSliderRate ?? settings.tempo;
        const played = await playHtmlAudioUrl(aiAudioUrl, runId, effectiveTempo, options?.onEnd);
        if (played || runId !== activeSequenceId) return;
      }
    }

    // 3. Offline / fallback safety net so no feature goes silent
    if (runId === activeSequenceId) {
      speakWithOfflineDeviceFallback(trimmed, runId, options);
    }
  })();
}

export function speakIndonesianSyllable(
  syllable: string,
  options?: { muted?: boolean; mood?: AlmaVoiceMood; onEnd?: () => void },
): void {
  if (!syllable.trim() || options?.muted) {
    options?.onEnd?.();
    return;
  }
  speakIndonesian(syllable.trim(), {
    muted: options?.muted,
    kind: 'syllable',
    mood: options?.mood ?? 'sapa',
    rate: 0.9,
    onEnd: options?.onEnd,
  });
}

export function speakIndonesianWord(
  word: string,
  hyphenatedSyllables?: string,
  options?: { muted?: boolean; mood?: AlmaVoiceMood; onEnd?: () => void },
): void {
  if (!word.trim() || options?.muted) {
    options?.onEnd?.();
    return;
  }
  speakIndonesian(word.trim(), {
    muted: options?.muted,
    kind: 'word',
    mood: options?.mood ?? 'sapa',
    hyphenatedSyllables,
    rate: 0.94,
    onEnd: options?.onEnd,
  });
}

export interface SpeechSequenceStep {
  text: string;
  kind: 'syllable' | 'word' | 'sentence';
  hyphenatedSyllables?: string;
  mood?: AlmaVoiceMood;
}

/**
 * Speaks a sequence of syllables/words step-by-step using real Alma clips when recorded
 * and Alma-adapted natural AI voice with automatic next-step prefetch otherwise.
 */
export function speakIndonesianSequence(
  steps: SpeechSequenceStep[],
  options?: {
    muted?: boolean;
    mood?: AlmaVoiceMood;
    pauseMs?: number;
    onStepStart?: (index: number) => void;
    onEnd?: () => void;
  },
): void {
  if (!steps.length || options?.muted) {
    options?.onEnd?.();
    return;
  }
  if (typeof window === 'undefined') {
    options?.onEnd?.();
    return;
  }

  stopIndonesianSpeech();
  const runId = activeSequenceId;
  const pauseMs = options?.pauseMs ?? 180;
  const defaultMood: AlmaVoiceMood = options?.mood ?? 'sapa';

  const playAt = (index: number) => {
    if (runId !== activeSequenceId) return;
    if (index >= steps.length) {
      options?.onEnd?.();
      return;
    }

    const step = steps[index];
    const stepMood = step.mood ?? defaultMood;
    options?.onStepStart?.(index);

    const scheduleNext = (delay = pauseMs) => {
      if (runId !== activeSequenceId) return;
      activeSequenceTimer = window.setTimeout(() => {
        activeSequenceTimer = null;
        playAt(index + 1);
      }, delay);
    };

    void (async () => {
      await warmAlmaVoiceBankCache();
      if (runId !== activeSequenceId) return;

      const settings = loadAlmaVoiceSettings();

      // Warm up the next step via adapted AI TTS if not already covered by a real recording
      const nextStep = steps[index + 1];
      if (nextStep && settings.useAdaptedAiVoice) {
        const nextMatch = resolveBestAlmaClipUrlSync(nextStep.text, {
          kind: nextStep.kind,
          mood: nextStep.mood ?? defaultMood,
        });
        if (!nextMatch) {
          void fetchAdaptedAlmaVoiceUrl({
            text: nextStep.text,
            kind: nextStep.kind,
            mood: nextStep.mood ?? defaultMood,
            hyphenatedSyllables: nextStep.hyphenatedSyllables,
          });
        }
      }

      // 1. Exact real Alma recording first
      const matchedClip = resolveBestAlmaClipUrlSync(step.text, {
        kind: step.kind,
        mood: stepMood,
      });
      if (matchedClip) {
        const played = await playRealAlmaUrl(matchedClip.url, runId);
        if (runId !== activeSequenceId) return;
        if (played) {
          scheduleNext(pauseMs);
          return;
        }
      }

      // 2. Alma-adapted natural AI voice
      if (settings.useAdaptedAiVoice) {
        const controller = new AbortController();
        activeFetchAbort = controller;
        const aiAudioUrl = await fetchAdaptedAlmaVoiceUrl({
          text: step.text,
          kind: step.kind,
          mood: stepMood,
          hyphenatedSyllables: step.hyphenatedSyllables,
          signal: controller.signal,
        });

        if (runId !== activeSequenceId) return;

        if (aiAudioUrl) {
          const played = await playHtmlAudioUrl(aiAudioUrl, runId, settings.tempo);
          if (runId !== activeSequenceId) return;
          if (played) {
            scheduleNext(pauseMs);
            return;
          }
        }
      }

      // 3. Offline fallback
      if (runId === activeSequenceId) {
        speakWithOfflineDeviceFallback(step.text, runId, {
          kind: step.kind,
          hyphenatedSyllables: step.hyphenatedSyllables,
          onEnd: () => scheduleNext(pauseMs),
        });
      }
    })();
  };

  playAt(0);
}

export const PRAISE_MESSAGES = [
  'Hebat sekali! Kamu pintar sekali hari ini!',
  'Wah, luar biasa! Bintangmu bertambah!',
  'Keren banget! Ayo lanjut belajar lagi ya!',
  'Pintar sekali! Alma bangga padamu!',
  'Hore! Jawabanmu benar, kamu juara cilik!',
];

export const HINT_MESSAGES = [
  'Tidak apa-apa, yuk coba lagi pelan-pelan ya!',
  'Hampir benar! Coba perhatikan gambar atau suaranya lagi.',
  'Semangat! Kamu pasti bisa, ayo pilih sekali lagi.',
];

export function pickRandomPraise(seed = Date.now()): string {
  return PRAISE_MESSAGES[Math.abs(seed) % PRAISE_MESSAGES.length];
}

export function pickRandomHint(seed = Date.now()): string {
  return HINT_MESSAGES[Math.abs(seed) % HINT_MESSAGES.length];
}

/**
 * Pronounces an English word clearly using en-US Web Speech voice,
 * optionally followed by its Indonesian translation spoken by Kak Alma.
 */
export function speakEnglishWithIndonesian(
  englishText: string,
  indonesianMeaning?: string,
  options?: { muted?: boolean; onEnd?: () => void },
): void {
  const cleanEn = englishText.trim();
  if (!cleanEn || options?.muted || typeof window === 'undefined') {
    options?.onEnd?.();
    return;
  }

  stopIndonesianSpeech();
  const runId = activeSequenceId;

  const speakMeaningAfter = () => {
    if (runId !== activeSequenceId) return;
    if (indonesianMeaning && indonesianMeaning.trim()) {
      speakIndonesian(`Artinya ${indonesianMeaning.trim()}`, {
        muted: options?.muted,
        mood: 'sapa',
        onEnd: options?.onEnd,
      });
    } else {
      options?.onEnd?.();
    }
  };

  if (!('speechSynthesis' in window)) {
    speakMeaningAfter();
    return;
  }

  try {
    const voices = ensureVoicesWarm();
    const enVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('en')) ??
      null;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanEn);
    utterance.lang = enVoice?.lang || 'en-US';
    utterance.rate = 0.88;
    utterance.pitch = 1.18;
    utterance.volume = masterAudioVolume;
    if (enVoice) {
      try {
        utterance.voice = enVoice;
      } catch {
        // Keep en-US lang
      }
    }

    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      if (runId === activeSequenceId) {
        activeSequenceTimer = window.setTimeout(() => {
          activeSequenceTimer = null;
          speakMeaningAfter();
        }, 220);
      }
    };
    utterance.onend = done;
    utterance.onerror = done;
    window.speechSynthesis.speak(utterance);
  } catch {
    speakMeaningAfter();
  }
}
