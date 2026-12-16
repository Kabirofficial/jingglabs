import React, { useState, useRef, useEffect } from "react";
import { useForm, ValidationError } from "@formspree/react";
import {
  FaEnvelope,
  FaLinkedin,
  FaGithub,
  FaKaggle,
  FaGlobe,
  FaCopy,
  FaCheck,
  FaPaperPlane,
  FaCheckCircle,
} from "react-icons/fa";
import { Button, GlassCard, PageHeader, Reveal } from "../components";
import { SITE } from "../config/site";
import { playDeploySuccess, playTick, playToggle } from "../utils/sound";

const FORMSPREE_ID = import.meta.env.VITE_FORMSPREE_ID;

const FOCUS_AREAS = [
  {
    id: "Applied AI / CV",
    stack: ["PyTorch", "YOLOv8", "Grad-CAM"],
    note: "Custom vision detection & verifiable evaluation",
  },
  {
    id: "Edge Model Compression",
    stack: ["Knowledge Distillation", "INT8 / ONNX", "MobileNetV3"],
    note: "Up to 97% parameter reduction for CPU/edge hardware",
  },
  {
    id: "Hybrid RAG / LLM",
    stack: ["LangGraph", "FAISS + BM25 (RRF)", "Ollama / Gemini"],
    note: "Grounded page/symbol citations & SSE streaming",
  },
  {
    id: "FastAPI Backend",
    stack: ["FastAPI (202 Async)", "PostgreSQL / PostGIS", "Redis + Docker"],
    note: "Sub-ms spatial/indexed queries & Pytest suite",
  },
];

const ENGAGEMENT_MODES = [
  {
    id: "2-Week Prototype",
    cadence: "2 weeks · Benchmarked PoC + eval notebook & API endpoint",
  },
  {
    id: "Production MVP",
    cadence: "4–6 weeks · Dockerized FastAPI, DB indexing, CI tests & docs",
  },
  {
    id: "Latency & DB Optimization",
    cadence: "1–3 weeks · Query profiling (GIST/B-tree), async workers & INT8",
  },
];

const INPUT_CLASSES =
  "w-full rounded-xl bg-black/55 backdrop-blur-md border border-white/12 px-4 py-3 text-white placeholder:text-mist/85 focus:outline-none focus:border-lime focus:ring-2 focus:ring-lime/20 transition-colors";

