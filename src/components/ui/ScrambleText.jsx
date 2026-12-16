import React, { useEffect, useRef, useState } from "react";

const GLYPHS = "01/#_X";

const ScrambleText = ({
  text,
  duration = 320,
  scrambleOnHover = true,
  className = "",
}) => {
  const [display, setDisplay] = useState(text);
  const rafRef = useRef(0);

  const runScramble = () => {
    if (typeof window === "undefined") return;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setDisplay(text);
      return;
    }

    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
    }

    const start = performance.now();
    const length = text.length;

    const frame = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const settledCount = Math.floor(progress * length);

      let next = "";
      for (let i = 0; i < length; i++) {
        const ch = text[i];
        if (i < settledCount || ch === " " || ch === "·") {
          next += ch;
        } else {
          next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }

      setDisplay(next);

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(frame);
      } else {
        setDisplay(text);
        rafRef.current = 0;
      }
    };

    rafRef.current = window.requestAnimationFrame(frame);
  };

  useEffect(() => {
    runScramble();
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <span
      onMouseEnter={scrambleOnHover ? runScramble : undefined}
      className={className}
    >
      {display}
    </span>
  );
};

export default ScrambleText;
