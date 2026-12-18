import type { WordEntry } from '../types/atlas';

let selectedVoice: SpeechSynthesisVoice | null = null;
let voicesInitialized = false;
let activeAudioEl: HTMLAudioElement | null = null;
const missingAudioCache = new Set<string>();

function pickBestEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find(
      (v) =>
        /en[-_]US/i.test(v.lang) &&
        /Samantha|Alex|Ava|Allison|Google US English|Natural|Zira|Jenny|Daniel/i.test(v.name),
    ) ||
    voices.find((v) => /en[-_]US/i.test(v.lang)) ||
    voices.find((v) => /^en/i.test(v.lang)) ||
    null
  );
}

export function initSpeechVoices(): void {
  if (voicesInitialized || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  voicesInitialized = true;
  selectedVoice = pickBestEnglishVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    selectedVoice = pickBestEnglishVoice();
  };
}

/** 停止当前正在播放的本地音频或系统朗读 */
export function stopSpeech(): void {
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export interface SpeakOptions {
  slow?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onUnsupported?: () => void;
}

function speakViaWebSpeech(text: string, options: SpeakOptions): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onEnd?.();
    options.onUnsupported?.();
    return;
  }

  initSpeechVoices();
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  if (!selectedVoice) selectedVoice = pickBestEnglishVoice();
  if (selectedVoice) utterance.voice = selectedVoice;
  utterance.rate = options.slow ? 0.68 : 0.92;
  utterance.pitch = 1.02;

  utterance.onstart = () => options.onStart?.();
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = () => options.onEnd?.();

  options.onStart?.();
  window.speechSynthesis.speak(utterance);
}

/**
 * 朗读完整英文句子（用于例句朗读，基于 Web Speech API，兼容 iPad Safari）。
 */
export function speakText(text: string, options: SpeakOptions = {}): void {
  if (!text.trim()) return;
  stopSpeech();
  speakViaWebSpeech(text, options);
}

/**
 * 统一语音播放器：
 * 1. 优先尝试播放本地离线 MP3（word.audioUrl 或 ./audio/{id}.mp3），支持 0.7x 慢速变速；
 * 2. 若 MP3 不存在或 iPad 自动播放策略拦截失败，自动平滑降级到浏览器 Web Speech API。
 */
export function speakWord(word: WordEntry, options: SpeakOptions = {}): void {
  stopSpeech();

  const resolvedUrl =
    word.audioUrl || `./audio/${encodeURIComponent(word.id)}.mp3`;

  if (missingAudioCache.has(resolvedUrl)) {
    speakViaWebSpeech(word.word, options);
    return;
  }

  try {
    const audio = new Audio(resolvedUrl);
    audio.preload = 'auto';
    audio.playbackRate = options.slow ? 0.7 : 1.0;
    activeAudioEl = audio;

    let fellBack = false;
    const fallback = () => {
      if (fellBack) return;
      fellBack = true;
      missingAudioCache.add(resolvedUrl);
      if (activeAudioEl === audio) activeAudioEl = null;
      speakViaWebSpeech(word.word, options);
    };

    audio.onplaying = () => options.onStart?.();
    audio.onended = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      options.onEnd?.();
    };
    audio.onerror = fallback;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        fallback();
      });
    }
  } catch {
    speakViaWebSpeech(word.word, options);
  }
}
