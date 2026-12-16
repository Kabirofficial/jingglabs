import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion as Motion, useMotionValue, useSpring, useReducedMotion } from "motion/react";

const VARIANTS = {
  primary:
    "bg-lime text-black font-medium rounded-full hover:brightness-110 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_0_24px_color-mix(in_srgb,var(--color-lime)_35%,transparent)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_0_30px_color-mix(in_srgb,var(--color-lime)_50%,transparent)] transition",
  secondary:
    "glass-pill text-white rounded-full hover:border-lime/60 hover:bg-white/10 transition",
};

const SIZES = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-sm",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 tracking-wide cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:opacity-50 disabled:cursor-not-allowed";

const MAX_MAGNET_PX = 6;

const Button = ({
  to,
  href,
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) => {
  const wrapRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const isPrimary = variant === "primary";

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 280, damping: 18, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 280, damping: 18, mass: 0.5 });

  const handleMouseMove = (event) => {
    if (!isPrimary || reducedMotion || !wrapRef.current || typeof window === "undefined") {
      return;
    }
    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    const rect = wrapRef.current.getBoundingClientRect();
    const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2 || 1);
    const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2 || 1);

    rawX.set(Math.max(-MAX_MAGNET_PX, Math.min(MAX_MAGNET_PX, relX * MAX_MAGNET_PX)));
    rawY.set(Math.max(-MAX_MAGNET_PX, Math.min(MAX_MAGNET_PX, relY * MAX_MAGNET_PX)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const classes = `${BASE_CLASSES} ${SIZES[size] || SIZES.md} ${
    VARIANTS[variant] || VARIANTS.primary
  } ${className}`.trim();

  let element;
  if (to) {
    element = (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  } else if (href) {
    element = (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  } else {
    element = (
      <button type={props.type || "button"} className={classes} {...props}>
        {children}
      </button>
    );
  }

  if (!isPrimary || reducedMotion) {
    return element;
  }

  return (
    <Motion.span
      ref={wrapRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x, y }}
      className="inline-flex"
    >
      {element}
    </Motion.span>
  );
};

export default Button;
