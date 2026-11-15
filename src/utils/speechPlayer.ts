import { cleanArabicSpokenScript, configureMaleArabicUtterance, splitArabicSpeechChunks } from './arabicVoiceCleaner';

export type VoiceEngineMode = 'neural' | 'browser';

export interface PlayVoiceCallbacks {
  onStart?: (mode: VoiceEngineMode) => void;
  onChunkProgress?: (chunkIdx: number, totalChunks: number) => void;
  onEnd?: () => void;
  onError?: (errMessage: string) => void;
}

export interface PlayVoiceOptions extends PlayVoiceCallbacks {
  directAudioBase64?: string;
  speedMultiplier?: number;
  preferServerTTS?: boolean;
}

// Session-level audio cache to avoid redundant server TTS calls
const ttsCache = new Map<string, { audioBase64?: string; text: string }>();

let currentAudioEl: HTMLAudioElement | null = null;
let chromeKeepAliveTimer: number | null = null;
let playbackToken = 0; // incremented on stop/new play to invalidate in-flight async loops
let isPausedState = false;
let isPlayingState = false;
let currentMode: VoiceEngineMode = 'browser';

function clearKeepAlive() {
  if (chromeKeepAliveTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(chromeKeepAliveTimer);
    chromeKeepAliveTimer = null;
  }
}

