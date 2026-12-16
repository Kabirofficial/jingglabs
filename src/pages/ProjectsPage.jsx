import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  FaGithub,
  FaExternalLinkAlt,
  FaMicroscope,
  FaFileAlt,
  FaExpandAlt,
} from "react-icons/fa";
import { Button, CaseStudyModal, GlassCard, PageHeader, Reveal } from "../components";
import { SITE } from "../config/site";
import { playTick } from "../utils/sound";

import civiclensImg from "../assets/webimg/civiclens.webp";
import resumescreenerImg from "../assets/webimg/airesume.webp";
import jinggstackImg from "../assets/webimg/RAG.webp";

const projectsData = [
  {
    id: 1,
    slug: "nanoray-v2",
    featured: true,
    title: "NanoRay V2: Edge Vision Compression",
    category: "Edge & Efficient Vision",
    metrics: ["97% Smaller", "84.19% Acc", "2.5M Params"],
    problem:
      "86M-parameter Vision Transformers deliver strong accuracy but are too heavy and slow for edge CPU or low-power GPU deployment.",
    approach:
      "Applied cross-architecture knowledge distillation (T=4.0, α=0.25) in PyTorch to compress an 86M ViT teacher into a 2.5M MobileNetV3 student, validated with Grad-CAM saliency maps.",
    architecture:
      "Cross-architecture logit + representation distillation pipeline (ViT-B/16 teacher → MobileNetV3-Small student, T=4.0, α=0.25) exported to INT8/ONNX for CPU and edge GPUs.",
    verification:
      "Evaluated on the RSNA Pneumonia dataset with 84.19% accuracy and Grad-CAM spatial saliency checks confirming anatomical focus consistency; peer-reviewed and published in IJERT (2026).",
    benchmarks: [
      {
        label: "Model Parameters",
        beforeLabel: "86.0M",
        afterLabel: "2.5M",
        beforePct: 100,
        afterPct: 6,
        delta: "-97%",
      },
      {
        label: "Model Footprint",
        beforeLabel: "344 MB",
        afterLabel: "9.8 MB",
        beforePct: 100,
        afterPct: 6,
        delta: "-97%",
      },
      {
        label: "Inference Latency",
        beforeLabel: "142 ms",
        afterLabel: "11 ms",
        beforePct: 100,
        afterPct: 10,
        delta: "12.9x faster",
      },
    ],
    result:
      "97% fewer parameters (86M → 2.5M) while preserving 84.19% accuracy on RSNA Pneumonia; published in IJERT (2026).",
    technologies: ["PyTorch", "Vision Transformers", "MobileNetV3", "Knowledge Distillation"],
    placeholderLabel: "IJERT 2026 · Cross-Architecture Distillation",
    paperUrl: "https://doi.org/10.17577/IJERTV15IS010017",
    repoUrl: "https://github.com/Kabirofficial/NanoRay_V2",
  },
  {
    id: 2,
    slug: "civiclens",
    title: "CivicLens: AI Road Damage Reporting",
    category: "Computer Vision & API",
    metrics: ["97% Faster Queries", "0.66 ms Mean", "12,000+ Records"],
    problem:
      "Municipal civic portals receive unverified photos and duplicate reports for the same road damage, slowing triage and database queries.",
    approach:
      "Engineered an async FastAPI pipeline (202 Accepted polling) offloading YOLOv8 pothole detection to background workers with JWT RBAC (super_admin / dept_admin) and PostGIS ST_DWithin (GIST) + B-tree geospatial indexing.",
    architecture:
      "React client uploads geotagged photos to FastAPI ingress (JWT RBAC for super_admin / dept_admin), returning 202 Accepted while Redis-backed workers run YOLOv8 inference and PostGIS ST_DWithin GIST + B-tree deduplication.",
    verification:
      "Benchmarked EXPLAIN ANALYZE queries across 12,000+ PostGIS records (25.5 ms → 0.66 ms mean, 0.82 ms p95) and verified API auth, polling, and spatial triage with 10 Pytest integration tests.",
    benchmarks: [
      {
        label: "Geospatial Duplicate Query (12k+ rows)",
        beforeLabel: "25.5 ms",
        afterLabel: "0.66 ms",
        beforePct: 100,
        afterPct: 5,
        delta: "-97% (p95 0.82 ms)",
      },
    ],
    result:
      "Cut geospatial duplicate query latency by 97% (25.5 ms → 0.66 ms, p95 0.82 ms) across 12,000+ records, verified with 10 Pytest integration tests.",
    technologies: ["FastAPI", "PostgreSQL / PostGIS", "YOLOv8", "Redis", "Docker"],
    imageUrl: civiclensImg,
    imageWidth: 416,
    imageHeight: 799,
    imageFit: "contain",
    imageAlt: "CivicLens AI road damage reporting dashboard",
    repoUrl: "https://github.com/Kabirofficial/CivicLens",
  },
  {
    id: 3,
    slug: "research-assistant",
    title: "AI Research Paper Assistant",
    category: "Hybrid RAG & Streaming",
    metrics: ["Recall@5: 1.00", "0.46 ms Latency", "44.2 pages/s"],
    problem:
      "Reviewing multi-paper technical literature requires verifiable page-level citations and low-latency retrieval without leaking private PDFs to external APIs.",
    approach:
      "Built a local-first RAG platform combining FAISS dense vectors + BM25 lexical search via Reciprocal Rank Fusion (k=60), SSE token streaming, and offline Ollama inference.",
    architecture:
      "Streaming FastAPI PDF parser (44.2 pages/s) indexes page-level chunks into parallel FAISS dense + BM25 sparse indices fused via Reciprocal Rank Fusion (k=60), streaming grounded citations from offline Ollama over SSE.",
    verification:
      "Evaluated retrieval accuracy and latency across technical paper benchmarks: Recall@5 climbed from 0.95 → 1.00 with 0.46 ms mean hybrid retrieval latency.",
    benchmarks: [
      {
        label: "Retrieval Recall@5",
        beforeLabel: "0.95",
        afterLabel: "1.00",
        beforePct: 95,
        afterPct: 100,
        delta: "+0.05 (100%)",
      },
    ],
    result:
      "Improved Recall@5 from 0.95 → 1.00 at 0.46 ms mean retrieval latency and 44.2 pages/s PDF ingestion throughput.",
    technologies: ["Python", "FastAPI", "FAISS + BM25", "Ollama", "SSE"],
    placeholderLabel: "Local-First Hybrid RAG · RRF (k=60)",
    repoUrl: "https://github.com/Kabirofficial/AI-Research-Paper-Assistant",
  },
  {
    id: 4,
    slug: "jinggstack",
    featured: true,
    title: `JinggStack, by ${SITE.name}`,
    category: "RAG & Agent Systems",
    metrics: ["AST + Doc Index", "LangGraph Agent", "Grounded Q&A"],
    problem:
      "Engineers and hiring teams lose hours manually searching scattered repositories, architecture notes, and resumes for grounded answers.",
    approach:
      "Built an agent-based retrieval workflow with Python, LangGraph, and multi-source AST/document indexing to inspect codebases and project history in context.",
    architecture:
      "LangGraph multi-step agent routes queries across an AST-parsed code index and markdown/resume vector store, synthesizing responses constrained to verified file symbols.",
    verification:
      "Verified multi-repository retrieval coverage and symbol-level citation grounding across Jingg Labs codebases and architecture specs.",
    result:
      "Delivers grounded technical Q&A tied directly to indexed source files, AST symbols, and project artifacts.",
    technologies: ["Python", "LangGraph", "LLMs", "Vector DB"],
    imageUrl: jinggstackImg,
    imageWidth: 831,
    imageHeight: 844,
    imageFit: "contain",
    imageAlt: "JinggStack, by Jingg Labs RAG agent interface",
    repoUrl: "https://github.com/Kabirofficial/jinggstack-RAG",
  },
  {
    id: 5,
    slug: "rag-resume-screener",
    title: "AI Resume Screener & Automation Pipelines",
    category: "Semantic Retrieval & Automation",
    metrics: ["20 s → ~1 s API", "Gemini 2.5 Flash", "n8n + OCR"],
    problem:
      "Rigid keyword filters overlook strong candidates, unindexed database queries stall screening APIs, and manual inbox or HR triage slows follow-ups.",
    approach:
      "Built an explainable semantic screener with FastAPI, React, Gemini 2.5 Flash, and ChromaDB, optimized PostgreSQL queries, and paired it with automated n8n + OCR/Mistral workflows.",
    architecture:
      "React screening UI backed by FastAPI, ChromaDB embeddings, Gemini 2.5 Flash rubric scoring, indexed PostgreSQL storage, and resilient n8n + OCR/Mistral automation triggers.",
    verification:
      "Profiled production PostgreSQL screening queries and optimized join/index plans, reducing API response latency from 20.0 s → ~1.0 s under load.",
    benchmarks: [
      {
        label: "Production PostgreSQL API Response",
        beforeLabel: "20.0 s",
        afterLabel: "~1.0 s",
        beforePct: 100,
        afterPct: 7,
        delta: "-95% (20x faster)",
      },
    ],
    result:
      "Reduced production PostgreSQL query latency from 20 s → ~1 s while automating candidate ranking, OCR extraction, and multi-channel triage.",
    technologies: ["FastAPI", "React", "Gemini 2.5 Flash", "ChromaDB", "n8n"],
    imageUrl: resumescreenerImg,
    imageWidth: 1200,
    imageHeight: 578,
    imageFit: "cover",
    imageAlt: "AI Resume Screener ranking interface",
    repoUrl: "https://github.com/Kabirofficial/AI-Resume-Screening",
  },
  {
    id: "jinggstack-rag",
    slug: "jinggstack-rag",
    title: "jinggstack-RAG",
    category: "Document RAG & LLMs",
    metrics: ["Flask RAG API", "HuggingFace Embeddings", "Ollama + Gemini"],
    problem:
      "Querying uploaded documents requires flexible local and hosted LLM backends without rigid lock-in.",
    approach:
      "Built a Flask-based Retrieval-Augmented Generation system with document ingestion, HuggingFace embeddings, and support for Ollama or Google Generative AI.",
    architecture:
      "Flask API handles document ingestion and chunking, generates dense representations via HuggingFace embeddings, and routes retrieval-augmented prompts to either local Ollama or Google Generative AI backends.",
    verification:
      "Validated end-to-end document upload, embedding retrieval, and interchangeable local/cloud LLM response generation.",
    result:
      "Enables context-aware document Q&A across local and cloud LLM inference backends.",
    technologies: ["Flask", "RAG", "HuggingFace", "Ollama / GenAI"],
    placeholderLabel: "Flask RAG · HuggingFace + Ollama / GenAI",
    repoUrl: "https://github.com/Kabirofficial/jinggstack-RAG",
  },
  {
    id: "genomic-mamba-hyena",
    slug: "genomic-mamba-hyena",
    featured: true,
    title: "genomic-mamba-hyena",
    category: "Sequence & Bio-ML",
    metrics: ["Mamba + Hyena", "Long-Context DNA", "Self-Supervised"],
    problem:
      "Standard quadratic attention becomes memory-prohibitive across long genomic sequences.",
    approach:
      "Built a self-supervised Hybrid Mamba-Hyena foundation model in PyTorch for long-context DNA representation learning and genomic sequence modeling.",
    architecture:
      "Combines selective state-space Mamba blocks with Hyena long-convolution operators in PyTorch for sub-quadratic sequence modeling over extended DNA windows.",
    verification:
      "Trained and evaluated self-supervised genomic representation objectives in PyTorch across long-context DNA sequences.",
    result:
      "Captures long-range sequence representations with lower memory scaling than dense attention baselines.",
    technologies: ["PyTorch", "Mamba / SSM", "Hyena", "Genomics"],
    placeholderLabel: "Hybrid Mamba-Hyena · Long-Context DNA",
    repoUrl: "https://github.com/Kabirofficial/genomic-mamba-hyena",
  },
  {
    id: "nanoray-v1",
    slug: "nanoray-v1",
    title: "NanoRay (v1 Edge Compression)",
    category: "Edge & Medical Vision",
    metrics: ["3.6MB Model", "84.15% Accuracy", "ResNet50 → MobileNetV3"],
    problem:
      "Heavy CNN backbones are slow and bulky for lightweight pneumonia screening on RSNA Chest X-rays.",
    approach:
      "Distilled a ResNet50 teacher into a compact 3.6MB MobileNetV3 student model for efficient edge pneumonia detection.",
    architecture:
      "Teacher-student knowledge distillation pipeline in PyTorch transferring diagnostic representations from ResNet50 into a compact 3.6MB MobileNetV3 edge classifier.",
    verification:
      "Evaluated on RSNA Chest X-ray pneumonia screening, achieving 84.15% accuracy and surpassing the ResNet50 teacher in a 3.6MB footprint.",
    result:
      "Reached 84.15% accuracy on RSNA Chest X-rays (surpassing the teacher model) in a 3.6MB footprint, paving the way for NanoRay_V2.",
    technologies: ["PyTorch", "Knowledge Distillation", "MobileNetV3", "RSNA X-Ray"],
    placeholderLabel: "3.6MB MobileNetV3 · 84.15% RSNA Acc",
    repoUrl: "https://github.com/Kabirofficial/NanoRay",
  },
  {
    id: "asymmetric-distillation-robustness",
    slug: "asymmetric-distillation-robustness",
    title: "asymmetric-distillation-robustness",
    category: "Distillation & Robustness",
    metrics: ["Asymmetric Distillation", "Robustness Study", "PyTorch"],
    problem:
      "Cross-architecture knowledge distillation can lose stability or robustness when student capacity is tight.",
    approach:
      "Investigated distillation behavior and robustness across asymmetric teacher-student pairings in PyTorch notebooks.",
    architecture:
      "Experimental PyTorch distillation evaluation harness comparing asymmetric teacher-student capacity pairings and representation transfer stability.",
    verification:
      "Notebook-driven robustness and stability experiments directly supporting research alongside arXiv:2603.06698.",
    result:
      "Supports research on stable compact models alongside arXiv:2603.06698.",
    technologies: ["PyTorch", "Knowledge Distillation", "Model Robustness", "Research"],
    placeholderLabel: "Asymmetric Distillation · arXiv:2603.06698",
    paperLabel: "arXiv:2603.06698",
    paperUrl: "https://arxiv.org/abs/2603.06698",
    repoUrl: "https://github.com/Kabirofficial/asymmetric-distillation-robustness",
  },
];

