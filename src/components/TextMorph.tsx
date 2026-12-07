/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';

interface TextMorphProps {
  texts: string[];
  interval?: number;
  className?: string;
}

export function TextMorph({ texts, interval = 3000, className = '' }: TextMorphProps) {
  const [index, setIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % texts.length);
        setFade(true);
      }, 300);
    }, interval);

    return () => clearInterval(timer);
  }, [texts, interval]);

  return (
    <span className={`inline-block transition-opacity duration-300 ${fade ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'} ${className}`}>
      {texts[index]}
    </span>
  );
}
