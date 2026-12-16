import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { playToggle } from "../../utils/sound";

const LOOP_POINTS = 96;
const OUTER_NODES = 48;

function createNeuralNodes() {
  const nodes = [];
  for (let i = 0; i < OUTER_NODES; i++) {
    // Deterministic Fibonacci-like distribution for balanced 3D cloud
    const t = (i / OUTER_NODES) * Math.PI * 2;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / OUTER_NODES);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    nodes.push({
      loopT: t,
      dirX: Math.sin(phi) * Math.cos(theta),
      dirY: Math.sin(phi) * Math.sin(theta),
      dirZ: Math.cos(phi),
      spread: 0.55 + ((i * 37) % 100) / 140,
      phase: (i * 0.73) % (Math.PI * 2),
      size: 1.5 + ((i * 19) % 10) / 8,
    });
  }
  return nodes;
}

const NEURAL_NODES = createNeuralNodes();

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function getInfinityPoint(t, scaleX, scaleY, scaleZ) {
  // Smooth 3D figure-8 lemniscate with depth separation at the crossing
  const sinT = Math.sin(t);
  const cosT = Math.cos(t);
  return {
    x: scaleX * sinT,
    y: scaleY * sinT * cosT * 1.45,
    z: scaleZ * cosT,
  };
}

function rotatePoint(p, yaw, pitch) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = p.y * cosP - z1 * sinP;
  const z2 = p.y * sinP + z1 * cosP;

  return { x: x1, y: y2, z: z2 };
}

