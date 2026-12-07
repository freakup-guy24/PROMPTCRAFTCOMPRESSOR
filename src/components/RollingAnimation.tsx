/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface RollingAnimationProps {
  items: string[];
  speed?: 'fast' | 'normal' | 'slow';
}

export function RollingAnimation({ items, speed = 'normal' }: RollingAnimationProps) {
  return (
    <div className="overflow-hidden whitespace-nowrap py-1.5 bg-gradient-to-r from-transparent via-zinc-900/60 to-transparent border-y border-zinc-800/60">
      <div className="inline-block animate-[marquee_25s_linear_infinite] flex gap-8 items-center">
        {items.concat(items).map((item, index) => (
          <div key={index} className="flex items-center gap-2 text-[11px] text-zinc-300 font-mono tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse"></span>
            <span>{item}</span>
          </div>
        ))}
      </div>
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
