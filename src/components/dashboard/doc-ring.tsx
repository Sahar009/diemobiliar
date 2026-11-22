"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Animated circular percentage gauge for document checklist progress.
export function DocRing({ pct, size = 112 }: { pct: number; size?: number }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const t = requestAnimationFrame(() => setShown(pct));
    return () => cancelAnimationFrame(t);
  }, [pct]);

  const r = 42;
  const c = 2 * Math.PI * r;
  const done = shown >= 100;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r="42" fill="none" strokeWidth="9" className="stroke-neutral-100" />
        <circle
          cx="50" cy="50" r="42" fill="none" strokeWidth="9" strokeLinecap="round"
          className={cn(
            "transition-[stroke-dashoffset] duration-1000 ease-out",
            done ? "stroke-green-600" : "stroke-[#c01420]"
          )}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(100, shown) / 100)}
        />
      </svg>
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center text-xl font-bold tabular-nums transition-colors duration-500",
          done ? "text-green-600" : "text-neutral-800"
        )}
      >
        {Math.round(shown)}%
      </span>
    </div>
  );
}
