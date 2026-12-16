import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { FaCheckCircle, FaRedo, FaTerminal } from "react-icons/fa";
import Button from "./Button";
import { playCharge, playDeploySuccess, playTick } from "../../utils/sound";

const HOLD_DURATION_MS = 1400;
const RING_RADIUS = 38;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function getBuildStage(progress) {
  if (progress < 0.34) return "[1/3] QUANTIZING ONNX...";
  if (progress < 0.68) return "[2/3] BUILDING FASTAPI CONTAINER...";
  return "[3/3] POSTGIS + REDIS READY";
}

const HoldToDeploy = ({ className = "" }) => {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const [deployed, setDeployed] = useState(false);
  const reducedMotion = useReducedMotion();

  const rafRef = useRef(0);
  const holdingRef = useRef(false);
  const startTimeRef = useRef(0);
  const lastSoundRef = useRef(0);

  const stopHold = (resetProgress = true) => {
    holdingRef.current = false;
    setHolding(false);
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (resetProgress) {
      setProgress(0);
    }
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const beginHold = () => {
    if (deployed || holdingRef.current) return;
    holdingRef.current = true;
    setHolding(true);
    startTimeRef.current = performance.now();
    lastSoundRef.current = 0;

    const tick = (now) => {
      if (!holdingRef.current) return;
      const elapsed = now - startTimeRef.current;
      const next = Math.min(1, elapsed / HOLD_DURATION_MS);
      setProgress(next);

      if (now - lastSoundRef.current > 95) {
        lastSoundRef.current = now;
        playCharge(next);
      }

      if (next >= 1) {
        holdingRef.current = false;
        setHolding(false);
        setDeployed(true);
        playDeploySuccess();
        rafRef.current = 0;
        return;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  const handleKeyDown = (event) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (!event.repeat) {
        beginHold();
      }
    }
  };

  const handleKeyUp = (event) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (!deployed) {
        stopHold(true);
      }
    }
  };

  const handleReset = () => {
    playTick();
    stopHold(true);
    setDeployed(false);
  };

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
  const pct = Math.round(progress * 100);
  const stageText = deployed
    ? "LIVE // ENDPOINT ACTIVE"
    : holding
    ? getBuildStage(progress)
    : "HOLD 1.4S OR HOLD SPACE / ENTER";

  return (
    <div
      className={`relative rounded-2xl border border-white/12 bg-black/55 backdrop-blur-xl p-5 sm:p-6 ${className}`.trim()}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          {/* Radial Progress Trigger */}
          <button
            type="button"
            data-cursor="deploy"
            disabled={deployed}
            onPointerDown={beginHold}
            onPointerUp={() => !deployed && stopHold(true)}
            onPointerLeave={() => !deployed && stopHold(true)}
            onPointerCancel={() => !deployed && stopHold(true)}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onBlur={() => !deployed && stopHold(true)}
            aria-label={
              deployed
                ? "Endpoint deployed"
                : "Hold for 1.4 seconds to simulate deployment"
            }
            className={`relative w-24 h-24 shrink-0 rounded-full flex items-center justify-center select-none touch-none transition-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime ${
              deployed
                ? "cursor-default bg-lime/15 border border-lime/40"
                : "cursor-pointer bg-black/70 border border-white/15 hover:border-lime/50 active:scale-95"
            }`}
          >
            <svg
              viewBox="0 0 88 88"
              className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
              aria-hidden="true"
            >
              <circle
                cx="44"
                cy="44"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255, 255, 255, 0.1)"
                strokeWidth="3.5"
              />
              <circle
                cx="44"
                cy="44"
                r={RING_RADIUS}
                fill="none"
                stroke="#CEFB05"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={deployed ? 0 : strokeDashoffset}
                style={
                  reducedMotion
                    ? undefined
                    : {
                        filter:
                          holding || deployed
                            ? "drop-shadow(0 0 6px rgba(206, 251, 5, 0.7))"
                            : undefined,
                      }
                }
              />
            </svg>

            <div className="relative z-10 flex flex-col items-center text-center px-2">
              {deployed ? (
                <>
                  <FaCheckCircle size={20} className="text-lime mb-1" aria-hidden="true" />
                  <span className="font-mono text-[10px] font-semibold tracking-wider text-lime">
                    200 OK
                  </span>
                </>
              ) : (
                <>
                  <span className="font-mono text-xs font-semibold text-lime tabular-nums">
                    {holding ? `${pct}%` : "▶ ◀"}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-white/85 mt-0.5 leading-tight">
                    HOLD TO
                    <br />
                    DEPLOY
                  </span>
                </>
              )}
            </div>
          </button>

          {/* Build Stage Readout */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-lime mb-1.5">
              ▶ HOLD TO DEPLOY ◀
            </p>
            <p
              role="status"
              aria-live="polite"
              className="font-mono text-xs sm:text-sm text-white"
            >
              {stageText}
            </p>
            <p className="text-mist text-xs sm:text-sm mt-1">
              Simulate a production NanoRay INT8 + FastAPI + PostGIS rollout.
            </p>
          </div>
        </div>

        {deployed && (
          <button
            type="button"
            onClick={handleReset}
            className="self-start sm:self-center inline-flex items-center gap-2 glass-pill px-3 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider text-mist hover:text-lime hover:border-lime/50 transition-colors cursor-pointer"
          >
            <FaRedo size={10} aria-hidden="true" /> Reset
          </button>
        )}
      </div>

      {/* Unlocked Endpoint Preview */}
      {deployed && (
        <div className="mt-5 pt-5 border-t border-line flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="rounded-xl bg-lime/[0.06] border border-lime/30 px-4 py-3 flex-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-lime mb-1.5">
              <FaTerminal size={11} aria-hidden="true" />
              <span className="font-semibold">POST /v1/infer · 0.66ms · 200 OK</span>
            </div>
            <pre className="font-mono text-[11px] text-white/90 overflow-x-auto leading-relaxed">
{`{"status":"ok","model":"nanoray-v2-int8","params":"2.5M","postgis_ms":0.66}`}
            </pre>
          </div>

          <Button to="/contact" variant="primary" size="sm" className="shrink-0">
            Book a Build Sprint
          </Button>
        </div>
      )}
    </div>
  );
};

export default HoldToDeploy;
