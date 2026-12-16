import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  FaTimes,
  FaGithub,
  FaFileAlt,
  FaArrowRight,
  FaMicroscope,
} from "react-icons/fa";
import Button from "./Button";
import { playTick } from "../../utils/sound";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const BenchmarkBars = ({ benchmarks, animateBars }) => {
  if (!benchmarks?.length) return null;

  return (
    <div className="rounded-2xl bg-black/55 border border-white/12 p-5 space-y-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-lime">
        Measured Before vs. After Benchmarks
      </p>
      <div className="space-y-4">
        {benchmarks.map((item) => (
          <div key={item.label} className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-white font-medium">
                {item.label}
              </span>
              {item.delta && (
                <span className="font-mono text-[11px] text-lime bg-lime/10 border border-lime/25 rounded-full px-2.5 py-0.5">
                  {item.delta}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-mist w-14 shrink-0">
                  Before
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white/40 transition-all duration-700 ease-out"
                    style={{ width: animateBars ? `${item.beforePct}%` : "0%" }}
                  />
                </div>
                <span className="font-mono text-[11px] text-mist w-24 text-right tabular-nums shrink-0">
                  {item.beforeLabel}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-lime w-14 shrink-0">
                  After
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-lime shadow-[0_0_12px_color-mix(in_srgb,var(--color-lime)_55%,transparent)] transition-all duration-700 ease-out delay-100"
                    style={{ width: animateBars ? `${item.afterPct}%` : "0%" }}
                  />
                </div>
                <span className="font-mono text-[11px] text-lime font-semibold w-24 text-right tabular-nums shrink-0">
                  {item.afterLabel}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CaseStudyModal = ({ project, onClose }) => {
  const reducedMotion = useReducedMotion();
  const [animateBars, setAnimateBars] = useState(Boolean(reducedMotion));
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!project) return undefined;

    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.dispatchEvent(new CustomEvent("jingg:scroll-lock", { detail: true }));

    setAnimateBars(Boolean(reducedMotion));
    const barTimer = reducedMotion
      ? null
      : window.setTimeout(() => setAnimateBars(true), 60);

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        playTick();
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      if (barTimer) window.clearTimeout(barTimer);
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      window.dispatchEvent(new CustomEvent("jingg:scroll-lock", { detail: false }));
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === "function"
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [project, onClose, reducedMotion]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-modal-title"
      className="fixed inset-0 z-[75] flex items-center justify-end bg-black/80 backdrop-blur-md"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          playTick();
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        data-lenis-prevent
        className="relative w-full max-w-2xl h-full overflow-y-auto glass-panel hud-corners border-l border-white/15 p-6 sm:p-8 md:p-10 flex flex-col gap-6"
      >
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-line">
          <div>
            <span className="inline-block glass-pill px-3 py-1 rounded-full font-mono text-[11px] uppercase tracking-wider text-lime mb-3">
              {project.category}
            </span>
            <h2
              id="case-study-modal-title"
              className="text-2xl sm:text-3xl font-semibold text-white leading-tight"
            >
              {project.title}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => {
              playTick();
              onClose();
            }}
            aria-label="Close case study drawer"
            className="inline-flex items-center gap-1.5 glass-pill px-3 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider text-mist hover:text-lime hover:border-lime/50 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
          >
            <span>ESC</span>
            <FaTimes size={11} aria-hidden="true" />
          </button>
        </div>

        {/* Metric Badges */}
        {project.metrics?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {project.metrics.map((metric) => (
              <span
                key={metric}
                className="font-mono text-xs text-lime bg-lime/10 border border-lime/25 rounded-full px-3 py-1"
              >
                {metric}
              </span>
            ))}
          </div>
        )}

        {/* Visual Frame */}
        <div className="rounded-xl overflow-hidden bg-black/60 border border-white/12 aspect-video flex items-center justify-center p-3">
          {project.imageUrl ? (
            <img
              src={project.imageUrl}
              alt={project.imageAlt}
              width={project.imageWidth}
              height={project.imageHeight}
              className={
                project.imageFit === "cover"
                  ? "w-full h-full object-cover object-top rounded-lg"
                  : "max-h-full w-auto object-contain rounded-lg"
              }
            />
          ) : (
            <div className="w-full h-full relative rounded-lg border border-white/10 flex flex-col items-center justify-center bg-black/60 px-6 text-center overflow-hidden">
              <div className="absolute inset-0 bg-grid opacity-40 pointer-events-none" />
              <div className="relative z-10 w-12 h-12 rounded-xl bg-lime/10 border border-lime/25 flex items-center justify-center text-lime mb-3">
                <FaMicroscope size={20} aria-hidden="true" />
              </div>
              <span className="relative z-10 font-mono text-xs uppercase tracking-widest text-mist">
                {project.placeholderLabel || "Research & Vision Pipeline"}
              </span>
            </div>
          )}
        </div>

        {/* Benchmark Bars */}
        <BenchmarkBars benchmarks={project.benchmarks} animateBars={animateBars} />

        {/* Deep-Dive Breakdown */}
        <dl className="space-y-4 text-sm sm:text-base leading-relaxed">
          <div className="rounded-xl bg-black/45 border border-white/10 p-4">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-lime mb-1">
              Problem
            </dt>
            <dd className="text-mist">{project.problem}</dd>
          </div>

          <div className="rounded-xl bg-black/45 border border-white/10 p-4">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-lime mb-1">
              System Architecture
            </dt>
            <dd className="text-white/95">
              {project.architecture || project.approach}
            </dd>
          </div>

          <div className="rounded-xl bg-lime/[0.06] border border-lime/25 p-4">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-lime mb-1">
              Outcome &amp; Impact
            </dt>
            <dd className="text-white/95">{project.result}</dd>
          </div>

          {project.verification && (
            <div className="rounded-xl bg-black/45 border border-white/10 p-4">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-lime mb-1">
                Verification &amp; Testing
              </dt>
              <dd className="text-mist">{project.verification}</dd>
            </div>
          )}
        </dl>

        {/* Tech Pills */}
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="glass-pill font-mono text-xs text-white/90 rounded-full px-3 py-1"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* CTAs */}
        <div className="mt-auto pt-6 border-t border-line flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 glass-pill px-4 py-2 rounded-full font-mono text-xs text-white hover:text-lime hover:border-lime/50 transition-colors"
              >
                <FaGithub size={14} aria-hidden="true" />
                <span>GitHub Repo</span>
              </a>
            )}
            {project.paperUrl && (
              <a
                href={project.paperUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 glass-pill px-4 py-2 rounded-full font-mono text-xs text-white hover:text-lime hover:border-lime/50 transition-colors"
              >
                <FaFileAlt size={13} aria-hidden="true" />
                <span>{project.paperLabel || "DOI Paper"}</span>
              </a>
            )}
          </div>

          <Button to="/contact" variant="primary" size="sm" onClick={onClose}>
            <span>Build Similar System</span>
            <FaArrowRight size={11} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CaseStudyModal;
