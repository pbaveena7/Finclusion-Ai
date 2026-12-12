import React, { useEffect, useRef } from 'react';

interface NeuralNetworkGraphProps {
  className?: string;
}

/**
 * Animated neural-network style graph with pulsing nodes and flowing connections.
 * Perfect for the AI Financial Assistant page as a visual background layer.
 */
export default function NeuralNetworkGraph({ className = '' }: NeuralNetworkGraphProps) {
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

    const getColor = (v: string) =>
      getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#6366f1';

    interface Node {
      x: number;
      y: number;
      radius: number;
      pulsePhase: number;
      pulseSpeed: number;
      vx: number;
      vy: number;
    }

    interface Pulse {
      from: Node;
      to: Node;
      t: number;    // 0..1 along the edge
      speed: number;
    }

    const NODE_COUNT = 18;
    let nodes: Node[] = [];
    const pulses: Pulse[] = [];

    const initNodes = () => {
      nodes = Array.from({ length: NODE_COUNT }, () => ({
        x: 30 + Math.random() * (canvas.width - 60),
        y: 30 + Math.random() * (canvas.height - 60),
        radius: 2.5 + Math.random() * 3,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.03,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
      }));
    };
    initNodes();

    // Spawn pulses on random edges periodically
    const spawnPulse = () => {
      const from = nodes[Math.floor(Math.random() * nodes.length)];
      const to = nodes[Math.floor(Math.random() * nodes.length)];
      if (from !== to) {
        pulses.push({ from, to, t: 0, speed: 0.008 + Math.random() * 0.012 });
      }
    };

    let frame = 0;
    const MAX_DIST = 130;

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const accentColor = getColor('--accent-primary');
      const accentSec = getColor('--accent-secondary');

      // Move nodes
      nodes.forEach(n => {
        n.x += n.vx;
        n.y += n.vy;
        n.pulsePhase += n.pulseSpeed;
        if (n.x < 20 || n.x > canvas.width - 20) n.vx *= -1;
        if (n.y < 20 || n.y > canvas.height - 20) n.vy *= -1;
      });

      // Draw edges
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MAX_DIST) {
            ctx.beginPath();
            ctx.globalAlpha = (1 - dist / MAX_DIST) * 0.18;
            ctx.strokeStyle = accentColor;
            ctx.lineWidth = 0.7;
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw pulsing nodes
      nodes.forEach(n => {
        const pulse = 0.7 + Math.sin(n.pulsePhase) * 0.3;
        // Glow ring
        ctx.beginPath();
        ctx.globalAlpha = 0.08 * pulse;
        ctx.fillStyle = accentColor;
        ctx.arc(n.x, n.y, n.radius * 4, 0, Math.PI * 2);
        ctx.fill();
        // Core dot
        ctx.beginPath();
        ctx.globalAlpha = 0.5 * pulse;
        ctx.fillStyle = accentColor;
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Spawn and animate pulses
      if (frame % 45 === 0) spawnPulse();

      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += p.speed;
        if (p.t >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        const px = p.from.x + (p.to.x - p.from.x) * p.t;
        const py = p.from.y + (p.to.y - p.from.y) * p.t;
        const alpha = Math.sin(p.t * Math.PI);

        // Pulse dot
        ctx.beginPath();
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = accentSec;
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();

        // Pulse trail glow
        ctx.beginPath();
        ctx.globalAlpha = alpha * 0.25;
        ctx.fillStyle = accentSec;
        ctx.arc(px, py, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    const ro = new ResizeObserver(() => { resize(); initNodes(); });
    ro.observe(canvas);

    return () => {
      cancelAnimationFrame(animRef.current);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      style={{ zIndex: 0 }}
    />
  );
}
