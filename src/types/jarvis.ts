export type JarvisStatus =
  | 'READY'
  | 'LISTENING'
  | 'THINKING'
  | 'SPEAKING'
  | 'ERROR';

export type VoiceEngine = 'gemini-tts' | 'speech-synthesis';

export type GeminiVoiceName = 'Fenrir' | 'Puck' | 'Kore' | 'Zephyr' | 'Charon';

export type JarvisTheme = 'cyan' | 'amber' | 'blue';

export interface JarvisSettings {
  voiceEngine: VoiceEngine;
  geminiVoice: GeminiVoiceName;
  speechRate: number; // 0.8 to 1.3
  speechPitch: number; // 0.8 to 1.2
  sfxEnabled: boolean;
  theme: JarvisTheme;
  micSensitivity: number; // 0 to 100
  isMuted: boolean;
  autoListen: boolean; // Continuous voice-to-voice
}

export interface ChatMessageMemory {
  role: 'user' | 'model';
  text: string;
}

export interface AudioMetrics {
  frequency: number;
  energy: number;
  rms: number;
  peak: number;
}
