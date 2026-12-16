import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const ROUTE_CODES = {
  "/": "SYS // HOME",
  "/home": "SYS // HOME",
  "/services": "SYS // SERVICES",
  "/projects": "SYS // PROJECTS",
  "/about": "SYS // ABOUT",
  "/contact": "SYS // CONTACT",
};

const ScrollTelemetry = () => {
  const { pathname } = useLocation();
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      const pct = maxScroll > 0 ? Math.round((window.scrollY / maxScroll) * 100) : 0;
      setScrollPct(Math.max(0, Math.min(100, pct)));
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [pathname]);

  const routeCode = ROUTE_CODES[pathname] || "SYS // 404";
  const formattedPct = `${String(scrollPct).padStart(3, "0")}%`;

  return (
    <aside
      aria-hidden="true"
      className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 pointer-events-none flex-col items-center gap-3 select-none"
    >
      <span
        className="font-mono text-[10px] tracking-[0.22em] text-mist uppercase"
        style={{ writingMode: "vertical-rl" }}
      >
        {routeCode}
      </span>

      <div className="w-[2px] h-28 rounded-full bg-white/15 overflow-hidden relative">
        <div
          className="w-full bg-lime rounded-full shadow-[0_0_8px_var(--color-lime)] transition-[height] duration-75"
          style={{ height: `${scrollPct}%` }}
        />
      </div>

      <span className="font-mono text-[10px] tracking-widest text-lime tabular-nums">
        {formattedPct}
      </span>
    </aside>
  );
};

export default ScrollTelemetry;
