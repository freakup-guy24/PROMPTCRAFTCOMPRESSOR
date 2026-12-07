/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

export function ImageRippleEffect({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 300);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 200);

    const ripples: { x: number; y: number; radius: number; maxRadius: number; alpha: number }[] = [];

    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        radius: 0,
        maxRadius: 80,
        alpha: 0.8
      });
    };

    canvas.addEventListener('click', handleClick);

    let animId: number;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      ripples.forEach((r, idx) => {
        r.radius += 2;
        r.alpha *= 0.96;

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${r.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (r.alpha < 0.02) {
          ripples.splice(idx, 1);
        }
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      canvas.removeEventListener('click', handleClick);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas ref={canvasRef} className={`absolute inset-0 w-full h-full pointer-events-auto cursor-pointer ${className}`} />
  );
}
