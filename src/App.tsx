import React, { useState } from 'react';
import { useJarvisVoice } from './hooks/useJarvisVoice';
import { ArcReactorCore } from './components/ArcReactorCore';
import { AudioWaveform } from './components/AudioWaveform';
import { HudTelemetry } from './components/HudTelemetry';
import { JarvisControls } from './components/JarvisControls';
import { ParticleField } from './components/ParticleField';
import { SettingsModal } from './components/SettingsModal';
import { Power, Mic, ShieldAlert } from 'lucide-react';

export default function App() {
  const {
    status,
    isActive,
    errorMessage,
    isTextFallbackActive,
    settings,
    sessionUptime,
    audioMetrics,
    micAnalyser,
    ttsAnalyser,
    startSession,
    stopSession,
    toggleMute,
    interrupt,
    resetSession,
    updateSettings,
    submitTextMessage,
  } = useJarvisVoice();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Active analyser based on state
  const currentAnalyser = status === 'SPEAKING' ? ttsAnalyser : micAnalyser;

  return (
    <div className="relative min-h-screen w-full bg-[#030712] text-slate-100 flex flex-col justify-between overflow-hidden selection:bg-cyan-500 selection:text-black">
      {/* Cinematic HUD Holographic Backdrop */}
      <div
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center opacity-25 mix-blend-luminosity"
        style={{
          backgroundImage: "url('/src/assets/images/jarvis_hud_backdrop_1795688506017.jpg')",
        }}
      />

      {/* Dark Vignette & Radial Glow */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.08)_0%,rgba(3,7,18,0.92)_70%)]" />

      {/* Subtle Scanline Overlay */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-15 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(6,182,212,0.1)_3px,transparent_4px)]" />

      {/* Interactive Particle Starfield */}
      <ParticleField
        status={status}
        theme={settings.theme}
        isActive={isActive}
      />

      {/* Top Telemetry Ribbon */}
      <HudTelemetry
        status={status}
        theme={settings.theme}
        sessionUptime={sessionUptime}
        audioMetrics={audioMetrics}
        isMuted={settings.isMuted}
        onToggleMute={toggleMute}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Viewport Stage: Centered Arc Reactor & Holographic Waveform */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-6 md:py-10 my-auto">
        {/* Subtle non-blocking notification if microphone unavailable and text fallback active */}
        {isActive && isTextFallbackActive && (
          <div className="mb-4 max-w-md w-full px-4 py-2.5 rounded-xl bg-cyan-950/60 border border-cyan-500/30 backdrop-blur-md flex items-center gap-2.5 text-cyan-200 text-xs shadow-lg animate-fade-in">
            <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0" />
            <div className="flex-1">Microphone unavailable. Text chat bar active; JARVIS will speak replies out loud.</div>
          </div>
        )}

        {/* Central Arc Reactor AI Core */}
        <div className="relative flex flex-col items-center justify-center my-auto">
          <ArcReactorCore
            status={status}
            theme={settings.theme}
            audioMetrics={audioMetrics}
            isActive={isActive}
            onCoreClick={isActive ? interrupt : startSession}
          />

          {/* Prompt to initialize when offline */}
          {!isActive && (
            <div className="mt-8 flex flex-col items-center text-center animate-pulse">
              <button
                onClick={startSession}
                className="group flex items-center gap-3 px-6 py-3 rounded-2xl bg-cyan-950/40 border border-cyan-400/40 hover:border-cyan-300 hover:bg-cyan-900/50 shadow-[0_0_25px_rgba(6,182,212,0.3)] transition-all cursor-pointer"
              >
                <Power className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span className="font-display font-semibold tracking-wider text-sm text-cyan-200">
                  INITIALIZE VOICE LINK
                </span>
              </button>
              <p className="text-xs font-mono text-cyan-400/50 mt-3">
                Click to activate JARVIS voice-to-voice stream
              </p>
            </div>
          )}

          {/* Sound-Wave Visualizer while active */}
          {isActive && (
            <div className="mt-8 w-full flex flex-col items-center">
              <AudioWaveform
                status={status}
                theme={settings.theme}
                analyser={currentAnalyser}
                isActive={isActive}
              />
              <div className="flex items-center gap-3 text-[11px] font-mono text-cyan-400/60 mt-2">
                <span className="flex items-center gap-1">
                  <Mic className="w-3 h-3 text-cyan-400" />
                  {isTextFallbackActive
                    ? 'TEXT COMMAND MODE (JARVIS SPEAKS REPLIES)'
                    : status === 'LISTENING'
                    ? 'MICROPHONE ACTIVE (SPEAK FREELY)'
                    : status === 'SPEAKING'
                    ? 'JARVIS COMMUNICATING (CLICK OR SPACE TO INTERRUPT)'
                    : status === 'THINKING'
                    ? 'GEMINI QUANTUM PROCESSING'
                    : 'STANDBY'}
                </span>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Futuristic Controls Deck & Text Input Chat Bar */}
      <JarvisControls
        status={status}
        theme={settings.theme}
        isActive={isActive}
        isMuted={settings.isMuted}
        isTextFallbackActive={isTextFallbackActive}
        onStart={startSession}
        onStop={stopSession}
        onToggleMute={toggleMute}
        onInterrupt={interrupt}
        onReset={resetSession}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onSendText={submitTextMessage}
        onRetryMic={startSession}
      />

      {/* Configuration Drawer/Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={updateSettings}
      />
    </div>
  );
}
