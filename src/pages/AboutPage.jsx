import React from "react";
import { FaGithub, FaLinkedin, FaKaggle, FaMapMarkerAlt, FaExternalLinkAlt, FaBookOpen, FaGlobe } from "react-icons/fa";
import ownerPhoto from "../assets/profile.webp";
import { Button, GlassCard, PageHeader, Reveal, ScrambleText } from "../components";
import { SITE } from "../config/site";

const principles = [
  {
    number: "01 //",
    title: "Evaluation before promises",
    description:
      "Every model or retrieval pipeline is benchmarked on real domain inputs and edge cases before committing to an architecture.",
  },
  {
    number: "02 //",
    title: "Model + backend under one roof",
    description:
      "Training and inference are built alongside FastAPI, Docker, and clear API contracts so nothing stalls between notebook and production.",
  },
  {
    number: "03 //",
    title: "Small, fast, deployable",
    description:
      "Guided by 'Smaller models. Same sight.', we favor compact, quantized, or distilled models that run reliably on affordable hardware.",
  },
];

const AboutPage = () => {
  return (
    <>
      <title>{`About | ${SITE.name}`}</title>
      <meta
        name="description"
        content="Jingg Labs is an applied AI and backend engineering studio in Junagadh / Gujarat, India, founded by Thayani Kabir—with peer-reviewed edge AI research."
      />
      <link rel="canonical" href={`${SITE.url}/about`} />
      <main className="bg-black text-white min-h-screen pt-16 md:pt-20 pb-24 selection:bg-lime selection:text-black overflow-x-clip font-sans">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <PageHeader
            eyebrow="ABOUT // STUDIO"
            title={`About ${SITE.name}`}
            subtitle="An applied AI and backend engineering studio in Junagadh / Gujarat, India—turning research models into dependable software."
          />

          {/* Studio & Founder */}
          <section className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 mb-24 items-start">
            <div
              aria-hidden="true"
              className="absolute top-12 left-1/3 w-[34rem] max-w-full h-80 glass-orb-lime"
            />
            <Reveal className="relative z-10 lg:col-span-5">
              <GlassCard className="w-full aspect-[12/11]">
                <img
                  src={ownerPhoto}
                  alt={`Thayani Kabir, founder of ${SITE.name}`}
                  width={1200}
                  height={1089}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-x-0 bottom-0 bg-black/60 backdrop-blur-xl border-t border-white/15 px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{SITE.founder.name}</p>
                    <p className="font-mono text-xs text-mist flex items-center gap-1.5 mt-0.5">
                      <FaMapMarkerAlt size={11} className="text-lime" aria-hidden="true" />
                      {SITE.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <a
                      href={SITE.social.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-white hover:border-lime hover:text-lime transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                    >
                      <FaLinkedin size={14} aria-hidden="true" />
                    </a>
                    <a
                      href={SITE.social.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                      className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-white hover:border-lime hover:text-lime transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                    >
                      <FaGithub size={14} aria-hidden="true" />
                    </a>
                    <a
                      href={SITE.social.kaggle}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Kaggle"
                      className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-white hover:border-lime hover:text-lime transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                    >
                      <FaKaggle size={14} aria-hidden="true" />
                    </a>
                    <a
                      href={SITE.social.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Personal Website (kabirthayani.tech)"
                      className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-white hover:border-lime hover:text-lime transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                    >
                      <FaGlobe size={14} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </GlassCard>
            </Reveal>

            <Reveal delay={0.1} className="relative z-10 lg:col-span-7">
              <GlassCard className="p-8 md:p-10">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime mb-4">
                  {SITE.tagline}
                </p>
                <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-white mb-6 leading-tight">
                  Smaller models, practical engineering, and backends built to last.
                </h2>

                <div className="space-y-5 text-mist text-base sm:text-lg leading-relaxed max-w-2xl">
                  <p>
                    <strong className="text-white font-medium">{SITE.name}</strong> is an applied AI and
                    backend engineering studio founded by{" "}
                    <strong className="text-white font-medium">{SITE.founder.name}</strong> ({SITE.founder.education}) in{" "}
                    {SITE.location}. We bridge experimental research and production software.
                  </p>
                  <p>
                    Our work spans cross-architecture edge vision distillation, retrieval-augmented language
                    systems, and the production FastAPI, PostgreSQL/PostGIS, and Docker services that run them.
                    Guided by <span className="text-white">&ldquo;{SITE.secondaryTagline}&rdquo;</span>, we
                    optimize for measurable accuracy, low query latency, and compact models that do not
                    require oversized infrastructure.
                  </p>
                  <p>
                    Whether scoping a zero-to-one ML product or automating internal operations, every
                    engagement is built with clean APIs, verified benchmarks, and maintainable documentation.
                  </p>
                </div>

                <div className="mt-10 pt-8 border-t border-line">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/85 mb-4">
                    Engineering &amp; Research Profiles
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      href={SITE.social.kaggle}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="secondary"
                    >
                      <FaKaggle size={15} aria-hidden="true" /> Kaggle Profile
                    </Button>
                    <Button
                      href={SITE.social.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="secondary"
                    >
                      <FaGithub size={15} aria-hidden="true" /> GitHub Profile
                    </Button>
                    <Button
                      href={SITE.social.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="secondary"
                    >
                      <FaLinkedin size={15} aria-hidden="true" /> LinkedIn
                    </Button>
                    <Button
                      href={SITE.social.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="secondary"
                    >
                      <FaGlobe size={15} aria-hidden="true" /> kabirthayani.tech
                    </Button>
                  </div>
                </div>
              </GlassCard>
            </Reveal>
          </section>

          {/* Published Research */}
          <section className="relative mb-24 border-t border-line pt-16">
            <div
              aria-hidden="true"
              className="absolute top-16 left-1/2 -translate-x-1/2 w-[44rem] max-w-full h-72 glass-orb-lime"
            />
            <Reveal className="relative z-10 mb-10">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime mb-3">
                Peer-Reviewed &amp; Preprints
              </p>
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-white">
                Published Research
              </h2>
            </Reveal>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              {SITE.research.publications.map((pub, idx) => (
                <Reveal key={pub.id} delay={idx * 0.08} className="h-full">
                  <GlassCard interactive className="p-8 flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-5">
                        <span className="inline-flex items-center gap-2 font-mono text-[11px] text-lime bg-lime/10 border border-lime/25 rounded-full px-3 py-1">
                          <FaBookOpen size={11} aria-hidden="true" />
                          {pub.venue} · {pub.year}
                        </span>
                        <span className="font-mono text-xs text-mist">
                          {pub.details}
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold text-white leading-snug mb-3">
                        {pub.title}
                      </h3>
                      <p className="font-mono text-xs text-mist mb-6">
                        {pub.identifierLabel}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-line">
                      <a
                        href={pub.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 font-mono text-xs text-white/85 hover:text-lime transition-colors rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                      >
                        Read paper <FaExternalLinkAlt size={11} aria-hidden="true" />
                      </a>
                    </div>
                  </GlassCard>
                </Reveal>
              ))}
            </div>
          </section>

          {/* Engineering Principles */}
          <section className="relative mb-24 border-t border-line pt-16">
            <div
              aria-hidden="true"
              className="absolute top-20 left-1/2 -translate-x-1/2 w-[44rem] max-w-full h-72 glass-orb-lime"
            />
            <Reveal className="relative z-10 mb-10">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime mb-3">
                How We Work
              </p>
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-white">
                Engineering Principles
              </h2>
            </Reveal>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {principles.map((item, idx) => (
                <Reveal key={item.number} delay={idx * 0.08} className="h-full">
                  <GlassCard interactive className="p-8 h-full">
                    <span className="font-mono text-xs text-lime block mb-3">
                      <ScrambleText text={item.number} />
                    </span>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      {item.title}
                    </h3>
                    <p className="text-mist text-sm sm:text-base leading-relaxed">
                      {item.description}
                    </p>
                  </GlassCard>
                </Reveal>
              ))}
            </div>
          </section>

          {/* Bottom CTA */}
          <Reveal delay={0.1}>
            <GlassCard className="p-10 md:p-16 text-center">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-48 pointer-events-none glow-lime"
              />
              <div className="relative z-10 max-w-xl mx-auto">
                <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-white mb-4">
                  Work with {SITE.name}
                </h2>
                <p className="text-mist text-base sm:text-lg mb-8">
                  Have a dataset, a model idea, or a backend bottleneck? Let&apos;s scope it together.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button to="/contact" variant="primary">
                    Start a project
                  </Button>
                  <Button to="/projects" variant="secondary">
                    See our work
                  </Button>
                </div>
              </div>
            </GlassCard>
          </Reveal>
        </div>
      </main>
    </>
  );
};

export default AboutPage;
