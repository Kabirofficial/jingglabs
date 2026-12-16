import React, { useEffect, useRef, useState } from "react";

function canEnableHudCursor() {
  if (typeof window === "undefined") return false;
  const finePointer = window.matchMedia?.("(pointer: fine)").matches;
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return Boolean(finePointer && !reducedMotion);
}

const TARGET_SELECTOR =
  '[data-cursor="deploy"], [data-cursor="inspect"], a, button, [role="button"], [role="tab"]';

const HudCursor = () => {
  const [enabled, setEnabled] = useState(canEnableHudCursor);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState("");
  const reticleRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const fineMq = window.matchMedia?.("(pointer: fine)");
    const motionMq = window.matchMedia?.("(prefers-reduced-motion: reduce)");

    const sync = () => setEnabled(canEnableHudCursor());
    fineMq?.addEventListener?.("change", sync);
    motionMq?.addEventListener?.("change", sync);
    return () => {
      fineMq?.removeEventListener?.("change", sync);
      motionMq?.removeEventListener?.("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const targetPos = { x: -100, y: -100 };
    const currentPos = { x: -100, y: -100 };
    let hasMoved = false;
    let rafId = 0;

    const render = () => {
      rafId = 0;
      currentPos.x += (targetPos.x - currentPos.x) * 0.28;
      currentPos.y += (targetPos.y - currentPos.y) * 0.28;

      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${currentPos.x}px, ${currentPos.y}px, 0)`;
      }

      const moving =
        Math.abs(targetPos.x - currentPos.x) > 0.25 ||
        Math.abs(targetPos.y - currentPos.y) > 0.25;

      if (moving) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const scheduleRender = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const resolveTargetLabel = (el) => {
      if (!(el instanceof Element)) return "";
      const match = el.closest(TARGET_SELECTOR);
      if (!match) return "";
      const mode = match.getAttribute("data-cursor");
      if (mode === "deploy") return "[DEPLOY]";
      if (mode === "inspect") return "[OPEN]";
      return "[SELECT]";
    };

    const handlePointerMove = (event) => {
      targetPos.x = event.clientX;
      targetPos.y = event.clientY;

      if (!hasMoved) {
        hasMoved = true;
        currentPos.x = event.clientX;
        currentPos.y = event.clientY;
        setVisible(true);
      } else {
        setVisible(true);
      }

      const nextLabel = resolveTargetLabel(event.target);
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
      scheduleRender();
    };

    const handleMouseLeave = () => {
      setVisible(false);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isExpanded = Boolean(label);

  return (
    <div
      ref={reticleRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[55] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Reticle Ring / Corner Brackets */}
      <div
        className={`relative flex items-center justify-center transition-all duration-150 ${
          isExpanded ? "w-9 h-9" : "w-4 h-4"
        }`}
      >
        {isExpanded ? (
          <>
            <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-lime" />
            <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-lime" />
            <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-lime" />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-lime" />
            <span className="w-1 h-1 rounded-full bg-lime" />
          </>
        ) : (
          <span className="w-2.5 h-2.5 rounded-full border border-lime/70 bg-lime/15" />
        )}
      </div>

      {isExpanded && (
        <span className="absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/85 border border-lime/40 px-2 py-0.5 font-mono text-[9px] tracking-widest text-lime shadow-[0_0_12px_rgba(206,251,5,0.25)]">
          {label}
        </span>
      )}
    </div>
  );
};

export default HudCursor;
