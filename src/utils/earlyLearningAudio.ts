// Indonesian speech synthesis & gentle synthesized sound effects for ages 3–6

let audioCtx: AudioContext | null = null;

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
      gain.gain.exponentialRampToValueAtTime(0.14, now + note.delay + 0.02);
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
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

export function speakIndonesian(
  text: string,
  options?: { muted?: boolean; rate?: number; pitch?: number; onEnd?: () => void },
): void {
  if (!text.trim() || options?.muted) {
    options?.onEnd?.();
    return;
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    utterance.rate = options?.rate ?? 0.92;
    utterance.pitch = options?.pitch ?? 1.1;

    const voices = window.speechSynthesis.getVoices();
    const indonesianVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('id')) ||
      voices.find((v) => v.lang.toLowerCase().includes('ms'));
    if (indonesianVoice) {
      utterance.voice = indonesianVoice;
    }

    if (options?.onEnd) {
      utterance.onend = options.onEnd;
      utterance.onerror = options.onEnd;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    options?.onEnd?.();
  }
}

export const PRAISE_MESSAGES = [
  'Hebat sekali! Kamu pintar sekali hari ini!',
  'Wah, luar biasa! Bintangmu bertambah!',
  'Keren banget! Ayo lanjut belajar lagi ya!',
  'Pintar sekali! Kak Alma bangga padamu!',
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
