import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion as Motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import { FaBrain, FaServer, FaMicrochip, FaArrowRight } from "react-icons/fa";
import {
  Button,
  GlassCard,
  HoldToDeploy,
  InfinityCore,
  InteractiveGrid,
  Logo,
  Reveal,
  ScrambleText,
} from "../components";
import { SITE } from "../config/site";

const capabilities = [
  {
    index: "01 //",
    icon: <FaBrain size={18} aria-hidden="true" />,
    title: "Applied AI and ML",
    description:
      "Vision, language and retrieval systems, trained and evaluated on your data.",
  },
  {
    index: "02 //",
    icon: <FaServer size={18} aria-hidden="true" />,
    title: "Backend and APIs",
    description:
      "Clean, documented services that put models to work.",
  },
  {
    index: "03 //",
    icon: <FaMicrochip size={18} aria-hidden="true" />,
    title: "Edge and efficient AI",
    description:
      "Smaller models that run on affordable hardware without losing accuracy.",
  },
];

const processSteps = [
  {
    step: "01 //",
    title: "Scope",
    phase: "DEFINE",
    description: "Define the problem, the data, and what success means.",
  },
  {
    step: "02 //",
    title: "Prototype",
    phase: "BUILD",
    description: "A fast, testable first version.",
  },
  {
    step: "03 //",
    title: "Evaluate",
    phase: "BENCHMARK",
    description: "Real metrics on real data.",
  },
  {
    step: "04 //",
    title: "Ship",
    phase: "DEPLOY",
    description: "API, deployment, documentation.",
  },
  {
    step: "05 //",
    title: "Maintain",
    phase: "ITERATE",
    description: "Monitoring and iteration.",
  },
];

const featuredWork = [
  {
    slug: "nanoray-v2",
    title: "NanoRay V2: Edge Vision Compression",
    tag: "Edge Vision",
    metric: "97% Smaller · 84.19% Acc",
    summary:
      "Cross-architecture PyTorch distillation compressing an 86M ViT teacher into a 2.5M MobileNetV3 student (IJERT, 2026).",
  },
  {
    slug: "civiclens",
    title: "CivicLens: AI Road Damage Reporting",
    tag: "Computer Vision & API",
    metric: "97% Faster · 0.66 ms PostGIS",
    summary:
      "Async FastAPI + YOLOv8 pipeline with PostGIS ST_DWithin GIST indexing cutting duplicate query latency across 12,000+ records.",
  },
  {
    slug: "jinggstack",
    title: `JinggStack, by ${SITE.name}`,
    tag: "RAG & Agents",
    metric: "LangGraph · AST + Doc Index",
    summary:
      "Agentic code and document retrieval built with LangGraph and multi-source AST indexing for grounded technical Q&A.",
  },
];