const InfinityCore = ({ scrollNudge = 0, className = "" }) => {
  const [mode, setMode] = useState("full"); // "full" | "edge"
  const [animBlend, setAnimBlend] = useState(0); // 0 = full, 1 = edge
  const reducedMotion = useReducedMotion();

  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const targetBlendRef = useRef(0);
  const currentBlendRef = useRef(0);
  const scrollNudgeRef = useRef(0);
  const pointerRef = useRef({ targetYaw: 0, targetPitch: 0, yaw: 0, pitch: 0 });

  const isEdge = mode === "edge";

  useEffect(() => {
    targetBlendRef.current = isEdge ? 1 : 0;
    if (reducedMotion) {
      currentBlendRef.current = targetBlendRef.current;
      setAnimBlend(targetBlendRef.current);
    }
  }, [isEdge, reducedMotion]);

  useEffect(() => {
    scrollNudgeRef.current = Math.max(0, Math.min(0.28, scrollNudge));
  }, [scrollNudge]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let pulsePhase = 0;
    let lastTime = performance.now();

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
      drawFrame(0);
    };

    const drawFrame = (dtSec) => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const effectiveTarget =
        targetBlendRef.current === 1
          ? 1
          : Math.min(0.32, scrollNudgeRef.current);

      if (reducedMotion) {
        currentBlendRef.current = targetBlendRef.current;
      } else {
        currentBlendRef.current = lerp(
          currentBlendRef.current,
          effectiveTarget,
          Math.min(1, dtSec * 5.2)
        );
      }

      const blend = currentBlendRef.current;
      setAnimBlend((prev) =>
        Math.abs(prev - blend) > 0.004 ? blend : prev
      );

      // Smooth pointer tilt
      pointerRef.current.yaw = lerp(
        pointerRef.current.yaw,
        pointerRef.current.targetYaw,
        Math.min(1, dtSec * 6)
      );
      pointerRef.current.pitch = lerp(
        pointerRef.current.pitch,
        pointerRef.current.targetPitch,
        Math.min(1, dtSec * 6)
      );

      // Speed up pulse velocity dramatically in edge mode
      const speed = lerp(0.55, 1.85, blend);
      pulsePhase = (pulsePhase + dtSec * speed) % 1;

      const cx = width / 2;
      const cy = height / 2;
      const baseScale = Math.min(width, height);
      const scaleX = baseScale * lerp(0.36, 0.32, blend);
      const scaleY = baseScale * lerp(0.24, 0.21, blend);
      const scaleZ = baseScale * lerp(0.14, 0.09, blend);
      const fov = baseScale * 1.9;

      const autoYaw = reducedMotion ? 0.18 : Math.sin(pulsePhase * Math.PI * 2) * 0.12;
      const yaw = autoYaw + pointerRef.current.yaw;
      const pitch = 0.16 + pointerRef.current.pitch;

      const project = (pt) => {
        const r = rotatePoint(pt, yaw, pitch);
        const perspective = fov / (fov + r.z);
        return {
          x: cx + r.x * perspective,
          y: cy + r.y * perspective,
          z: r.z,
          scale: perspective,
        };
      };

      // Subtle central lime aura stronger in edge mode
      const auraRadius = baseScale * lerp(0.36, 0.44, blend);
      const aura = ctx.createRadialGradient(cx, cy, 0, cx, cy, auraRadius);
      aura.addColorStop(0, `rgba(206, 251, 5, ${lerp(0.08, 0.22, blend)})`);
      aura.addColorStop(0.55, `rgba(206, 251, 5, ${lerp(0.02, 0.07, blend)})`);
      aura.addColorStop(1, "rgba(206, 251, 5, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      // Precompute infinity loop points
      const loopProjected = [];
      for (let i = 0; i < LOOP_POINTS; i++) {
        const t = (i / LOOP_POINTS) * Math.PI * 2;
        const p3d = getInfinityPoint(t, scaleX, scaleY, scaleZ);
        loopProjected.push({
          ...project(p3d),
          raw: p3d,
          u: i / LOOP_POINTS,
        });
      }

      // Draw outer neural cloud & synaptic connections
      const cloudRadius = baseScale * lerp(0.24, 0.025, blend);
      for (let i = 0; i < NEURAL_NODES.length; i++) {
        const n = NEURAL_NODES[i];
        const anchor = getInfinityPoint(n.loopT, scaleX, scaleY, scaleZ);
        const drift = reducedMotion ? 0 : Math.sin(pulsePhase * Math.PI * 2 + n.phase) * (1 - blend) * 6;
        const offsetScale = cloudRadius * n.spread + drift;

        const node3d = {
          x: anchor.x + n.dirX * offsetScale,
          y: anchor.y + n.dirY * offsetScale,
          z: anchor.z + n.dirZ * offsetScale,
        };

        const pAnchor = project(anchor);
        const pNode = project(node3d);

        // Synaptic tether fades as nodes condense into core
        const tetherAlpha = lerp(0.18, 0.04, blend);
        ctx.strokeStyle =
          blend > 0.5
            ? `rgba(206, 251, 5, ${tetherAlpha})`
            : `rgba(255, 255, 255, ${tetherAlpha})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(pAnchor.x, pAnchor.y);
        ctx.lineTo(pNode.x, pNode.y);
        ctx.stroke();

        const nodeAlpha = lerp(0.45, 0.9, blend) * Math.min(1, pNode.scale);
        ctx.fillStyle =
          i % 3 === 0 || blend > 0.45
            ? `rgba(206, 251, 5, ${nodeAlpha})`
            : `rgba(255, 255, 255, ${nodeAlpha * 0.75})`;
        ctx.beginPath();
        ctx.arc(pNode.x, pNode.y, n.size * pNode.scale * lerp(1, 0.8, blend), 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw dual wireframe infinity strands
      for (let strand = 0; strand < 2; strand++) {
        const offsetZ = strand === 0 ? -4 : 4;
        ctx.beginPath();
        for (let i = 0; i <= LOOP_POINTS; i++) {
          const idx = i % LOOP_POINTS;
          const pt = loopProjected[idx];
          const px = pt.x;
          const py = pt.y + offsetZ * (1 - blend * 0.6);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle =
          strand === 0
            ? `rgba(255, 255, 255, ${lerp(0.28, 0.52, blend)})`
            : `rgba(206, 251, 5, ${lerp(0.25, 0.8, blend)})`;
        ctx.lineWidth = strand === 0 ? 1.2 : lerp(1.2, 2.2, blend);
        ctx.stroke();
      }

      // Draw energy pulse packets racing along the loop
      const packetCount = blend > 0.5 ? 4 : 2;
      for (let p = 0; p < packetCount; p++) {
        const headU = (pulsePhase + p / packetCount) % 1;
        const trailLen = blend > 0.5 ? 16 : 10;
        for (let s = 0; s < trailLen; s++) {
          const sampleU = (headU - s / LOOP_POINTS + 1) % 1;
          const idx = Math.floor(sampleU * LOOP_POINTS) % LOOP_POINTS;
          const pt = loopProjected[idx];
          const fade = 1 - s / trailLen;
          ctx.fillStyle = `rgba(206, 251, 5, ${fade * lerp(0.7, 1, blend)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, (1.4 + fade * 2.2) * pt.scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const tick = (now) => {
      rafId = 0;
      if (!isVisible || !isTabVisible || reducedMotion) return;
      const dtSec = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      drawFrame(dtSec);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion) {
        drawFrame(0);
        return;
      }
      if (!rafId && isVisible && isTabVisible) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handlePointerMove = (event) => {
      if (!containerRef.current) return;
      const fine = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
      if (!fine) return;
      const rect = containerRef.current.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / (rect.width || 1)) * 2 - 1;
      const ny = ((event.clientY - rect.top) / (rect.height || 1)) * 2 - 1;
      pointerRef.current.targetYaw = nx * 0.38;
      pointerRef.current.targetPitch = -ny * 0.25;
    };

    const handlePointerLeave = () => {
      pointerRef.current.targetYaw = 0;
      pointerRef.current.targetPitch = 0;
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (!isTabVisible) stopLoop();
      else startLoop();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (!isVisible) stopLoop();
        else startLoop();
      },
      { threshold: 0.05 }
    );

    observer.observe(canvas);
    resize();
    startLoop();

    const container = containerRef.current;
    window.addEventListener("resize", resize);
    container?.addEventListener("pointermove", handlePointerMove, { passive: true });
    container?.addEventListener("pointerleave", handlePointerLeave);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      stopLoop();
      observer.disconnect();
      window.removeEventListener("resize", resize);
      container?.removeEventListener("pointermove", handlePointerMove);
      container?.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [reducedMotion]);

  const handleModeSwitch = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    playToggle();
  };

  // Interpolated live telemetry between ViT FP32 and NanoRay INT8
  const paramsVal = lerp(86.0, 2.5, animBlend).toFixed(1);
  const footprintVal = lerp(344, 9.8, animBlend);
  const footprintDisplay =
    animBlend > 0.92 ? "9.8 MB" : `${Math.round(footprintVal)} MB`;
  const latencyDisplay = `${Math.round(lerp(142, 11, animBlend))} ms`;
  const accuracyDisplay =
    animBlend > 0.85
      ? "84.19% (RSNA)"
      : `${lerp(85.1, 84.19, animBlend).toFixed(1)}%`;

  const telemetry = [
    {
      label: "Parameters",
      value: animBlend > 0.92 ? "2.5M (-97%)" : `${paramsVal}M`,
    },
    { label: "Footprint", value: footprintDisplay },
    { label: "Latency", value: latencyDisplay },
    { label: "Accuracy", value: accuracyDisplay },
  ];

  return (
    <div
      ref={containerRef}
      className={`relative glass-panel hud-corners rounded-2xl p-4 sm:p-6 overflow-hidden ${className}`.trim()}
    >
      {/* Top HUD status row */}
      <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-lime">
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full bg-lime motion-safe:animate-pulse"
          />
          {isEdge ? "CORE // EDGE INT8" : "CORE // CLOUD FP32"}
        </span>
        <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-mist">
          {isEdge ? "NanoRay V2 · MobileNetV3" : "ViT-B/16 Teacher"}
        </span>
      </div>

      {/* 3D Infinity Particle Canvas */}
      <div className="relative w-full h-56 sm:h-64 md:h-72 rounded-xl bg-black/50 border border-white/10 overflow-hidden">
        <canvas
          ref={canvasRef}
          aria-label="Interactive 3D Infinity Core neural compression visualizer"
          className="block w-full h-full"
        />
      </div>

      {/* Cloud-to-Edge Switch */}
      <div
        role="group"
        aria-label="Model deployment mode"
        className="relative z-10 mt-4 grid grid-cols-2 gap-1.5 p-1 rounded-full bg-black/70 border border-white/12"
      >
        <button
          type="button"
          onClick={() => handleModeSwitch("full")}
          aria-pressed={!isEdge}
          className={`px-3 py-2 rounded-full font-mono text-[10px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime ${
            !isEdge
              ? "bg-white/12 text-white border border-white/20"
              : "text-mist hover:text-white border border-transparent"
          }`}
        >
          FULL MODEL (ViT · FP32)
        </button>
        <button
          type="button"
          onClick={() => handleModeSwitch("edge")}
          aria-pressed={isEdge}
          className={`px-3 py-2 rounded-full font-mono text-[10px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime ${
            isEdge
              ? "bg-lime text-black font-semibold shadow-[0_0_20px_color-mix(in_srgb,var(--color-lime)_40%,transparent)]"
              : "text-mist hover:text-lime border border-transparent"
          }`}
        >
          EDGE DEPLOY (NanoRay INT8)
        </button>
      </div>

      {/* Live Telemetry Grid */}
      <dl className="relative z-10 mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {telemetry.map((item) => (
          <div
            key={item.label}
            className={`rounded-xl px-3 py-2.5 border transition-colors ${
              isEdge
                ? "bg-lime/[0.07] border-lime/30"
                : "bg-black/45 border-white/10"
            }`}
          >
            <dt className="font-mono text-[10px] uppercase tracking-wider text-mist">
              {item.label}
            </dt>
            <dd
              className={`font-mono text-xs sm:text-sm font-semibold mt-0.5 tabular-nums ${
                isEdge ? "text-lime" : "text-white"
              }`}
            >
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default InfinityCore;
