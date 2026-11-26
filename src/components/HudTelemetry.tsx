import React from 'react';
import { JarvisStatus, JarvisTheme, AudioMetrics } from '../types/jarvis';
import { Sliders, Volume2, VolumeX, ShieldCheck, Activity, Cpu } from 'lucide-react';

interface HudTelemetryProps {
  status: JarvisStatus;
  theme: JarvisTheme;
  sessionUptime: number;
  audioMetrics: AudioMetrics;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenSettings: () => void;
}

export const HudTelemetry: React.FC<HudTelemetryProps> = ({
  status,
  theme,
  sessionUptime,
  audioMetrics,
  isMuted,
  onToggleMute,
  onOpenSettings,
}) => {
  // Format uptime as T+HH:MM:SS
  const formatUptime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `T+${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  };

  const accentColor =
    theme === 'amber'
      ? 'text-amber-400 border-amber-500/30'
      : theme === 'blue'
      ? 'text-blue-400 border-blue-500/30'
      : 'text-cyan-400 border-cyan-500/30';

  return (
    <div className="w-full relative z-20 flex flex-col pointer-events-none">
      {/* Top HUD Telemetry Ribbon */}
      <header className="flex items-center justify-between gap-4 px-4 md:px-8 py-3.5 border-b border-cyan-500/20 backdrop-blur-md bg-slate-950/40">
        {/* Brand Zone: 1 clean line wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
          <h1 className="font-display text-base md:text-lg font-bold tracking-wider text-slate-100 whitespace-nowrap">
            J.A.R.V.I.S.
          </h1>
          <span className="hidden sm:inline-block text-xs font-mono text-cyan-400/60 uppercase">
            MARK-LXXXV
          </span>
        </div>

        {/* Center Telemetry Readouts */}
        <div className="hidden lg:flex items-center gap-8 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>CORE POWER:</span>
            <span className="text-cyan-300 font-semibold tabular-nums">
              {Math.min(99.9, 98.2 + (audioMetrics.energy / 100) * 1.6).toFixed(1)} %
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>NEURAL STREAM:</span>
            <span className="text-emerald-400 font-semibold">
              {status === 'ERROR' ? 'DISRUPTED' : 'NOMINAL'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>UPTIME:</span>
            <span className="text-slate-200 tabular-nums">
              {formatUptime(sessionUptime)}
            </span>
          </div>
        </div>

        {/* Action Zone: Mute quick toggle + Settings trigger */}
        <div className="flex items-center gap-2.5 shrink-0 pointer-events-auto">
          <button
            onClick={onToggleMute}
            className={`p-2 rounded-lg border transition-all text-xs font-medium flex items-center gap-1.5 ${
              isMuted
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                : 'bg-cyan-950/40 border-cyan-500/30 text-cyan-300 hover:bg-cyan-900/40 hover:border-cyan-400/50'
            }`}
            title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span className="hidden sm:inline font-mono uppercase text-[11px]">
              {isMuted ? 'MUTED' : 'LIVE'}
            </span>
          </button>

          <button
            onClick={onOpenSettings}
            className="p-2 rounded-lg border border-cyan-500/30 bg-cyan-950/40 text-cyan-300 hover:bg-cyan-900/40 hover:border-cyan-400/50 transition-all"
            title="System Configuration"
          >
            <Sliders className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Side HUD Telemetry Bracket: Left (Desktop) */}
      <div className="hidden xl:flex fixed left-8 top-1/2 -translate-y-1/2 flex-col gap-4 text-xs font-mono text-cyan-400/70 p-4 border-l border-cyan-500/30 bg-slate-950/30 backdrop-blur-xs">
        <span className="text-[10px] tracking-widest text-cyan-300/40 uppercase">
          QUANTUM MATRIX
        </span>
        <div className="space-y-1">
          <div className="flex justify-between gap-4 text-[11px]">
            <span>FREQ SPECTRUM:</span>
            <span className="text-cyan-200 tabular-nums">
              {(audioMetrics.frequency || 440).toString().padStart(4, '0')} Hz
            </span>
          </div>
          <div className="flex justify-between gap-4 text-[11px]">
            <span>AUDIO ENERGY:</span>
            <span className="text-cyan-200 tabular-nums">{audioMetrics.energy} %</span>
          </div>
          <div className="flex justify-between gap-4 text-[11px]">
            <span>LATENCY:</span>
            <span className="text-emerald-400 tabular-nums">12 ms</span>
          </div>
        </div>
        <div className="w-32 h-1 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-cyan-400 transition-all duration-100"
            style={{ width: `${audioMetrics.energy}%` }}
          />
        </div>
      </div>

      {/* Side HUD Telemetry Bracket: Right (Desktop) */}
      <div className="hidden xl:flex fixed right-8 top-1/2 -translate-y-1/2 flex-col gap-4 text-xs font-mono text-cyan-400/70 p-4 border-r border-cyan-500/30 bg-slate-950/30 backdrop-blur-xs text-right">
        <span className="text-[10px] tracking-widest text-cyan-300/40 uppercase">
          STARK PROTOCOLS
        </span>
        <div className="space-y-1 text-[11px]">
          <div>VOICE CONVERSATION: ACTIVE</div>
          <div>INTERRUPT OVERRIDE: READY</div>
          <div>TEXT CHAT: PURGED</div>
          <div className="text-cyan-200">GEMINI ENGINE: CONNECTED</div>
        </div>
        <div className="text-[10px] text-cyan-400/50 pt-2 border-t border-cyan-500/20">
          PRESS [SPACE] TO INTERRUPT
        </div>
      </div>
    </div>
  );
};
