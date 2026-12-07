/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

interface PixelCanvasProps {
  colors?: string[];
  speed?: number;
  gap?: number;
  noFocus?: boolean;
}

export function PixelCanvas({ 
  colors = ["#27272a", "#3f3f46", "#71717a", "#a1a1aa", "#ffffff"],
  speed = 0.04,
  gap = 12,
  noFocus = true 
}: PixelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 400);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 300);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    const cols = Math.floor(width / gap);
    const rows = Math.floor(height / gap);
    const pixels: { x: number; y: number; color: string; alpha: number; speed: number }[] = [];

    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        pixels.push({
          x: i * gap,
          y: j * gap,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: Math.random() * 0.4 + 0.1,
          speed: Math.random() * speed + 0.01
        });
      }
    }

    let mouseX = -1000;
    let mouseY = -1000;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };

    window.addEventListener('mousemove', handleMouseMove);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, width, height);

      pixels.forEach(p => {
        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        let currentAlpha = p.alpha;
        if (dist < 100) {
          currentAlpha = Math.min(1, p.alpha + (1 - dist / 100) * 0.8);
        }

        ctx.fillStyle = p.color;
        ctx.globalAlpha = currentAlpha;
        ctx.fillRect(p.x + 1, p.y + 1, gap - 2, gap - 2);

        p.alpha += (Math.random() - 0.5) * p.speed;
        if (p.alpha < 0.05) p.alpha = 0.05;
        if (p.alpha > 0.6) p.alpha = 0.6;
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [colors, speed, gap]);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 w-full h-full pointer-events-auto opacity-70"
    />
  );
}
