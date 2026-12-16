import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import { FaArrowRight } from "react-icons/fa";
import GlassCard from "./GlassCard";
import { playTick } from "../../utils/sound";

const PIPELINE_NODES = [
  {
    id: "edge",
    step: "01 // EDGE & CLIENT",
    subtitle: "React / ONNX / Mobile",
    summary: "Lightweight client & local inference",
    description:
      "Browser, mobile, and edge clients capture field inputs or execute quantized INT8 vision models locally before syncing compact payloads.",
    telemetry: [
      { label: "Model Footprint", value: "9.8 MB INT8" },
      { label: "Edge Inference", value: "11 ms / frame" },
      { label: "Client Transport", value: "SSE + Multipart" },
    ],
    stack: ["React", "ONNX Runtime", "MobileNetV3", "GPS Exif", "SSE"],
    projectRef: {
      name: "NanoRay V2",
      to: "/projects#nanoray-v2",
    },
  },
  {
    id: "gateway",
    step: "02 // FASTAPI GATEWAY",
    subtitle: "FastAPI / JWT RBAC / Redis",
    summary: "202 Accepted async workers & auth",
    description:
      "Async FastAPI ingress enforces JWT role-based access (super_admin / dept_admin), immediately returns 202 Accepted, and dispatches heavy ML jobs to background workers.",
    telemetry: [
      { label: "Ingress Pattern", value: "202 Accepted" },
      { label: "Auth & Roles", value: "JWT RBAC" },
      { label: "Integration Suite", value: "10 Pytest Checks" },
    ],
    stack: ["FastAPI", "JWT RBAC", "Redis", "Docker", "Pytest"],
    projectRef: {
      name: "CivicLens",
      to: "/projects#civiclens",
    },
  },
  {
    id: "engine",
    step: "03 // MODEL & RAG ENGINE",
    subtitle: "PyTorch / YOLOv8 / FAISS + BM25",
    summary: "86M → 2.5M INT8 distillation & 0.46ms RRF",
    description:
      "Dedicated inference workers run distilled PyTorch classifiers, YOLOv8 detectors, or hybrid FAISS + BM25 Reciprocal Rank Fusion (k=60) with offline Ollama.",
    telemetry: [
      { label: "Compression", value: "86M → 2.5M (-97%)" },
      { label: "RRF Retrieval", value: "0.46 ms Mean" },
      { label: "Recall@5", value: "0.95 → 1.00" },
    ],
    stack: ["PyTorch", "YOLOv8", "FAISS + BM25", "RRF (k=60)", "Ollama"],
    projectRef: {
      name: "AI Research Paper Assistant",
      to: "/projects#research-assistant",
    },
  },
  {
    id: "storage",
    step: "04 // GEOSPATIAL & VECTOR DB",
    subtitle: "PostgreSQL / PostGIS / ChromaDB",
    summary: "0.66ms GIST spatial queries & 20s → 1s API",
    description:
      "Indexed PostgreSQL + PostGIS (ST_DWithin with GIST & B-tree indexes) and ChromaDB vector stores deduplicate records and ground downstream responses at sub-millisecond speed.",
    telemetry: [
      { label: "Spatial Query", value: "25.5 → 0.66 ms (-97%)" },
      { label: "Tail Latency", value: "0.82 ms p95" },
      { label: "API Query Opt.", value: "20 s → ~1 s" },
    ],
    stack: ["PostgreSQL", "PostGIS GIST", "B-tree Index", "ChromaDB", "FAISS"],
    projectRef: {
      name: "CivicLens",
      to: "/projects#civiclens",
    },
  },
];