const FormspreeInquiryForm = ({ formId }) => {
  const [state, handleSubmit, reset] = useForm(formId);
  const [selectedAreas, setSelectedAreas] = useState([
    "Applied AI / CV",
    "FastAPI Backend",
  ]);
  const [engagementMode, setEngagementMode] = useState("Production MVP");
  const [message, setMessage] = useState("");
  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    if (state.succeeded) {
      playDeploySuccess();
    }
  }, [state.succeeded]);

  const toggleFocusArea = (areaId) => {
    playTick();
    setSelectedAreas((prev) => {
      if (prev.includes(areaId)) {
        return prev.length > 1 ? prev.filter((item) => item !== areaId) : prev;
      }
      return [...prev, areaId];
    });
  };

  const activeAreas = FOCUS_AREAS.filter((a) => selectedAreas.includes(a.id));
  const recommendedStack = Array.from(
    new Set(activeAreas.flatMap((a) => a.stack))
  );
  const activeEngagement =
    ENGAGEMENT_MODES.find((m) => m.id === engagementMode) || ENGAGEMENT_MODES[1];

  const handlePrefillBrief = () => {
    playToggle();
    const areaNotes = activeAreas.map((a) => `- ${a.id}: ${a.note}`).join("\n");
    const brief = [
      `Engagement Mode: ${activeEngagement.id} (${activeEngagement.cadence})`,
      `Focus Areas: ${selectedAreas.join(", ")}`,
      `Recommended Stack: ${recommendedStack.join(", ")}`,
      "",
      "Scope Notes:",
      areaNotes,
      "",
      "Project Context / Dataset / Target Latency:",
      "- ",
    ].join("\n");
    setMessage(brief);
    setPrefilled(true);
    window.setTimeout(() => setPrefilled(false), 2000);
  };

  if (state.succeeded) {
    return (
      <div
        role="status"
        className="rounded-2xl bg-lime/[0.06] border border-lime/30 p-6 sm:p-8 space-y-4"
      >
        <div className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-widest text-lime">
          <FaCheckCircle size={15} aria-hidden="true" />
          <span>200 OK // INQUIRY RECEIVED</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-semibold text-white">
          Thanks for reaching out!
        </h3>
        <p className="text-mist text-sm sm:text-base leading-relaxed">
          Your message has been sent to {SITE.name}. We typically reply within 24 hours (IST).
        </p>
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              playTick();
              reset();
            }}
          >
            Send another inquiry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Interactive Project Scope & Latency Configurator */}
      <div className="rounded-2xl bg-black/55 border border-white/12 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-lime">
            Scope &amp; Latency Configurator
          </p>
          <span className="font-mono text-[11px] text-mist">
            Optional brief generator
          </span>
        </div>

        {/* Focus Area Pills (Multi-select) */}
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-mist mb-2.5">
            Focus Area (select one or more)
          </p>
          <div className="flex flex-wrap gap-2">
            {FOCUS_AREAS.map((area) => {
              const active = selectedAreas.includes(area.id);
              return (
                <button
                  key={area.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleFocusArea(area.id)}
                  className={`px-3 py-1.5 rounded-full font-mono text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime ${
                    active
                      ? "bg-lime text-black font-semibold"
                      : "glass-pill text-white/85 hover:text-lime hover:border-lime/50"
                  }`}
                >
                  {area.id}
                </button>
              );
            })}
          </div>
        </div>

        {/* Engagement Mode Pills (Single-select) */}
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-mist mb-2.5">
            Engagement Mode
          </p>
          <div
            role="radiogroup"
            aria-label="Engagement mode"
            className="flex flex-wrap gap-2"
          >
            {ENGAGEMENT_MODES.map((mode) => {
              const active = engagementMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    playTick();
                    setEngagementMode(mode.id);
                  }}
                  className={`px-3 py-1.5 rounded-full font-mono text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime ${
                    active
                      ? "bg-lime/15 text-lime border border-lime/50 font-semibold"
                      : "glass-pill text-white/85 hover:text-lime hover:border-lime/50"
                  }`}
                >
                  {mode.id}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Estimated Architecture Brief */}
        <div className="rounded-xl bg-lime/[0.05] border border-lime/25 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-lime">
              Estimated Architecture Brief
            </span>
            <button
              type="button"
              onClick={handlePrefillBrief}
              className="inline-flex items-center gap-1.5 glass-pill px-3 py-1 rounded-full font-mono text-[11px] text-lime border-lime/40 hover:bg-lime hover:text-black transition-colors cursor-pointer"
            >
              {prefilled ? "Brief prefilled!" : "Prefill inquiry brief"}
            </button>
          </div>
          <p className="font-mono text-xs text-white/95">
            Cadence: <span className="text-mist">{activeEngagement.cadence}</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {recommendedStack.map((tech) => (
              <span
                key={tech}
                className="font-mono text-[11px] text-lime bg-lime/10 border border-lime/25 rounded-full px-2.5 py-0.5"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label
            htmlFor="contact-name"
            className="block font-mono text-xs uppercase tracking-wider text-mist mb-2"
          >
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            placeholder="Your name"
            className={INPUT_CLASSES}
          />
          <ValidationError
            prefix="Name"
            field="name"
            errors={state.errors}
            className="mt-2 font-mono text-xs text-lime"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="block font-mono text-xs uppercase tracking-wider text-mist mb-2"
          >
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="you@company.com"
            className={INPUT_CLASSES}
          />
          <ValidationError
            prefix="Email"
            field="email"
            errors={state.errors}
            className="mt-2 font-mono text-xs text-lime"
          />
        </div>

        <div>
          <label
            htmlFor="message"
            className="block font-mono text-xs uppercase tracking-wider text-mist mb-2"
          >
            What are you building?
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe the problem, data or models involved, and what shipped looks like..."
            className={`${INPUT_CLASSES} resize-y`}
          />
          <ValidationError
            prefix="Message"
            field="message"
            errors={state.errors}
            className="mt-2 font-mono text-xs text-lime"
          />
        </div>

        <ValidationError
          errors={state.errors}
          className="rounded-xl glass-pill border-lime/40 px-4 py-3 font-mono text-xs text-lime"
        />

        <Button type="submit" variant="primary" disabled={state.submitting}>
          <FaPaperPlane size={13} aria-hidden="true" />
          {state.submitting ? "Sending..." : "Send inquiry"}
        </Button>
      </form>
    </div>
  );
};

const ContactPage = () => {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      playTick();
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = `mailto:${SITE.email}`;
    }
  };

  const profiles = [
    {
      icon: (
        <FaLinkedin
          size={18}
          className="text-mist group-hover:text-lime transition-colors"
          aria-hidden="true"
        />
      ),
      label: "LinkedIn",
      handle: "Thayani Kabir",
      href: SITE.social.linkedin,
    },
    {
      icon: (
        <FaGithub
          size={18}
          className="text-mist group-hover:text-lime transition-colors"
          aria-hidden="true"
        />
      ),
      label: "GitHub",
      handle: "@Kabirofficial",
      href: SITE.social.github,
    },
    {
      icon: (
        <FaKaggle
          size={18}
          className="text-mist group-hover:text-lime transition-colors"
          aria-hidden="true"
        />
      ),
      label: "Kaggle",
      handle: "@jinggxd",
      href: SITE.social.kaggle,
    },
    {
      icon: (
        <FaGlobe
          size={18}
          className="text-mist group-hover:text-lime transition-colors"
          aria-hidden="true"
        />
      ),
      label: "Personal Website",
      handle: "kabirthayani.tech",
      href: SITE.social.website,
    },
  ];

  return (
    <>
      <title>{`Contact | ${SITE.name}`}</title>
      <meta
        name="description"
        content="Start an applied AI, computer vision, or backend engineering project with Jingg Labs."
      />
      <link rel="canonical" href={`${SITE.url}/contact`} />
      <main className="bg-black text-white min-h-screen pt-16 md:pt-20 pb-24 selection:bg-lime selection:text-black overflow-x-clip font-sans">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <PageHeader
            eyebrow="CONTACT // START A PROJECT"
            title="Start a conversation"
            subtitle="Tell us what you are building, what data or stack you have, and what timeline you are aiming for."
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div
              aria-hidden="true"
              className="absolute top-10 left-1/3 w-[40rem] max-w-full h-80 glass-orb-lime"
            />

            {/* Inquiry Form */}
            <Reveal className="relative z-10 lg:col-span-7">
              <GlassCard as="section" className="p-8 md:p-10">
                <h2 className="text-2xl font-semibold text-white mb-2">
                  Project inquiry
                </h2>
                <p className="font-mono text-xs text-mist mb-8">
                  Response within 24 hours · IST (UTC+5:30) · Fixed-scope sprints &amp; production builds
                </p>

                {FORMSPREE_ID ? (
                  <FormspreeInquiryForm formId={FORMSPREE_ID} />
                ) : (
                  <div className="rounded-2xl glass-pill border-lime/30 p-6 space-y-3">
                    <p className="font-mono text-xs uppercase tracking-wider text-lime">
                      Form endpoint not configured
                    </p>
                    <p className="text-mist text-sm leading-relaxed">
                      Set <code className="font-mono text-white">VITE_FORMSPREE_ID</code> in your environment, or email{" "}
                      <a
                        href={`mailto:${SITE.email}`}
                        className="font-mono text-lime hover:underline"
                      >
                        {SITE.email}
                      </a>{" "}
                      directly.
                    </p>
                  </div>
                )}
              </GlassCard>
            </Reveal>

            {/* Direct Email & Profiles */}
            <aside className="relative z-10 lg:col-span-5 space-y-6">
              <Reveal delay={0.08}>
                <GlassCard className="p-8">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime">
                      Direct Email
                    </p>
                    {copied && (
                      <span
                        role="status"
                        className="font-mono text-xs bg-lime text-black font-medium rounded-full px-2.5 py-0.5"
                      >
                        Copied!
                      </span>
                    )}
                  </div>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="inline-flex items-center gap-3 text-lg sm:text-xl font-semibold text-white hover:text-lime transition-colors break-all rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                  >
                    <FaEnvelope size={18} className="text-lime shrink-0" aria-hidden="true" />
                    {SITE.email}
                  </a>
                  <p className="text-mist text-sm mt-3 mb-6">
                    Prefer to write from webmail? Copy our address or send a brief anytime—we reply within 24 hours.
                  </p>
                  <Button type="button" variant="secondary" onClick={handleCopyEmail}>
                    {copied ? (
                      <>
                        <FaCheck size={13} className="text-lime" aria-hidden="true" /> Copied!
                      </>
                    ) : (
                      <>
                        <FaCopy size={13} aria-hidden="true" /> Copy email
                      </>
                    )}
                  </Button>
                </GlassCard>
              </Reveal>

              <Reveal delay={0.16}>
                <GlassCard className="p-8">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime mb-5">
                    Profiles
                  </p>
                  <div className="space-y-3.5">
                    {profiles.map(({ icon, label, handle, href }) => (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-4 rounded-xl glass-pill hover:border-lime/50 hover:bg-white/[0.08] transition-colors group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                      >
                        <div className="flex items-center gap-3">
                          {icon}
                          <div>
                            <p className="text-sm font-semibold text-white">{label}</p>
                            <p className="font-mono text-xs text-mist">{handle}</p>
                          </div>
                        </div>
                        <span
                          aria-hidden="true"
                          className="font-mono text-xs text-mist group-hover:text-lime transition-colors"
                        >
                          →
                        </span>
                      </a>
                    ))}
                  </div>
                </GlassCard>
              </Reveal>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
};

export default ContactPage;
