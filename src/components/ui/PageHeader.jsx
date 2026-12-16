import React from "react";

const PageHeader = ({ eyebrow, title, subtitle, className = "" }) => {
  return (
    <header className={`relative border-b border-line pb-10 mb-16 ${className}`.trim()}>
      <div
        aria-hidden="true"
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[34rem] max-w-full h-56 glass-orb-lime"
      />
      <div className="relative z-10">
        {eyebrow && (
          <div className="inline-flex items-center gap-2.5 glass-pill px-3.5 py-1.5 rounded-full text-lime font-mono text-xs tracking-widest uppercase mb-5">
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-lime" />
            <span>{eyebrow}</span>
          </div>
        )}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-white leading-[1.08] max-w-4xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-5 text-base sm:text-lg text-mist max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </header>
  );
};

export default PageHeader;