const HomePage = () => {
  const heroRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [scrollNudge, setScrollNudge] = useState(0);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setScrollNudge(latest * 0.28);
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.15]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 40]);

  return (
    <>
      <title>{`${SITE.name} | Applied AI and Backend Engineering`}</title>
      <meta name="description" content={SITE.description} />
      <link rel="canonical" href={`${SITE.url}/`} />
      <main className="bg-black text-white min-h-screen font-sans selection:bg-lime selection:text-black overflow-x-clip">
        {/* Hero */}
        <section
          ref={heroRef}
          className="relative min-h-[calc(100vh-5rem)] flex items-center overflow-hidden bg-black pt-10 pb-20 px-6 md:px-12"
        >
          <InteractiveGrid />
          <div className="absolute inset-x-0 bottom-0 h-80 md:h-[26rem] pointer-events-none glow-lime" />

          <Motion.div
            style={
              reducedMotion
                ? undefined
                : { opacity: heroOpacity, scale: heroScale, y: heroY }
            }
            className="relative z-10 max-w-[1400px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
          >
            <div className="lg:col-span-6 text-center lg:text-left">
              <Reveal delay={0} y={14}>
                <div className="inline-flex items-center gap-2.5 glass-pill px-4 py-1.5 rounded-full text-lime font-mono text-[11px] sm:text-xs tracking-[0.2em] uppercase mb-7">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-lime motion-safe:animate-pulse"
                  />
                  <ScrambleText text="SYSTEM // GUJARAT, IN · EDGE + CLOUD AI" />
                </div>
              </Reveal>

              <Reveal delay={0.06} y={18}>
                <div className="flex items-center justify-center lg:justify-start gap-3.5 mb-5">
                  <Logo className="h-10 sm:h-12 w-auto" variant="mark" decorative />
                  <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.25em] text-lime">
                    APPLIED AI // BACKEND
                  </p>
                </div>

                <h1 className="text-4xl sm:text-6xl xl:text-7xl font-bold tracking-tight text-white leading-[1.04] mb-6">
                  {SITE.tagline}
                </h1>
              </Reveal>

              <Reveal delay={0.14} y={18}>
                <p className="max-w-xl mx-auto lg:mx-0 text-mist text-base sm:text-xl leading-relaxed mb-9">
                  {SITE.name} designs machine learning systems and the backend that runs them, from first prototype to production.
                </p>
              </Reveal>

              <Reveal delay={0.2} y={18}>
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                  <Button to="/contact" variant="primary">
                    Start a project
                  </Button>
                  <Button to="/projects" variant="secondary">
                    See our work
                  </Button>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.12} y={20} className="lg:col-span-6">
              <InfinityCore scrollNudge={scrollNudge} />
            </Reveal>
          </Motion.div>
        </section>

        <div className="max-w-[1400px] mx-auto px-6 md:px-12 pb-24 space-y-28">
          {/* What we do */}
          <section className="relative">
            <div
              aria-hidden="true"
              className="absolute -top-12 left-1/2 -translate-x-1/2 w-[48rem] max-w-full h-72 glass-orb-lime"
            />
            <Reveal className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-lime mb-3">
                  What we do
                </p>
                <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-white">
                  Built for production, not demos.
                </h2>
              </div>
              <p className="text-mist text-sm md:text-base max-w-md">
                {SITE.secondaryTagline} Practical model engineering paired with reliable backend infrastructure.
              </p>
            </Reveal>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {capabilities.map(({ index, icon, title, description }, idx) => (
                <Reveal key={title} delay={idx * 0.08} className="h-full">
                  <GlassCard interactive className="p-8 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-11 h-11 rounded-xl bg-lime/10 border border-lime/25 flex items-center justify-center text-lime">
                        {icon}
                      </div>
                      <span className="font-mono text-xs text-lime/90 tracking-widest">
                        <ScrambleText text={index} />
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>
                    <p className="text-mist text-sm sm:text-base leading-relaxed">
                      {description}
                    </p>
                  </GlassCard>
                </Reveal>
              ))}
            </div>
          </section>

          {/* How we work (Kinetic Index Rows) */}
          <section className="relative border-t border-line pt-20">
            <div
              aria-hidden="true"
              className="absolute top-24 -right-24 w-96 h-96 glass-orb-lime"
            />
            <Reveal className="relative z-10 mb-12">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-lime mb-3">
                How we work
              </p>
              <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-white">
                From problem statement to running service.
              </h2>
            </Reveal>

            <div className="relative z-10 flex flex-col gap-3">
              {processSteps.map((item, idx) => (
                <Reveal key={item.step} delay={idx * 0.06}>
                  <GlassCard
                    interactive
                    className="px-6 py-5 sm:px-8 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8">
                      <span className="font-mono text-sm font-semibold text-lime tracking-widest shrink-0">
                        <ScrambleText text={item.step} />
                      </span>
                      <h3 className="font-display text-xl font-semibold text-white sm:w-36 shrink-0">
                        {item.title}
                      </h3>
                      <p className="text-mist text-sm sm:text-base leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                    <span className="self-start sm:self-center shrink-0 glass-pill px-3 py-1 rounded-full font-mono text-[11px] tracking-widest text-white/80 group-hover/glass:border-lime/50 group-hover/glass:text-lime group-hover/glass:translate-x-0.5 transition-all duration-300">
                      {item.phase}
                    </span>
                  </GlassCard>
                </Reveal>
              ))}
            </div>
          </section>

          {/* Selected work preview */}
          <section className="relative border-t border-line pt-20">
            <div
              aria-hidden="true"
              className="absolute top-20 left-1/2 -translate-x-1/2 w-[46rem] max-w-full h-72 glass-orb-lime"
            />
            <Reveal className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-lime mb-3">
                  Selected work
                </p>
                <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-white">
                  Systems we&apos;ve shipped.
                </h2>
              </div>
              <Button to="/projects" variant="secondary">
                View all projects <FaArrowRight size={12} aria-hidden="true" />
              </Button>
            </Reveal>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredWork.map((item, idx) => (
                <Reveal key={item.slug} delay={idx * 0.08} className="h-full">
                  <GlassCard
                    as={Link}
                    to={`/projects#${item.slug}`}
                    interactive
                    className="p-8 flex flex-col justify-between h-full group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="inline-block glass-pill px-3 py-1 rounded-full font-mono text-[11px] uppercase tracking-wider text-lime">
                          {item.tag}
                        </span>
                        <span
                          aria-hidden="true"
                          className="ml-auto w-2 h-2 rounded-full bg-white/25 group-hover/glass:bg-lime group-hover/glass:shadow-[0_0_10px_var(--color-lime)] transition-all duration-300"
                        />
                      </div>
                      {item.metric && (
                        <span className="inline-block mb-4 font-mono text-[11px] text-lime bg-lime/10 border border-lime/25 rounded-full px-2.5 py-0.5">
                          {item.metric}
                        </span>
                      )}
                      <h3 className="text-xl font-semibold text-white mb-3 origin-left group-hover/glass:scale-[1.03] group-hover:text-lime transition-all duration-500">
                        {item.title}
                      </h3>
                      <p className="text-mist text-sm leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                    <span className="mt-6 inline-flex items-center gap-2 font-mono text-xs text-white/85 group-hover:text-lime transition-colors">
                      Read case study <FaArrowRight size={10} aria-hidden="true" />
                    </span>
                  </GlassCard>
                </Reveal>
              ))}
            </div>
          </section>

          {/* Bottom CTA */}
          <Reveal delay={0.08}>
            <GlassCard className="p-8 md:p-14">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-56 pointer-events-none glow-lime"
              />
              <div className="relative z-10 max-w-3xl mx-auto text-center mb-8">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-lime mb-4">
                  Ready to ship
                </p>
                <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-white mb-5">
                  Have an AI or backend problem worth solving?
                </h2>
                <p className="text-mist text-base sm:text-lg leading-relaxed mb-8">
                  Tell us what data you have, where the bottleneck is, and what production looks like.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button to="/contact" variant="primary">
                    Start a project
                  </Button>
                  <Button to="/services" variant="secondary">
                    Explore services
                  </Button>
                </div>
              </div>
              <HoldToDeploy className="relative z-10 max-w-3xl mx-auto text-left" />
            </GlassCard>
          </Reveal>
        </div>
      </main>
    </>
  );
};

export default HomePage;
