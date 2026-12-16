import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaTerminal, FaTimes, FaArrowRight, FaExternalLinkAlt } from "react-icons/fa";
import { SITE } from "../../config/site";
import { playTick, playToggle } from "../../utils/sound";

const NAV_COMMANDS = [
  { label: "Home", route: "/", cmd: "cd /" },
  { label: "Services", route: "/services", cmd: "cd /services" },
  { label: "Projects", route: "/projects", cmd: "cd /projects" },
  { label: "About", route: "/about", cmd: "cd /about" },
  { label: "Contact", route: "/contact", cmd: "cd /contact" },
];

const QUICK_COMMANDS = [
  "help",
  "stack",
  "benchmarks",
  "edge",
  "papers",
  "contact",
  "copy-email",
];

const INITIAL_ENTRIES = [
  {
    id: "boot",
    command: "system --status",
    lines: [
      `${SITE.name} HUD Terminal · ${SITE.location}`,
      "Type `help`, click a command chip, or jump directly to a route.",
    ],
  },
];

const CommandTerminal = ({ isOpen, onClose }) => {
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState(INITIAL_ENTRIES);
  const [history, setHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const inputRef = useRef(null);
  const logEndRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return undefined;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        playTick();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries]);

  if (!isOpen) return null;

  const appendEntry = (command, lines, links = []) => {
    setEntries((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, command, lines, links },
    ]);
  };

  const navigateTo = (route) => {
    playTick();
    onClose();
    navigate(route);
  };

  const executeCommand = async (rawCommand) => {
    const trimmed = rawCommand.trim();
    if (!trimmed) return;

    const lower = trimmed.toLowerCase();
    setHistory((prev) => [trimmed, ...prev.slice(0, 19)]);
    setHistoryIdx(-1);
    setInput("");

    // Route shortcuts
    const routeMatch = NAV_COMMANDS.find(
      (item) =>
        lower === item.route ||
        lower === item.label.toLowerCase() ||
        lower === item.cmd
    );
    if (routeMatch) {
      navigateTo(routeMatch.route);
      return;
    }

    playToggle();

    if (lower === "clear" || lower === "cls") {
      setEntries([]);
      return;
    }

    if (lower === "help") {
      appendEntry(trimmed, [
        "Available commands:",
        "  help        — list terminal commands & routes",
        "  stack       — core AI, edge & backend stack",
        "  benchmarks  — measured model & API metrics",
        "  edge        — NanoRay V2 ViT→MobileNetV3 distillation",
        "  papers      — 2026 IJERT & arXiv publications",
        "  contact     — studio email, location & profiles",
        "  copy-email  — copy jingglabs@gmail.com to clipboard",
        "  clear       — clear terminal output",
      ]);
      return;
    }

    if (lower === "stack") {
      appendEntry(trimmed, [
        "AI & Edge:   PyTorch · YOLOv8 · Vision Transformers · MobileNetV3 · Grad-CAM",
        "RAG & Agents: LangGraph · FAISS + BM25 (RRF k=60) · Ollama · ChromaDB · Gemini",
        "Backend:     FastAPI · PostgreSQL / PostGIS · Redis · Docker · Pytest · n8n",
      ]);
      return;
    }

    if (lower === "benchmarks") {
      appendEntry(trimmed, [
        "NanoRay V2:    86M → 2.5M params (-97%) | 84.19% accuracy (RSNA Pneumonia)",
        "CivicLens:     25.5 ms → 0.66 ms PostGIS latency (-97%, p95 0.82 ms, 12k+ rows)",
        "Hybrid RAG:    Recall@5 0.95 → 1.00 | 0.46 ms mean retrieval | 44.2 pages/s",
        "Resume API:    20 s → ~1 s PostgreSQL query latency reduction",
      ]);
      return;
    }

    if (lower === "edge") {
      appendEntry(trimmed, [
        "NanoRay V2 Edge Distillation (T=4.0, α=0.25):",
        "  Teacher: ViT-B/16 (86.0M params, 344 MB FP32, ~142 ms)",
        "  Student: MobileNetV3 (2.5M params, 9.8 MB INT8, ~11 ms)",
        "  Result:  97% parameter reduction at 84.19% RSNA accuracy",
      ]);
      return;
    }

    if (lower === "papers") {
      appendEntry(
        trimmed,
        [
          "1. NanoRay V2: Bridging the Gap Between Transformers and Edge AI via Cross-Architecture Distillation (IJERT Vol. 15, Issue 01, 2026)",
          "2. Breaking the Geometric Bottleneck: Contrastive Expansion in Asymmetric Cross-Modal Distillation (arXiv:2603.06698 [cs.CV], 2026)",
        ],
        SITE.research.publications.map((pub) => ({
          label: pub.identifierLabel,
          href: pub.url,
        }))
      );
      return;
    }

    if (lower === "contact") {
      appendEntry(
        trimmed,
        [
          `Email:    ${SITE.email}`,
          `Location: ${SITE.location} · IST (UTC+5:30)`,
          `Founder:  ${SITE.founder.name} (${SITE.founder.education})`,
        ],
        [
          { label: "kabirthayani.tech", href: SITE.social.website },
          { label: "GitHub (@Kabirofficial)", href: SITE.social.github },
          { label: "LinkedIn", href: SITE.social.linkedin },
          { label: "Kaggle (@jinggxd)", href: SITE.social.kaggle },
        ]
      );
      return;
    }

    if (lower === "copy-email") {
      try {
        await navigator.clipboard.writeText(SITE.email);
        appendEntry(trimmed, [`Copied ${SITE.email} to clipboard.`]);
      } catch {
        appendEntry(trimmed, [`Clipboard unavailable — email: ${SITE.email}`]);
      }
      return;
    }

    appendEntry(trimmed, [
      `Unknown command: "${trimmed}". Type \`help\` for available commands.`,
    ]);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    executeCommand(input);
  };

  const handleInputKeyDown = (event) => {
    if (event.key === "ArrowUp" && history.length > 0) {
      event.preventDefault();
      const nextIdx = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput("");
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Jingg Labs command terminal"
      className="fixed inset-0 z-[70] flex items-start justify-center pt-16 sm:pt-24 px-4 pb-8 bg-black/75 backdrop-blur-md"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          playTick();
          onClose();
        }
      }}
    >
      <div className="w-full max-w-2xl glass-panel hud-corners rounded-2xl overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.95)]">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-line bg-black/50">
          <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-widest text-lime">
            <FaTerminal size={12} aria-hidden="true" />
            <span>JINGG LABS // COMMAND TERMINAL</span>
          </div>
          <button
            type="button"
            onClick={() => {
              playTick();
              onClose();
            }}
            aria-label="Close command terminal"
            className="inline-flex items-center gap-1.5 glass-pill px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider text-mist hover:text-lime hover:border-lime/50 transition-colors cursor-pointer"
          >
            <span>ESC</span>
            <FaTimes size={10} aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Shortcuts */}
        <div className="px-5 py-3 border-b border-line flex flex-wrap items-center gap-2 bg-black/30">
          <span className="font-mono text-[10px] uppercase tracking-widest text-mist mr-1">
            Routes:
          </span>
          {NAV_COMMANDS.map((nav) => (
            <button
              key={nav.route}
              type="button"
              onClick={() => navigateTo(nav.route)}
              className="inline-flex items-center gap-1.5 glass-pill px-2.5 py-1 rounded-full font-mono text-[11px] text-white/90 hover:text-lime hover:border-lime/50 transition-colors cursor-pointer"
            >
              <span>{nav.label}</span>
              <FaArrowRight size={9} aria-hidden="true" className="text-lime/80" />
            </button>
          ))}
        </div>

        {/* Output Log */}
        <div className="max-h-64 overflow-y-auto px-5 py-4 space-y-4 font-mono text-xs">
          {entries.map((entry) => (
            <div key={entry.id} className="space-y-1.5">
              <div className="flex items-center gap-2 text-lime">
                <span aria-hidden="true">$</span>
                <span>{entry.command}</span>
              </div>
              <div className="pl-4 space-y-1 text-mist leading-relaxed">
                {entry.lines.map((line, idx) => (
                  <p key={idx} className="whitespace-pre-wrap break-words">
                    {line}
                  </p>
                ))}
                {entry.links?.length > 0 && (
                  <div className="pt-1.5 flex flex-wrap gap-3">
                    {entry.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-lime hover:underline"
                      >
                        <span>{link.label}</span>
                        <FaExternalLinkAlt size={9} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={logEndRef} />
        </div>

        {/* Quick Command Chips */}
        <div className="px-5 py-2.5 border-t border-line flex flex-wrap items-center gap-1.5 bg-black/35">
          <span className="font-mono text-[10px] uppercase tracking-widest text-mist mr-1">
            Run:
          </span>
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => executeCommand(cmd)}
              className="px-2.5 py-0.5 rounded-full font-mono text-[11px] text-lime bg-lime/10 border border-lime/25 hover:bg-lime hover:text-black transition-colors cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* Command Input */}
        <form
          onSubmit={handleSubmit}
          className="px-5 py-3.5 border-t border-line bg-black/60 flex items-center gap-3"
        >
          <span aria-hidden="true" className="font-mono text-sm text-lime font-semibold">
            &gt;
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Type a command (help, benchmarks, edge, papers)..."
            aria-label="Terminal command input"
            className="flex-1 bg-transparent font-mono text-xs sm:text-sm text-white placeholder:text-mist/70 focus:outline-none"
          />
          <button
            type="submit"
            className="px-3 py-1 rounded-full bg-lime text-black font-mono text-[11px] font-semibold uppercase tracking-wider hover:brightness-110 transition cursor-pointer"
          >
            Run
          </button>
        </form>
      </div>
    </div>
  );
};

export default CommandTerminal;