const ArchitecturePipeline = ({ className = "" }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const activeNode = PIPELINE_NODES[activeIndex];

  const handleSelect = (idx) => {
    if (idx !== activeIndex) {
      playTick();
      setActiveIndex(idx);
    }
  };

  return (
    <section
      aria-label="Interactive system architecture blueprint"
      className={`relative mb-20 ${className}`.trim()}
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-lime mb-2.5">
            SYSTEM BLUEPRINT // INTERACTIVE
          </p>
          <h2 className="text-2xl md:text-4xl font-semibold tracking-tight text-white">
            End-to-End Inference &amp; Backend Topology
          </h2>
        </div>
        <p className="font-mono text-xs text-mist">
          Select any stage to inspect latency &amp; stack telemetry
        </p>
      </div>

      {/* Desktop SVG Flow Connectors */}
      <div className="hidden lg:block relative mb-3 px-12" aria-hidden="true">
        <svg viewBox="0 0 900 28" className="w-full h-7 overflow-visible">
          {[0, 1, 2].map((segIdx) => {
            const x1 = 75 + segIdx * 250;
            const x2 = x1 + 250;
            const lit = segIdx < activeIndex;
            const current = segIdx === activeIndex;
            return (
              <g key={segIdx}>
                <line
                  x1={x1}
                  y1={14}
                  x2={x2}
                  y2={14}
                  stroke={
                    lit || current
                      ? "rgba(206, 251, 5, 0.75)"
                      : "rgba(255, 255, 255, 0.16)"
                  }
                  strokeWidth={lit || current ? "2" : "1.5"}
                  strokeDasharray={current && !reducedMotion ? "6 6" : undefined}
                >
                  {current && !reducedMotion && (
                    <animate
                      attributeName="stroke-dashoffset"
                      from="24"
                      to="0"
                      dur="0.9s"
                      repeatCount="indefinite"
                    />
                  )}
                </line>
              </g>
            );
          })}

          {PIPELINE_NODES.map((node, idx) => {
            const cx = 75 + idx * 250;
            const active = idx === activeIndex;
            const passed = idx < activeIndex;
            return (
              <circle
                key={node.id}
                cx={cx}
                cy={14}
                r={active ? 6 : 4}
                fill={active || passed ? "#CEFB05" : "#050505"}
                stroke={active || passed ? "#CEFB05" : "rgba(255, 255, 255, 0.35)"}
                strokeWidth="2"
              />
            );
          })}
        </svg>
      </div>

      {/* 4 Interactive Node Cards */}
      <div
        role="tablist"
        aria-label="Architecture pipeline stages"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
      >
        {PIPELINE_NODES.map((node, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={node.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls="pipeline-telemetry-panel"
              onClick={() => handleSelect(idx)}
              className={`text-left rounded-2xl p-5 border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime ${
                isSelected
                  ? "glass-panel border-lime/60 bg-lime/[0.08] shadow-[0_0_28px_color-mix(in_srgb,var(--color-lime)_16%,transparent)]"
                  : "glass-panel border-white/12 hover:border-lime/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span
                  className={`font-mono text-[11px] tracking-widest uppercase ${
                    isSelected ? "text-lime font-semibold" : "text-lime/85"
                  }`}
                >
                  {node.step}
                </span>
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full transition-colors ${
                    isSelected
                      ? "bg-lime shadow-[0_0_10px_var(--color-lime)]"
                      : "bg-white/25"
                  }`}
                />
              </div>
              <p className="font-mono text-xs text-white font-medium mb-1.5">
                {node.subtitle}
              </p>
              <p className="text-mist text-xs sm:text-sm leading-relaxed">
                {node.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Live Node Telemetry Inspector */}
      <GlassCard
        id="pipeline-telemetry-panel"
        role="tabpanel"
        aria-live="polite"
        className="p-6 sm:p-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="font-mono text-[11px] uppercase tracking-widest text-lime bg-lime/10 border border-lime/25 rounded-full px-3 py-1">
                TELEMETRY // {activeNode.step}
              </span>
              <span className="font-mono text-xs text-mist">
                {activeNode.subtitle}
              </span>
            </div>
            <p className="text-white/95 text-sm sm:text-base leading-relaxed mb-5">
              {activeNode.description}
            </p>
            <div className="flex flex-wrap gap-2">
              {activeNode.stack.map((tech) => (
                <span
                  key={tech}
                  className="glass-pill font-mono text-xs text-white/90 rounded-full px-3 py-1"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:w-[26rem] shrink-0 space-y-4">
            <dl className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
              {activeNode.telemetry.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-black/55 border border-white/12 px-4 py-2.5 flex items-center justify-between gap-3"
                >
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-mist">
                    {item.label}
                  </dt>
                  <dd className="font-mono text-xs sm:text-sm font-semibold text-lime tabular-nums">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex items-center justify-between pt-2 border-t border-line">
              <span className="font-mono text-[11px] uppercase tracking-wider text-mist">
                Verified in production:
              </span>
              <Link
                to={activeNode.projectRef.to}
                onClick={() => playTick()}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-lime hover:underline rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
              >
                <span>{activeNode.projectRef.name}</span>
                <FaArrowRight size={10} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default ArchitecturePipeline;
