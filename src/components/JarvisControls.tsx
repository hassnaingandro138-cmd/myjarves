import React, { useState, useEffect } from 'react';
import { JarvisStatus, JarvisTheme } from '../types/jarvis';
import { Mic, MicOff, Square, Play, RotateCcw, Hand, Settings2, Send, RefreshCw } from 'lucide-react';

interface JarvisControlsProps {
  status: JarvisStatus;
  theme: JarvisTheme;
  isActive: boolean;
  isMuted: boolean;
  isTextFallbackActive: boolean;
  onStart: () => void;
  onStop: () => void;
  onToggleMute: () => void;
  onInterrupt: () => void;
  onReset: () => void;
  onOpenSettings: () => void;
  onSendText?: (text: string) => void;
  onRetryMic?: () => void;
}

export const JarvisControls: React.FC<JarvisControlsProps> = ({
  status,
  theme,
  isActive,
  isMuted,
  isTextFallbackActive,
  onStart,
  onStop,
  onToggleMute,
  onInterrupt,
  onReset,
  onOpenSettings,
  onSendText,
  onRetryMic,
}) => {
  const [inputText, setInputText] = useState('');

  // Global keyboard shortcuts: Spacebar to interrupt, M to mute, R to reset
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.code === 'Space' && isActive) {
        e.preventDefault();
        onInterrupt();
      } else if ((e.key === 'm' || e.key === 'M') && isActive) {
        e.preventDefault();
        onToggleMute();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        onReset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, onInterrupt, onToggleMute, onReset]);

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !onSendText) return;
    onSendText(inputText.trim());
    setInputText('');
  };

  const canInterrupt = isActive && (status === 'SPEAKING' || status === 'THINKING');

  return (
    <footer className="w-full relative z-20 pb-6 pt-3 px-4 flex flex-col items-center gap-3">
      {/* Fallback Text-Input Chat Bar when no microphone is found or permission is denied */}
      {isActive && isTextFallbackActive && (
        <form
          onSubmit={handleTextSubmit}
          className="w-full max-w-xl flex items-center gap-2 p-2 rounded-2xl bg-slate-950/90 border border-cyan-500/40 backdrop-blur-md shadow-2xl animate-fade-in"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your instruction to JARVIS (voice response will play)..."
            className="flex-1 bg-transparent px-3 py-2 text-xs md:text-sm text-slate-100 placeholder-slate-500 focus:outline-none font-sans"
          />
          {onRetryMic && (
            <button
              type="button"
              onClick={onRetryMic}
              className="px-3 py-2 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/60 text-xs font-mono flex items-center gap-1.5 transition-all shrink-0"
              title="Re-attempt microphone connection"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Retry Mic</span>
            </button>
          )}
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-2.5 rounded-xl bg-cyan-400 text-slate-950 hover:bg-cyan-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all shrink-0"
            title="Send text command"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* Primary Control Dock */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 p-2 rounded-2xl bg-slate-950/80 border border-cyan-500/30 backdrop-blur-md shadow-2xl max-w-full">
        {/* Main Connect / Disconnect Action */}
        {!isActive ? (
          <button
            onClick={onStart}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-display font-semibold text-sm text-slate-950 bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.5)] transition-all whitespace-nowrap shrink-0 active:scale-98 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            <span>Start Voice Conversation</span>
          </button>
        ) : (
          <button
            onClick={onStop}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-display font-semibold text-sm text-rose-300 bg-rose-950/50 border border-rose-500/50 hover:bg-rose-900/60 shadow-[0_0_15px_rgba(244,63,94,0.3)] transition-all whitespace-nowrap shrink-0 active:scale-98 cursor-pointer"
          >
            <Square className="w-4 h-4 fill-rose-300" />
            <span>Stop Conversation</span>
          </button>
        )}

        {/* Voice Interruption Button */}
        <button
          onClick={onInterrupt}
          disabled={!canInterrupt}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
            canInterrupt
              ? 'bg-amber-500/20 border border-amber-500/60 text-amber-300 hover:bg-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.4)] animate-pulse cursor-pointer'
              : 'bg-slate-900/50 border border-slate-800 text-slate-500 cursor-not-allowed opacity-50'
          }`}
          title="Interrupt JARVIS and immediately speak (or press Spacebar)"
        >
          <Hand className="w-4 h-4" />
          <span>Interrupt JARVIS</span>
          <kbd className="hidden md:inline px-1 py-0.5 text-[10px] font-mono bg-slate-800/80 rounded border border-slate-700">
            Space
          </kbd>
        </button>

        {/* Mute / Unmute Button */}
        <button
          onClick={onToggleMute}
          disabled={!isActive}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-all whitespace-nowrap shrink-0 ${
            !isActive
              ? 'bg-slate-900/50 border-slate-800 text-slate-500 cursor-not-allowed opacity-50'
              : isMuted
              ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
              : 'bg-cyan-950/40 border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/50'
          }`}
          title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
        >
          {isMuted ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4 text-cyan-400" />}
          <span>{isMuted ? 'Unmute Mic' : 'Mute Mic'}</span>
        </button>

        {/* Reset Session Memory */}
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium border border-cyan-500/30 bg-cyan-950/30 text-cyan-300 hover:bg-cyan-900/40 hover:border-cyan-400/50 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          title="Purge session conversation context and restart fresh"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Session</span>
        </button>

        {/* Settings Button */}
        <button
          onClick={onOpenSettings}
          className="p-2.5 rounded-xl border border-cyan-500/30 bg-cyan-950/30 text-cyan-300 hover:bg-cyan-900/40 hover:border-cyan-400/50 transition-all shrink-0 cursor-pointer"
          title="Voice and HUD Settings"
        >
          <Settings2 className="w-4 h-4" />
        </button>
      </div>

      {/* Discreet Keyboard Shortcuts Hint */}
      <div className="flex items-center justify-center gap-4 text-[11px] font-mono text-cyan-400/40 text-center">
        <span>Space: Interrupt</span>
        <span aria-hidden="true">·</span>
        <span>M: Mute</span>
        <span aria-hidden="true">·</span>
        <span>R: Reset</span>
      </div>
    </footer>
  );
};
