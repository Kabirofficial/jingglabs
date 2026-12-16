import React, { useRef } from "react";

const MAX_TILT_DEG = 3;

const GlassCard = ({
  as: Tag = "div",
  interactive = false,
  className = "",
  style,
  onMouseMove,
  onMouseLeave,
  children,
  ...props
}) => {
  const cardRef = useRef(null);

  const canAnimatePointer = () => {
    if (typeof window === "undefined") return false;
    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    return Boolean(finePointer && !reducedMotion);
  };

  const handleMouseMove = (event) => {
    onMouseMove?.(event);
    if (!interactive || !cardRef.current || !canAnimatePointer()) return;

    const rect = cardRef.current.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    cardRef.current.style.setProperty("--mx", `${px}px`);
    cardRef.current.style.setProperty("--my", `${py}px`);

    const nx = (px / (rect.width || 1)) * 2 - 1;
    const ny = (py / (rect.height || 1)) * 2 - 1;
    const rotateY = +(nx * MAX_TILT_DEG).toFixed(2);
    const rotateX = +(-ny * MAX_TILT_DEG).toFixed(2);

    cardRef.current.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  };

  const handleMouseLeave = (event) => {
    onMouseLeave?.(event);
    if (!interactive || !cardRef.current) return;
    cardRef.current.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
  };

  const Component = Tag;
  const baseClasses = [
    "relative overflow-hidden glass-panel rounded-2xl focus-within:border-lime/50",
    interactive ? "group/glass glass-panel-hover hud-corners" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Component
      ref={cardRef}
      data-cursor={interactive ? "inspect" : undefined}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transformStyle: interactive ? "preserve-3d" : undefined,
        ...style,
      }}
      className={baseClasses}
      {...props}
    >
      {interactive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/glass:opacity-100 z-10"
          style={{
            background:
              "radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(206, 251, 5, 0.08), transparent 70%)",
          }}
        />
      )}
      {children}
    </Component>
  );
};

export default GlassCard;
