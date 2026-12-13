"use client";

import { useEffect } from "react";

interface TimerProps {
  running: boolean;
  elapsed: number;
  onTick: (seconds: number) => void;
}

export default function Timer({ running, elapsed, onTick }: TimerProps) {
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    let last = 0;
    const interval = setInterval(() => {
      const next = Math.floor((performance.now() - start) / 1000);
      if (next !== last) {
        last = next;
        onTick(next);
      }
    }, 100);
    return () => clearInterval(interval);
  }, [running, onTick]);

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;

  return (
    <span className="tabular-nums text-sm text-cream/40 font-mono">
      {minutes}:{seconds.toString().padStart(2, "0")}
    </span>
  );
}