export function stopDoctorVoice() {
  playbackToken++;
  isPlayingState = false;
  isPausedState = false;
  clearKeepAlive();

  if (currentAudioEl) {
    try {
      currentAudioEl.onended = null;
      currentAudioEl.onerror = null;
      currentAudioEl.pause();
      currentAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudioEl = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function pauseDoctorVoice() {
  if (currentAudioEl && !currentAudioEl.paused) {
    currentAudioEl.pause();
    isPausedState = true;
    isPlayingState = false;
    return true;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
    window.speechSynthesis.pause();
    isPausedState = true;
    isPlayingState = false;
    return true;
  }

  return false;
}

export function resumeDoctorVoice() {
  if (currentAudioEl && currentAudioEl.paused && currentAudioEl.currentTime > 0) {
    currentAudioEl.play().catch(() => {});
    isPausedState = false;
    isPlayingState = true;
    return true;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
    isPausedState = false;
    isPlayingState = true;
    return true;
  }

  return false;
}

export function getVoiceState() {
  return {
    isPlaying: isPlayingState,
    isPaused: isPausedState,
    mode: currentMode,
  };
}

/**
 * Plays a sequence of short Arabic speech chunks via Web SpeechSynthesis so
 * desktop Chrome & Android never stall or crackle mid-paragraph.
 */
function playChunkedBrowserSpeech(
  rawText: string,
  speedMultiplier: number,
  myToken: number,
  callbacks: PlayVoiceCallbacks
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    isPlayingState = false;
    callbacks.onError?.('متصفحك لا يدعم النطق الصوتي.');
    callbacks.onEnd?.();
    return;
  }

  const chunks = splitArabicSpeechChunks(rawText, 125);
  if (chunks.length === 0) {
    isPlayingState = false;
    callbacks.onEnd?.();
    return;
  }

  currentMode = 'browser';
  isPlayingState = true;
  isPausedState = false;
  callbacks.onStart?.('browser');

  // Chrome Web Speech pause/stall workaround every 9 seconds
  clearKeepAlive();
  chromeKeepAliveTimer = window.setInterval(() => {
    if (playbackToken !== myToken) {
      clearKeepAlive();
      return;
    }
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused && !isPausedState) {
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
    }
  }, 9000);

  let idx = 0;

  const speakNext = () => {
    if (playbackToken !== myToken) return;
    if (idx >= chunks.length) {
      clearKeepAlive();
      isPlayingState = false;
      isPausedState = false;
      callbacks.onEnd?.();
      return;
    }

    const chunk = chunks[idx];
    callbacks.onChunkProgress?.(idx, chunks.length);

    const utterance = configureMaleArabicUtterance(chunk, speedMultiplier);

    utterance.onend = () => {
      if (playbackToken !== myToken) return;
      idx++;
      // Tiny 70ms breathing pause between phrases improves clarity dramatically
      setTimeout(speakNext, 70);
    };

    utterance.onerror = (ev: any) => {
      if (playbackToken !== myToken) return;
      // If interrupted or canceled cleanly, stop quietly; otherwise skip bad chunk
      if (ev?.error === 'canceled' || ev?.error === 'interrupted') {
        clearKeepAlive();
        isPlayingState = false;
        return;
      }
      idx++;
      setTimeout(speakNext, 80);
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      clearKeepAlive();
      isPlayingState = false;
      callbacks.onError?.('تعذر تشغيل النطق في المتصفح.');
      callbacks.onEnd?.();
    }
  };

  speakNext();
}

/**
 * Primary Doctor Speech Entrypoint:
 * 1) Plays direct base64 audio if supplied.
 * 2) Otherwise calls /api/smart-doctor/tts for studio Neural Arabic Voice (OpenAI / Gemini TTS).
 * 3) Falls back seamlessly to chunked Classical Arabic browser speech if server neural TTS is unconfigured.
 */
export async function playDoctorVoice(rawText: string, options: PlayVoiceOptions = {}) {
  stopDoctorVoice();
  const myToken = playbackToken;

  const {
    directAudioBase64,
    speedMultiplier = 1.0,
    preferServerTTS = true,
    onStart,
    onChunkProgress,
    onEnd,
    onError,
  } = options;

  const cleanText = cleanArabicSpokenScript(rawText);
  if (!cleanText && !directAudioBase64) {
    onEnd?.();
    return;
  }

  const playBase64Audio = (audioDataUrl: string): Promise<boolean> => {
    return new Promise((resolve) => {
      if (playbackToken !== myToken) {
        resolve(false);
        return;
      }
      try {
        const audio = new Audio(audioDataUrl);
        audio.playbackRate = Math.max(0.7, Math.min(1.5, speedMultiplier));
        currentAudioEl = audio;
        currentMode = 'neural';
        isPlayingState = true;
        isPausedState = false;

        audio.onended = () => {
          if (playbackToken === myToken) {
            isPlayingState = false;
            isPausedState = false;
            currentAudioEl = null;
            onEnd?.();
          }
        };

        audio.onerror = () => {
          if (playbackToken === myToken) {
            currentAudioEl = null;
          }
          resolve(false);
        };

        audio
          .play()
          .then(() => {
            if (playbackToken === myToken) {
              onStart?.('neural');
              resolve(true);
            } else {
              audio.pause();
              resolve(false);
            }
          })
          .catch(() => {
            currentAudioEl = null;
            resolve(false);
          });
      } catch {
        resolve(false);
      }
    });
  };

  // 1. Direct pre-rendered base64 audio
  if (directAudioBase64) {
    const ok = await playBase64Audio(directAudioBase64);
    if (ok || playbackToken !== myToken) return;
  }

  // 2. Check session cache or request Studio Neural TTS from backend
  if (preferServerTTS && cleanText) {
    const cacheKey = cleanText.slice(0, 500);
    let cached = ttsCache.get(cacheKey);

    if (!cached) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 11000);
        const res = await fetch('/api/smart-doctor/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: cleanText }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (playbackToken !== myToken) return;

        if (res.ok) {
          const data = await res.json();
          cached = { audioBase64: data?.audioBase64, text: data?.text || cleanText };
          // Only cache negative results briefly if we didn't get neural audio,
          // and always cache positive neural audio to save API calls.
          if (cached.audioBase64) {
            ttsCache.set(cacheKey, cached);
          }
        }
      } catch {
        // Network error or timeout — proceed smoothly to browser speech
      }
    }

    if (playbackToken !== myToken) return;

    if (cached?.audioBase64) {
      const ok = await playBase64Audio(cached.audioBase64);
      if (ok || playbackToken !== myToken) return;
    }
  }

  if (playbackToken !== myToken) return;

  // 3. Fallback: Glitch-free phrase-chunked Classical Arabic browser speech
  playChunkedBrowserSpeech(cleanText, speedMultiplier, myToken, {
    onStart,
    onChunkProgress,
    onEnd,
    onError,
  });
}
