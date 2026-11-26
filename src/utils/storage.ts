import { JarvisSettings } from '../types/jarvis';

const STORAGE_KEY = 'jarvis_ai_preferences_v1';

export const DEFAULT_SETTINGS: JarvisSettings = {
  voiceEngine: 'speech-synthesis',
  geminiVoice: 'Fenrir',
  speechRate: 1.05,
  speechPitch: 1.0,
  sfxEnabled: true,
  theme: 'cyan',
  micSensitivity: 40,
  isMuted: false,
  autoListen: true,
};

export function loadSettings(): JarvisSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch (err) {
    console.warn('Could not load JARVIS settings from LocalStorage, using defaults:', err);
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: JarvisSettings): void {
  if (typeof window === 'undefined') return;
  try {
    // Only save settings, never conversation logs or transcripts
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn('Could not save JARVIS settings to LocalStorage:', err);
  }
}
