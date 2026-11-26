import React, { useEffect, useRef } from 'react';
import { JarvisStatus, JarvisTheme } from '../types/jarvis';

interface AudioWaveformProps {
  status: JarvisStatus;
  theme: JarvisTheme;
  analyser: AnalyserNode | null;
  isActive: boolean;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({
  status,
  theme,
  analyser,
  isActive,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Theme stroke colors
  const primaryColor =
    theme === 'amber' ? '#f59e0b' : theme === 'blue' ? '#3b82f6' : '#06b6d4';
  const secondaryColor =
    theme === 'amber' ? '#fbbf24' : theme === 'blue' ? '#60a5fa' : '#38bdf8';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const render = () => {
      // Handle high-DPI scaling
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      ctx.clearRect(0, 0, width, height);

      const centerY = height / 2;
      const bufferLength = analyser ? analyser.frequencyBinCount : 64;
      const timeData = new Uint8Array(bufferLength);
      const freqData = new Uint8Array(bufferLength);

      if (analyser && isActive) {
        analyser.getByteTimeDomainData(timeData);
        analyser.getByteFrequencyData(freqData);
      }

      // If active audio is available, draw dynamic reactive waveform
      if (isActive && (status === 'LISTENING' || status === 'SPEAKING' || status === 'THINKING')) {
        // Draw primary audio beam
        ctx.beginPath();
        ctx.lineWidth = status === 'SPEAKING' ? 2.5 : 2;
        ctx.strokeStyle = primaryColor;
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = status === 'SPEAKING' ? 14 : 8;

        const sliceWidth = width / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          let v = 128;
          if (analyser) {
            v = timeData[i];
          } else {
            // Harmonic vocal oscillation
            const amp = status === 'THINKING' ? 30 : status === 'SPEAKING' ? 48 : 12;
            const modulation = status === 'SPEAKING' ? Math.cos(phase * 1.5) : 1;
            v = 128 + Math.sin(i * 0.16 + phase) * amp * modulation + Math.sin(i * 0.32 - phase * 0.8) * (amp * 0.35);
          }

          // Center-damped window so waveform tapers cleanly at ends
          const windowMultiplier = Math.sin((i / bufferLength) * Math.PI);
          const yOffset = (v - 128) * windowMultiplier * 1.5;
          const y = centerY + yOffset;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          x += sliceWidth;
        }

        ctx.stroke();

        // Draw secondary harmonic mirror wave for holographic depth
        ctx.beginPath();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = secondaryColor;
        ctx.shadowBlur = 4;
        x = 0;

        for (let i = 0; i < bufferLength; i++) {
          let v = 128;
          if (analyser) {
            v = timeData[i];
          } else {
            const amp = status === 'THINKING' ? 20 : status === 'SPEAKING' ? 36 : 8;
            v = 128 + Math.cos(i * 0.22 + phase * 1.2) * amp;
          }

          const windowMultiplier = Math.sin((i / bufferLength) * Math.PI);
          const yOffset = (v - 128) * windowMultiplier * -0.9;
          const y = centerY + yOffset;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          x += sliceWidth;
        }

        ctx.stroke();

        // Draw frequency spectrum vertical bars in background
        const barCount = 32;
        const barWidth = 3;
        const spacing = width / barCount;

        ctx.fillStyle = primaryColor;
        ctx.shadowBlur = 0;

        for (let j = 0; j < barCount; j++) {
          const freqIndex = Math.floor((j / barCount) * bufferLength);
          let rawEnergy = freqData[freqIndex] || 0;
          if (!analyser) {
            rawEnergy = Math.abs(Math.sin(j * 0.4 + phase)) * (status === 'THINKING' ? 80 : 25);
          }

          const barHeight = (rawEnergy / 255) * (height * 0.42);
          const barX = j * spacing + spacing / 2 - barWidth / 2;

          ctx.globalAlpha = 0.22;
          ctx.fillRect(barX, centerY - barHeight, barWidth, barHeight * 2);
        }
        ctx.globalAlpha = 1.0;
      } else {
        // Idle calm horizon line with subtle breathing ripple
        ctx.beginPath();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = primaryColor;
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = 4;

        ctx.moveTo(0, centerY);
        for (let i = 0; i < width; i += 10) {
          const y = centerY + Math.sin(i * 0.03 + phase) * 2.5;
          ctx.lineTo(i, y);
        }
        ctx.stroke();
      }

      phase += 0.05;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [status, theme, analyser, isActive, primaryColor, secondaryColor]);

  return (
    <div className="w-full max-w-xl h-20 md:h-24 relative flex items-center justify-center">
      {/* Background HUD hairline grid */}
      <div className="absolute inset-0 border-y border-cyan-500/15 pointer-events-none" />
      <div className="absolute left-0 top-0 bottom-0 w-2 border-l border-cyan-500/40 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-2 border-r border-cyan-500/40 pointer-events-none" />

      {/* Real-time Waveform Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
      />
    </div>
  );
};
