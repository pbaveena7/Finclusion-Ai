import React, { useEffect, useRef } from 'react';

interface DataFlowLinesProps {
  className?: string;
  lineCount?: number;
}

/**
 * Animated flowing data-stream lines — resembles real-time financial data flow.
 * Purely decorative, absolute positioned, no layout impact.
 */
export default function DataFlowLines({ className = '', lineCount = 8 }: DataFlowLinesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();

    interface StreamLine {
      y: number;
      x: number;
      speed: number;
      length: number;
      color: string;
      alpha: number;
      segments: { x: number; val: number }[];
    }

    const getColor = (varName: string) => {
      return getComputedStyle(document.documentElement)
        .getPropertyValue(varName).trim() || '#6366f1';
    };

    const makeLines = (): StreamLine[] =>
      Array.from({ length: lineCount }, (_, i) => ({
        y: (canvas.height / (lineCount + 1)) * (i + 1) + (Math.random() - 0.5) * 40,
        x: Math.random() * -canvas.width,
        speed: 0.4 + Math.random() * 0.8,
        length: 80 + Math.random() * 120,
        color: i % 2 === 0 ? getColor('--accent-primary') : getColor('--accent-secondary'),
        alpha: 0.12 + Math.random() * 0.15,
        segments: Array.from({ length: 12 }, (_, k) => ({
          x: k * 20,
          val: Math.random(),
        })),
      }));

    let lines = makeLines();

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      lines.forEach(line => {
        // Animate bar chart segments along the line
        line.x += line.speed;
        if (line.x > canvas.width + line.length) {
          line.x = -line.length - Math.random() * 200;
          line.y = Math.random() * canvas.height;
          line.segments = line.segments.map(s => ({ ...s, val: Math.random() }));
        }

        // Slightly mutate segment values for live feel
        line.segments = line.segments.map(s => ({
          ...s,
          val: Math.max(0.05, Math.min(0.95, s.val + (Math.random() - 0.5) * 0.05)),
        }));

        // Draw the flowing bar graph
        line.segments.forEach((seg, i) => {
          const barX = line.x + i * 10;
          const barH = seg.val * 18;
          const barY = line.y - barH / 2;

          ctx.beginPath();
          ctx.globalAlpha = line.alpha * (i / line.segments.length);
          ctx.fillStyle = line.color;
          ctx.roundRect(barX, barY, 5, barH, 2);
          ctx.fill();
        });

        // Draw a trailing glow line
        const grad = ctx.createLinearGradient(
          line.x - line.length, line.y,
          line.x + line.length, line.y
        );
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(0.5, line.color);
        grad.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.globalAlpha = line.alpha * 0.4;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.moveTo(line.x - line.length, line.y);
        ctx.lineTo(line.x + line.length, line.y);
        ctx.stroke();
      });

      ctx.globalAlpha = 1;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    const ro = new ResizeObserver(() => {
      resize();
      lines = makeLines();
    });
    ro.observe(canvas);

    return () => {
      cancelAnimationFrame(animRef.current);
      ro.disconnect();
    };
  }, [lineCount]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      style={{ zIndex: 0 }}
    />
  );
}
