import { useEffect, useRef } from 'react';

interface SnowCanvasProps {
  enabled: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmp: number;
  driftSpeed: number;
  phase: number;
  opacity: number;
}

function createFlake(width: number, height: number, randomY: boolean): Snowflake {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -12,
    radius: 0.9 + Math.random() * 2.1,
    speedY: 16 + Math.random() * 26,
    driftAmp: 10 + Math.random() * 18,
    driftSpeed: 0.35 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.25 + Math.random() * 0.5,
  };
}

/**
 * Low-overhead falling snow canvas that respects prefers-reduced-motion
 * and automatically pauses when toggled off or when the tab is hidden.
 */
export function SnowCanvas({ enabled }: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let lastTime = performance.now();
    let elapsed = 0;

    const maxDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const flakeCount = width < 640 ? 22 : 54;
    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () =>
      createFlake(width, height, true)
    );

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * maxDpr);
      canvas.height = Math.floor(height * maxDpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(maxDpr, 0, 0, maxDpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const draw = (now: number) => {
      const elapsedSinceLast = now - lastTime;
      if (elapsedSinceLast >= 30) {
        const dt = Math.min(0.06, elapsedSinceLast / 1000);
        lastTime = now;

        if (!document.hidden) {
          elapsed += dt;
          ctx.clearRect(0, 0, width, height);

          for (let i = 0; i < flakes.length; i += 1) {
            const flake = flakes[i];
            flake.y += flake.speedY * dt;
            const drawX =
              flake.x + Math.sin(elapsed * flake.driftSpeed + flake.phase) * flake.driftAmp;

            if (flake.y > height + 14) {
              flakes[i] = createFlake(width, height, false);
            }

            ctx.beginPath();
            ctx.arc(drawX, flake.y, flake.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(248, 243, 232, ${flake.opacity})`;
            ctx.fill();
          }
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="snow-canvas"
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
