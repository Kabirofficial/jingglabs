import React, { useEffect, useRef, useState } from "react";

const SESSION_KEY = "jingg_intro_seen";
const TRACE_DURATION_MS = 950;
const FADE_DURATION_MS = 220;

// Continuous geometric infinity loop path matching the Jingg Labs mark
const INFINITY_PATH =
  "M 120 55 C 146 18, 206 18, 206 55 C 206 92, 146 92, 120 55 C 94 18, 34 18, 34 55 C 34 92, 94 92, 120 55 Z";

function shouldSkipPreloader() {
  if (typeof window === "undefined") return true;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export default function Preloader({ onFinish }) {
  const [progress, setProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const finishedRef = useRef(false);

  const finishNow = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    setFadingOut(true);
    window.setTimeout(() => onFinish?.(), FADE_DURATION_MS);
  };

  useEffect(() => {
    if (shouldSkipPreloader()) {
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore storage errors
      }
      onFinish?.();
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        finishNow();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    const start = performance.now();
    let rafId = 0;

    const tick = (now) => {
      if (finishedRef.current) return;
      const elapsed = now - start;
      const raw = Math.min(1, elapsed / TRACE_DURATION_MS);
      // Smooth cubic ease-out for crisp trace finish
      const eased = 1 - Math.pow(1 - raw, 3);
      setProgress(Math.round(eased * 100));

      if (raw < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        window.setTimeout(finishNow, 110);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dashOffset = 100 - progress;
  const formattedPct = String(progress).padStart(2, "0");

  return (
    <div
      role="dialog"
      aria-label="Jingg Labs loading intro"
      className={`fixed inset-0 flex flex-col items-center justify-center bg-black z-[60] transition-opacity duration-200 ${
        fadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-64 pointer-events-none glow-lime opacity-70"
      />

      <button
        type="button"
        onClick={finishNow}
        className="absolute top-6 right-6 z-10 glass-pill px-3.5 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-widest text-mist hover:text-lime hover:border-lime/50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
      >
        SKIP [ESC]
      </button>

      <div className="relative z-10 flex flex-col items-center">
        <svg
          viewBox="0 0 240 110"
          className="w-48 sm:w-60 h-auto overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <filter id="jingg-lime-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle blueprint guide track */}
          <path
            d={INFINITY_PATH}
            fill="none"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="3.5"
            pathLength="100"
          />

          {/* Main white geometric infinity trace */}
          <path
            d={INFINITY_PATH}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={dashOffset}
          />

          {/* Neon-lime energy pulse traveling along the loop */}
          <path
            d={INFINITY_PATH}
            fill="none"
            stroke="#CEFB05"
            strokeWidth="4.5"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray="16 84"
            strokeDashoffset={-progress * 1.15}
            filter="url(#jingg-lime-glow)"
          />
        </svg>

        <div className="mt-6 flex items-center gap-2.5 font-mono text-xs tracking-[0.24em] uppercase text-mist">
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full bg-lime motion-safe:animate-pulse"
          />
          <span className="text-lime">{formattedPct}%</span>
          <span>// JINGG LABS</span>
        </div>
      </div>
    </div>
  );
}
