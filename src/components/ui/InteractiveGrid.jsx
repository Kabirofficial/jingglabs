import React, { useEffect, useRef, useState } from "react";

const GRID_SIZE = 40;
const ILLUMINATION_RADIUS = 220;

const InteractiveGrid = ({ className = "" }) => {
  const canvasRef = useRef(null);
  const [fallbackStatic, setFallbackStatic] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;

    if (reducedMotion || !finePointer) {
      setFallbackStatic(true);
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setFallbackStatic(true);
      return undefined;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;
    let isTabVisible = !document.hidden;

    const target = { x: -9999, y: -9999, active: false };
    const current = { x: -9999, y: -9999, alpha: 0 };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame();
    };

    const drawFrame = () => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      // Base 40px grid lines
      ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += GRID_SIZE) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += GRID_SIZE) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // Soft ambient lime aura under cursor
      if (current.alpha > 0.01) {
        const aura = ctx.createRadialGradient(
          current.x,
          current.y,
          0,
          current.x,
          current.y,
          ILLUMINATION_RADIUS
        );
        aura.addColorStop(0, `rgba(206, 251, 5, ${0.1 * current.alpha})`);
        aura.addColorStop(0.5, `rgba(206, 251, 5, ${0.03 * current.alpha})`);
        aura.addColorStop(1, "rgba(206, 251, 5, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(
          current.x - ILLUMINATION_RADIUS,
          current.y - ILLUMINATION_RADIUS,
          ILLUMINATION_RADIUS * 2,
          ILLUMINATION_RADIUS * 2
        );
      }

      // Intersection crosshairs (+)
      for (let x = 0; x <= width; x += GRID_SIZE) {
        for (let y = 0; y <= height; y += GRID_SIZE) {
          let strength = 0;
          if (current.alpha > 0.01) {
            const dx = x - current.x;
            const dy = y - current.y;
            const dist = Math.hypot(dx, dy);
            if (dist < ILLUMINATION_RADIUS) {
              strength = (1 - dist / ILLUMINATION_RADIUS) * current.alpha;
            }
          }

          if (strength > 0.02) {
            ctx.strokeStyle = `rgba(206, 251, 5, ${0.18 + strength * 0.72})`;
          } else {
            ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
          }

          ctx.beginPath();
          ctx.moveTo(x - 3, y + 0.5);
          ctx.lineTo(x + 4, y + 0.5);
          ctx.moveTo(x + 0.5, y - 3);
          ctx.lineTo(x + 0.5, y + 4);
          ctx.stroke();
        }
      }
    };

    const tick = () => {
      rafId = 0;
      if (!isVisible || !isTabVisible) return;

      const targetAlpha = target.active ? 1 : 0;
      if (current.x < -5000 && target.active) {
        current.x = target.x;
        current.y = target.y;
      }

      current.x += (target.x - current.x) * 0.18;
      current.y += (target.y - current.y) * 0.18;
      current.alpha += (targetAlpha - current.alpha) * 0.12;

      drawFrame();

      const stillMoving =
        Math.abs(target.x - current.x) > 0.5 ||
        Math.abs(target.y - current.y) > 0.5 ||
        Math.abs(targetAlpha - current.alpha) > 0.01;

      if (stillMoving) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (!rafId && isVisible && isTabVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (inside) {
        target.x = event.clientX - rect.left;
        target.y = event.clientY - rect.top;
        target.active = true;
      } else {
        target.active = false;
      }
      scheduleTick();
    };

    const handlePointerLeave = () => {
      target.active = false;
      scheduleTick();
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (!isTabVisible && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (isTabVisible) {
        scheduleTick();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        } else if (isVisible) {
          scheduleTick();
        }
      },
      { threshold: 0.01 }
    );

    observer.observe(canvas);
    resize();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  if (fallbackStatic) {
    return (
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none bg-grid opacity-40 ${className}`.trim()}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none ${className}`.trim()}
    />
  );
};

export default InteractiveGrid;
