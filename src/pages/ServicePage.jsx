import React from "react";
import { FaBrain, FaServer, FaMicrochip, FaCogs } from "react-icons/fa";
import {
  ArchitecturePipeline,
  Button,
  GlassCard,
  HoldToDeploy,
  PageHeader,
  Reveal,
  ScrambleText,
} from "../components";
import { SITE } from "../config/site";

const servicesData = [
  {
    icon: <FaBrain size={18} aria-hidden="true" />,
    tag: "Models & Retrieval",
    title: "Applied AI and ML",
    description:
      "Vision, language, and retrieval systems trained and evaluated on your data—built around measurable accuracy rather than generic prompts.",
    stack: ["Computer Vision", "RAG Pipelines", "LLM Evaluation", "PyTorch / YOLOv8"],
  },
  {
    icon: <FaServer size={18} aria-hidden="true" />,
    tag: "Core Infrastructure",
    title: "Backend and APIs",
    description:
      "Clean, documented services that put models to work in production. Built with FastAPI, Node.js, relational/vector databases, and Docker.",
    stack: ["FastAPI", "Docker", "PostgreSQL / FAISS", "REST & Auth"],
  },
  {
    icon: <FaMicrochip size={18} aria-hidden="true" />,
    tag: "Smaller Models. Same Sight.",
    title: "Edge and efficient AI",
    description:
      "Model compression through quantization, pruning, and distillation so vision and language models run reliably on CPU or affordable GPU hardware.",
    stack: ["Quantization", "Distillation", "ONNX / Edge", "Low-Latency Inference"],
  },
  {
    icon: <FaCogs size={18} aria-hidden="true" />,
    tag: "Workflow Systems",
    title: "Automation and AI integration",
    description:
      "Connecting models to existing tools, CRMs, email, and internal APIs with n8n and custom Python workers that handle failures cleanly.",
    stack: ["n8n Workflows", "API Integrations", "Background Workers", "Monitoring"],
  },
];

const ServiceCard = ({ icon, tag, title, description, stack, index }) => (
  <GlassCard interactive className="p-8 md:p-10 flex flex-col justify-between h-full">
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="w-11 h-11 rounded-xl bg-lime/10 border border-lime/25 flex items-center justify-center text-lime">
          {icon}
        </div>
        <span className="font-mono text-xs text-lime/90 tracking-widest">
          <ScrambleText text={`SERVICE // 0${index + 1}`} />
        </span>
      </div>

      <p className="font-mono text-xs uppercase tracking-[0.18em] text-lime mb-2">
        {tag}
      </p>
      <h2 className="text-2xl font-semibold text-white mb-4">{title}</h2>
      <p className="text-mist text-sm sm:text-base leading-relaxed mb-8">
        {description}
      </p>
    </div>

    <div className="pt-6 border-t border-line flex flex-wrap gap-2">
      {stack.map((item) => (
        <span
          key={item}
          className="glass-pill font-mono text-xs text-white/85 rounded-full px-3 py-1"
        >
          {item}
        </span>
      ))}
    </div>
  </GlassCard>
);

const ServicesPage = () => {
  return (
    <>
      <title>{`Services | ${SITE.name}`}</title>
      <meta
        name="description"
        content="Applied AI and ML, FastAPI and Docker backend engineering, edge model compression, and workflow automation by Jingg Labs."
      />
      <link rel="canonical" href={`${SITE.url}/services`} />
      <main className="bg-black text-white min-h-screen pt-16 md:pt-20 pb-24 selection:bg-lime selection:text-black overflow-x-clip font-sans">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <PageHeader
            eyebrow="SERVICES // CAPABILITIES"
            title="Applied AI & Backend Engineering"
            subtitle="From dataset curation and model compression to FastAPI services, Docker packaging, and workflow automation."
          />

          <ArchitecturePipeline />

          <section className="relative mb-20">
            <div
              aria-hidden="true"
              className="absolute top-12 left-1/2 -translate-x-1/2 w-[50rem] max-w-full h-96 glass-orb-lime"
            />
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              {servicesData.map((service, index) => (
                <Reveal key={service.title} delay={index * 0.08} className="h-full">
                  <ServiceCard {...service} index={index} />
                </Reveal>
              ))}
            </div>
          </section>

          <Reveal delay={0.12}>
            <GlassCard className="p-8 md:p-14 space-y-8">
              <div className="absolute inset-0 pointer-events-none bg-grid opacity-30" />
              <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                <div className="max-w-2xl">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime mb-3">
                    Engagement
                  </p>
                  <h2 className="text-2xl md:text-4xl font-semibold text-white mb-3">
                    Need an end-to-end build or a focused ML sprint?
                  </h2>
                  <p className="text-mist text-sm sm:text-base leading-relaxed">
                    We scope the data, build a testable prototype, evaluate on real inputs, and ship a documented service.
                  </p>
                </div>
                <Button to="/contact" variant="primary" className="shrink-0">
                  Start a project
                </Button>
              </div>
              <HoldToDeploy className="relative z-10" />
            </GlassCard>
          </Reveal>
        </div>
      </main>
    </>
  );
};

export default ServicesPage;
