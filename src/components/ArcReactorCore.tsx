import React from 'react';
import { JarvisStatus, JarvisTheme, AudioMetrics } from '../types/jarvis';

interface ArcReactorCoreProps {
  status: JarvisStatus;
  theme: JarvisTheme;
  audioMetrics: AudioMetrics;
  isActive: boolean;
  onCoreClick?: () => void;
}

export const ArcReactorCore: React.FC<ArcReactorCoreProps> = ({
  status,
  theme,
  audioMetrics,
  isActive,
  onCoreClick,
}) => {
  // Theme color maps
  const colorMap = {
    cyan: {
      primary: '#06b6d4',
      secondary: '#38bdf8',
      glow: 'rgba(6, 182, 212, 0.8)',
      softGlow: 'rgba(6, 182, 212, 0.25)',
      ringBorder: 'border-cyan-500/40',
      ringAccent: 'border-cyan-400',
      textGlow: 'jarvis-glow-cyan',
      coreBg: 'bg-cyan-500/10',
      pulseRings: 'rgba(6, 182, 212, 0.35)',
    },
    amber: {
      primary: '#f59e0b',
      secondary: '#fbbf24',
      glow: 'rgba(245, 158, 11, 0.8)',
      softGlow: 'rgba(245, 158, 11, 0.25)',
      ringBorder: 'border-amber-500/40',
      ringAccent: 'border-amber-400',
      textGlow: 'text-amber-300',
      coreBg: 'bg-amber-500/10',
      pulseRings: 'rgba(245, 158, 11, 0.35)',
    },
    blue: {
      primary: '#3b82f6',
      secondary: '#60a5fa',
      glow: 'rgba(59, 130, 246, 0.8)',
      softGlow: 'rgba(59, 130, 246, 0.25)',
      ringBorder: 'border-blue-500/40',
      ringAccent: 'border-blue-400',
      textGlow: 'text-blue-300',
      coreBg: 'bg-blue-500/10',
      pulseRings: 'rgba(59, 130, 246, 0.35)',
    },
  }[theme];

  // Dynamic scale calculation from real audio metrics
  const dynamicScale = Math.min(1.28, 1 + (audioMetrics.energy / 100) * 0.22);
  const ringScale = Math.min(1.15, 1 + (audioMetrics.energy / 100) * 0.12);

  // Status-dependent animation speeds & properties
  const isThinking = status === 'THINKING';
  const isSpeaking = status === 'SPEAKING';
  const isListening = status === 'LISTENING';
  const isError = status === 'ERROR';

  return (
    <div
      onClick={onCoreClick}
      className="relative flex items-center justify-center cursor-pointer select-none group"
      style={{ width: '420px', height: '420px', maxWidth: '85vw', maxHeight: '85vw' }}
      title={isActive ? 'Click to interrupt or interact' : 'Click to initialize'}
    >
      {/* Outer Glow Halo */}
      <div
        className="absolute inset-0 rounded-full blur-3xl transition-opacity duration-700 pointer-events-none"
        style={{
          background: isError
            ? 'radial-gradient(circle, rgba(239, 68, 68, 0.4) 0%, transparent 70%)'
            : isSpeaking
            ? `radial-gradient(circle, ${colorMap.glow} 0%, ${colorMap.softGlow} 45%, transparent 75%)`
            : isListening
            ? `radial-gradient(circle, ${colorMap.softGlow} 0%, transparent 65%)`
            : isThinking
            ? `radial-gradient(circle, ${colorMap.glow} 0%, transparent 60%)`
            : `radial-gradient(circle, ${colorMap.softGlow} 0%, transparent 55%)`,
          opacity: isActive ? (isSpeaking ? 0.9 : 0.6) : 0.25,
          transform: `scale(${dynamicScale})`,
        }}
      />

      {/* Ring 1: Extreme Outer Technical Degree Ring */}
      <div
        className={`absolute inset-0 rounded-full border border-dashed ${
          isError ? 'border-red-500/40' : colorMap.ringBorder
        } ${isThinking ? 'animate-spin-medium' : 'animate-spin-slow'} opacity-50`}
        style={{ transform: `scale(${ringScale})` }}
      >
        {/* Cardinal tick marks */}
        <span className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-3 bg-cyan-400/80 rounded-xs" />
        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-3 bg-cyan-400/80 rounded-xs" />
        <span className="absolute left-1 top-1/2 -translate-y-1/2 w-3 h-1.5 bg-cyan-400/80 rounded-xs" />
        <span className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-1.5 bg-cyan-400/80 rounded-xs" />
      </div>

      {/* Ring 2: Segmented Holographic Arcs */}
      <div
        className={`absolute inset-4 rounded-full border-2 border-transparent ${
          isError ? 'border-t-red-500 border-b-red-500' : 'border-t-cyan-400/70 border-b-cyan-400/70'
        } ${isThinking ? 'animate-spin-reverse-fast' : 'animate-spin-reverse-slow'}`}
      />

      {/* Ring 3: Counter-rotating Calibrated Ring with tick lines */}
      <div
        className={`absolute inset-10 rounded-full border border-cyan-500/30 ${
          isThinking ? 'animate-spin-medium' : 'animate-spin-slow'
        }`}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="w-full h-full" viewBox="0 0 340 340">
            <circle
              cx="170"
              cy="170"
              r="165"
              fill="none"
              stroke={isError ? '#ef4444' : colorMap.primary}
              strokeWidth="1.5"
              strokeDasharray="4 8"
              opacity="0.45"
            />
            {/* Triangular internal energy conduits */}
            <polygon
              points="170,30 290,240 50,240"
              fill="none"
              stroke={isError ? '#ef4444' : colorMap.secondary}
              strokeWidth="1"
              opacity="0.3"
            />
            <polygon
              points="170,310 50,100 290,100"
              fill="none"
              stroke={isError ? '#ef4444' : colorMap.primary}
              strokeWidth="1"
              opacity="0.3"
            />
          </svg>
        </div>
      </div>

      {/* Ring 4: Inner Active Pulse Ring */}
      <div
        className={`absolute inset-16 rounded-full border-2 ${
          isError ? 'border-red-500/60' : 'border-cyan-400/50'
        } ${isSpeaking ? 'animate-pulse' : ''} flex items-center justify-center`}
        style={{
          boxShadow: isSpeaking
            ? `0 0 30px ${colorMap.glow}, inset 0 0 20px ${colorMap.softGlow}`
            : `0 0 15px ${colorMap.softGlow}`,
        }}
      />

      {/* Ring 5: Dynamic Core Ring (reacts to audio) */}
      <div
        className={`absolute inset-24 rounded-full border ${
          isError ? 'border-red-400' : 'border-cyan-300'
        } transition-transform duration-75 flex items-center justify-center`}
        style={{
          transform: `scale(${isSpeaking || isListening ? dynamicScale : 1})`,
          boxShadow: `0 0 25px ${isError ? 'rgba(239,68,68,0.7)' : colorMap.glow}`,
        }}
      >
        {/* Core Glass Surface */}
        <div
          className={`w-full h-full rounded-full ${
            isError ? 'bg-red-950/40' : colorMap.coreBg
          } backdrop-blur-md flex flex-col items-center justify-center relative overflow-hidden`}
        >
          {/* Internal Shimmering Plasma */}
          <div
            className={`absolute inset-0 rounded-full ${
              isError
                ? 'bg-gradient-to-tr from-red-600/30 via-red-500/10 to-transparent'
                : 'bg-gradient-to-tr from-cyan-500/30 via-sky-400/20 to-transparent'
            } ${isThinking ? 'animate-spin-reverse-fast' : 'animate-spin-slow'}`}
          />

          {/* Central Reactor Triangle / Lens */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center px-4">
            {/* Glowing Core Gem */}
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center mb-3 transition-all duration-300 ${
                isError
                  ? 'bg-red-500 shadow-[0_0_30px_#ef4444]'
                  : isSpeaking
                  ? 'bg-cyan-400 shadow-[0_0_35px_#22d3ee]'
                  : isThinking
                  ? 'bg-sky-400 shadow-[0_0_30px_#38bdf8] animate-pulse'
                  : 'bg-cyan-500/80 shadow-[0_0_20px_#06b6d4]'
              }`}
              style={{
                transform: `scale(${1 + (audioMetrics.energy / 100) * 0.3})`,
              }}
            >
              <div className="w-6 h-6 rounded-full bg-white/90 shadow-inner" />
            </div>

            {/* System Status Label - Minimal & Authentic */}
            <div className="flex flex-col items-center">
              <span className="font-mono text-[10px] tracking-[0.25em] text-cyan-400/60 uppercase mb-0.5">
                STATUS
              </span>
              <span
                className={`font-display text-sm md:text-base font-bold tracking-[0.2em] uppercase transition-colors duration-200 ${
                  isError
                    ? 'text-red-400'
                    : isSpeaking
                    ? 'text-cyan-200 jarvis-glow-cyan'
                    : isThinking
                    ? 'text-sky-300'
                    : isListening
                    ? 'text-emerald-400'
                    : 'text-cyan-400'
                }`}
              >
                {status === 'READY'
                  ? 'SYSTEM READY'
                  : status === 'LISTENING'
                  ? 'LISTENING'
                  : status === 'THINKING'
                  ? 'THINKING'
                  : status === 'SPEAKING'
                  ? 'SPEAKING'
                  : 'ERROR'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Orbiting Photon Nodes */}
      <div
        className={`absolute inset-8 rounded-full pointer-events-none ${
          isThinking ? 'animate-spin-reverse-fast' : 'animate-spin-medium'
        }`}
      >
        <span
          className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_10px_#67e8f9]"
        />
        <span
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_10px_#67e8f9]"
        />
      </div>
    </div>
  );
};
