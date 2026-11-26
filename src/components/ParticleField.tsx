import React, { useEffect, useRef } from 'react';
import { JarvisStatus, JarvisTheme } from '../types/jarvis';

interface ParticleFieldProps {
  status: JarvisStatus;
  theme: JarvisTheme;
  isActive: boolean;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  pulseSpeed: number;
}

export const ParticleField: React.FC<ParticleFieldProps> = ({
  status,
  theme,
  isActive,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const particleColor =
    theme === 'amber' ? '245, 158, 11' : theme === 'blue' ? '59, 130, 246' : '6, 182, 212';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const particles: Particle[] = [];
    const particleCount = 45;

    const init = () => {
      particles.length = 0;
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          size: Math.random() * 2 + 0.5,
          speedX: (Math.random() - 0.5) * 0.4,
          speedY: (Math.random() - 0.5) * 0.4,
          opacity: Math.random() * 0.6 + 0.1,
          pulseSpeed: Math.random() * 0.02 + 0.005,
        });
      }
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      init();
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const speedMultiplier = status === 'THINKING' ? 2.5 : status === 'SPEAKING' ? 1.6 : 0.8;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.x += p.speedX * speedMultiplier;
        p.y += p.speedY * speedMultiplier;

        // Wrap around bounds
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        p.opacity += Math.sin(Date.now() * p.pulseSpeed) * 0.008;
        const clampedOpacity = Math.max(0.1, Math.min(0.8, p.opacity));

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${particleColor}, ${clampedOpacity * (isActive ? 1 : 0.5)})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [status, theme, isActive, particleColor]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-70"
    />
  );
};
