import React, { useEffect, useRef } from 'react';

interface AnimatedCandleChartProps {
  className?: string;
}

/**
 * Continuously regenerating animated candlestick chart — purely decorative.
 * Mimics live market data in the background without affecting layout.
 */
export default function AnimatedCandleChart({ className = '' }: AnimatedCandleChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const tickRef = useRef<number>(0);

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

    interface Candle {
      open: number;
      close: number;
      high: number;
      low: number;
      alpha: number;
    }

    const CANDLE_COUNT = 30;
    const candles: Candle[] = [];

    const makeCandle = (prevClose?: number): Candle => {
      const open = prevClose ?? 100 + Math.random() * 50;
      const change = (Math.random() - 0.48) * 8;
      const close = Math.max(10, open + change);
      const high = Math.max(open, close) + Math.random() * 4;
      const low = Math.min(open, close) - Math.random() * 4;
      return { open, close, high, low, alpha: 0 };
    };

    // Init candles
    for (let i = 0; i < CANDLE_COUNT; i++) {
      candles.push(makeCandle(candles[i - 1]?.close));
    }

    let frame = 0;

    const draw = () => {
      frame++;
      // Add new candle every 90 frames and remove oldest
      if (frame % 90 === 0) {
        candles.push(makeCandle(candles[candles.length - 1]?.close));
        if (candles.length > CANDLE_COUNT + 5) candles.shift();
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const w = canvas.width;
      const h = canvas.height;
      const padding = 16;
      const candleW = (w - padding * 2) / (CANDLE_COUNT + 4);

      const allPrices = candles.flatMap(c => [c.high, c.low]);
      const minP = Math.min(...allPrices);
      const maxP = Math.max(...allPrices);
      const range = maxP - minP || 1;

      const toY = (price: number) =>
        padding + ((maxP - price) / range) * (h - padding * 2);

      const upColor = getColor('--positive');
      const downColor = getColor('--negative');

      candles.forEach((c, i) => {
        const x = padding + i * candleW + candleW * 0.5;
        const isUp = c.close >= c.open;
        const color = isUp ? upColor : downColor;

        // Fade in new candles
        c.alpha = Math.min(1, c.alpha + 0.04);

        const bodyTop = Math.min(toY(c.open), toY(c.close));
        const bodyH = Math.max(1, Math.abs(toY(c.open) - toY(c.close)));

        ctx.globalAlpha = c.alpha * 0.55;

        // Wick
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 0.8;
        ctx.moveTo(x, toY(c.high));
        ctx.lineTo(x, toY(c.low));
        ctx.stroke();

        // Body
        ctx.fillStyle = color;
        ctx.fillRect(x - candleW * 0.35, bodyTop, candleW * 0.7, bodyH);
      });

      // Glowing baseline
      const grad = ctx.createLinearGradient(0, h - 20, w, h - 20);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.5, getColor('--accent-primary'));
      grad.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.globalAlpha = 0.15;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1;
      ctx.moveTo(0, h - 20);
      ctx.lineTo(w, h - 20);
      ctx.stroke();

      ctx.globalAlpha = 1;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    const ro = new ResizeObserver(resize);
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
