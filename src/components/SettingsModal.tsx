import React from 'react';
import { JarvisSettings, VoiceEngine, GeminiVoiceName, JarvisTheme } from '../types/jarvis';
import { X, Volume2, Sparkles, Sliders, Mic, RefreshCw } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: JarvisSettings;
  onUpdateSettings: (updates: Partial<JarvisSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-2xl bg-slate-900/95 border border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.15)] p-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-cyan-500/20 mb-6">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h2 className="font-display text-lg font-semibold text-slate-100 tracking-wide">
              SYSTEM CONFIGURATION
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6 text-sm">
          {/* Voice Engine Selector */}
          <div>
            <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-2">
              Voice Engine
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ voiceEngine: 'gemini-tts' })}
                className={`p-3 rounded-xl border text-left transition-all ${
                  settings.voiceEngine === 'gemini-tts'
                    ? 'border-cyan-400 bg-cyan-950/40 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                    : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="font-semibold text-xs flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  Gemini Neural Audio
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Gemini Flash Lite TTS with natural human tone
                </div>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ voiceEngine: 'speech-synthesis' })}
                className={`p-3 rounded-xl border text-left transition-all ${
                  settings.voiceEngine === 'speech-synthesis'
                    ? 'border-cyan-400 bg-cyan-950/40 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                    : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="font-semibold text-xs flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                  System British Synth
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Zero-latency browser speech synthesis
                </div>
              </button>
            </div>
          </div>

          {/* Gemini Voice Persona (if gemini-tts selected) */}
          {settings.voiceEngine === 'gemini-tts' && (
            <div>
              <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-2">
                Neural Voice Persona
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Fenrir', 'Puck', 'Kore'] as GeminiVoiceName[]).map((vName) => (
                  <button
                    key={vName}
                    type="button"
                    onClick={() => onUpdateSettings({ geminiVoice: vName })}
                    className={`py-2 px-3 rounded-lg border text-xs font-medium transition-all ${
                      settings.geminiVoice === vName
                        ? 'border-cyan-400 bg-cyan-950/50 text-cyan-200 font-semibold'
                        : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {vName}
                    {vName === 'Fenrir' && (
                      <span className="block text-[10px] text-cyan-400/70 font-normal">
                        Deep & Calm
                      </span>
                    )}
                    {vName === 'Puck' && (
                      <span className="block text-[10px] text-cyan-400/70 font-normal">
                        Crisp & Polished
                      </span>
                    )}
                    {vName === 'Kore' && (
                      <span className="block text-[10px] text-cyan-400/70 font-normal">
                        Smooth & Clear
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Speech Rate & Pitch Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs font-mono text-slate-400 mb-1.5">
                <span>SPEECH SPEED</span>
                <span className="text-cyan-300 font-semibold tabular-nums">
                  {settings.speechRate.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min="0.8"
                max="1.3"
                step="0.05"
                value={settings.speechRate}
                onChange={(e) => onUpdateSettings({ speechRate: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-slate-400 mb-1.5">
                <span>SPEECH PITCH</span>
                <span className="text-cyan-300 font-semibold tabular-nums">
                  {settings.speechPitch.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="0.8"
                max="1.2"
                step="0.05"
                value={settings.speechPitch}
                onChange={(e) => onUpdateSettings({ speechPitch: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Theme selection */}
          <div>
            <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-2">
              Arc Reactor Theme
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'cyan' })}
                className={`p-2.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
                  settings.theme === 'cyan'
                    ? 'border-cyan-400 bg-cyan-950/40 text-cyan-200'
                    : 'border-slate-800 bg-slate-950/40 text-slate-400'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
                Mark 85 Cyan
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'amber' })}
                className={`p-2.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
                  settings.theme === 'amber'
                    ? 'border-amber-400 bg-amber-950/40 text-amber-200'
                    : 'border-slate-800 bg-slate-950/40 text-slate-400'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]" />
                Stark Gold
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'blue' })}
                className={`p-2.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
                  settings.theme === 'blue'
                    ? 'border-blue-400 bg-blue-950/40 text-blue-200'
                    : 'border-slate-800 bg-slate-950/40 text-slate-400'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-blue-400 shadow-[0_0_8px_#60a5fa]" />
                Quantum Blue
              </button>
            </div>
          </div>

          {/* Sound FX Toggle & Mic Sensitivity */}
          <div className="pt-2 border-t border-cyan-500/20 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-slate-200">Holographic Audio Cues</div>
                <div className="text-[11px] text-slate-400">
                  Synthesize futuristic UI beeps during listening, thinking & speaking
                </div>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
                className={`w-11 h-6 rounded-full transition-colors p-1 flex items-center ${
                  settings.sfxEnabled ? 'bg-cyan-500 justify-end' : 'bg-slate-800 justify-start'
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-white shadow-md" />
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-slate-400 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 text-cyan-400" />
                  VOICE INTERRUPTION SENSITIVITY
                </span>
                <span className="text-cyan-300 font-semibold tabular-nums">
                  {settings.micSensitivity}%
                </span>
              </div>
              <input
                type="range"
                min="20"
                max="80"
                step="5"
                value={settings.micSensitivity}
                onChange={(e) => onUpdateSettings({ micSensitivity: parseInt(e.target.value) })}
                className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-cyan-500/20 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition-colors shadow-md"
          >
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
};
