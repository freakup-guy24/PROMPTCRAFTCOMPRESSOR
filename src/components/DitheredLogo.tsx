/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export function DitheredLogo() {
  return (
    <div className="relative flex items-center justify-center p-2 rounded-lg bg-[#0a0a0f] border border-zinc-800/80 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:8px_8px] opacity-40"></div>
      <div className="relative z-10 flex items-center gap-2 font-mono text-xs font-bold tracking-widest text-zinc-200">
        <span className="inline-block w-2 h-2 rounded-full bg-zinc-100 animate-ping"></span>
        <span>PROMPT/CRAFT</span>
      </div>
    </div>
  );
}