const ProjectCard = ({ project, onInspect }) => {
  const isFeatured = Boolean(project.featured);

  return (
    <GlassCard
      as="article"
      id={project.slug}
      interactive
      data-cursor="inspect"
      className={`scroll-mt-28 h-full ${
        isFeatured ? "grid grid-cols-1 lg:grid-cols-12" : "flex flex-col"
      }`}
    >
      <button
        type="button"
        data-cursor="inspect"
        onClick={() => onInspect(project)}
        aria-label={`Inspect architecture and benchmarks for ${project.title}`}
        className={`relative overflow-hidden bg-black/60 p-3 flex items-center justify-center cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-lime ${
          isFeatured
            ? "aspect-video lg:aspect-auto lg:h-full lg:min-h-[340px] lg:col-span-5 border-b lg:border-b-0 lg:border-r border-white/10"
            : "aspect-video w-full border-b border-white/10"
        }`}
      >
        {project.imageUrl ? (
          <img
            src={project.imageUrl}
            alt={project.imageAlt}
            width={project.imageWidth}
            height={project.imageHeight}
            loading="lazy"
            className={
              project.imageFit === "cover"
                ? "w-full h-full object-cover object-top rounded-lg transition-transform duration-500 group-hover/glass:scale-[1.03]"
                : "max-h-full w-auto object-contain rounded-lg transition-transform duration-500 group-hover/glass:scale-[1.03]"
            }
          />
        ) : (
          <div className="w-full h-full relative rounded-lg border border-white/10 flex flex-col items-center justify-center bg-black/60 px-6 text-center overflow-hidden">
            <div className="absolute inset-0 bg-grid opacity-40 pointer-events-none" />
            <div className="relative z-10 w-12 h-12 rounded-xl bg-lime/10 border border-lime/25 flex items-center justify-center text-lime mb-3 transition-transform duration-500 group-hover/glass:scale-[1.03]">
              <FaMicroscope size={20} aria-hidden="true" />
            </div>
            <span className="relative z-10 font-mono text-xs uppercase tracking-widest text-mist">
              {project.placeholderLabel || "Research & Vision Pipeline"}
            </span>
          </div>
        )}
      </button>

      <div
        className={`p-7 md:p-8 flex flex-col flex-1 ${
          isFeatured ? "lg:col-span-7" : ""
        }`}
      >
        <div className="mb-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <span className="inline-block glass-pill px-3 py-1 rounded-full font-mono text-[11px] uppercase tracking-wider text-lime">
              {project.category}
            </span>
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full bg-white/25 group-hover/glass:bg-lime group-hover/glass:shadow-[0_0_10px_var(--color-lime)] transition-all duration-300"
            />
          </div>
          {project.metrics?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {project.metrics.map((metric) => (
                <span
                  key={metric}
                  className="font-mono text-[11px] text-lime bg-lime/10 border border-lime/25 rounded-full px-2.5 py-0.5"
                >
                  {metric}
                </span>
              ))}
            </div>
          )}
          <h2 className="text-2xl font-semibold text-white">
            {project.title}
          </h2>
        </div>

        <dl className="space-y-3.5 text-sm leading-relaxed mb-6 flex-1">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-white/85">
              Problem
            </dt>
            <dd className="text-mist mt-0.5">{project.problem}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-white/85">
              Approach
            </dt>
            <dd className="text-mist mt-0.5">{project.approach}</dd>
          </div>
          <div className="bg-lime/[0.06] border border-lime/25 rounded-xl px-4 py-3">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-lime">
              Outcome &amp; Impact
            </dt>
            <dd className="text-white/95 mt-1">{project.result}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-2 mb-6">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="glass-pill font-mono text-[11px] text-white/85 rounded-full px-3 py-0.5"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-line mt-auto">
          <button
            type="button"
            data-cursor="inspect"
            onClick={() => onInspect(project)}
            className="inline-flex items-center gap-2 font-mono text-xs text-lime hover:underline cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
          >
            <FaExpandAlt size={11} aria-hidden="true" />
            <span>Inspect Architecture &amp; Benchmarks</span>
          </button>

          {(project.repoUrl || project.liveUrl || project.paperUrl) && (
            <div className="flex flex-wrap items-center gap-4">
              {project.paperUrl && (
                <a
                  href={project.paperUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-mono text-xs text-white/85 hover:text-lime transition-colors rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  <FaFileAlt size={13} aria-hidden="true" /> {project.paperLabel || "IJERT Paper (DOI)"}
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-mono text-xs text-white/85 hover:text-lime transition-colors rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  <FaGithub size={15} aria-hidden="true" /> Code
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-mono text-xs text-white/85 hover:text-lime transition-colors rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  <FaExternalLinkAlt size={13} aria-hidden="true" /> Live Demo
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
};

const ProjectsPage = () => {
  const { hash } = useLocation();
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, [hash]);

  const handleInspect = (project) => {
    playTick();
    setSelectedProject(project);
  };

  return (
    <>
      <title>{`Projects | ${SITE.name}`}</title>
      <meta
        name="description"
        content="Case studies from Jingg Labs: NanoRay V2 edge vision distillation (97% smaller), CivicLens PostGIS + YOLOv8, local-first hybrid RAG, JinggStack, and AI automation."
      />
      <link rel="canonical" href={`${SITE.url}/projects`} />
      <main className="bg-black text-white min-h-screen pt-16 md:pt-20 pb-24 selection:bg-lime selection:text-black overflow-x-clip font-sans">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <PageHeader
            eyebrow="PROJECTS // CASE STUDIES"
            title="Selected Work"
            subtitle="Applied AI systems, computer vision pipelines, semantic retrieval, and workflow automation built to run in production."
          />

          <section className="relative mb-20">
            <div
              aria-hidden="true"
              className="absolute top-16 left-1/4 w-96 h-96 glass-orb-lime"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-24 right-1/4 w-96 h-96 glass-orb-lime"
            />
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
              {projectsData.map((project, idx) => (
                <Reveal
                  key={project.id}
                  delay={idx * 0.08}
                  className={project.featured ? "lg:col-span-2" : "h-full"}
                >
                  <ProjectCard project={project} onInspect={handleInspect} />
                </Reveal>
              ))}
            </div>
          </section>

          <CaseStudyModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />

          <Reveal delay={0.12}>
            <GlassCard className="p-10 md:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-40 pointer-events-none glow-lime"
              />
              <div className="relative z-10 max-w-xl">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime mb-3">
                  Next Build
                </p>
                <h2 className="text-2xl md:text-3xl font-semibold text-white mb-2">
                  Have an AI system to ship?
                </h2>
                <p className="text-mist text-sm sm:text-base">
                  Let&apos;s scope your model, evaluation criteria, and backend API—or inspect more repositories on GitHub.
                </p>
              </div>
              <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
                <Button to="/contact" variant="primary">
                  Start a project
                </Button>
                <Button
                  href={SITE.social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                >
                  <FaGithub size={16} aria-hidden="true" /> GitHub Profile
                </Button>
              </div>
            </GlassCard>
          </Reveal>
        </div>
      </main>
    </>
  );
};

export default ProjectsPage;
