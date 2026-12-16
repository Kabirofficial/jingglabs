import React from "react";
import { motion as Motion, useReducedMotion } from "motion/react";

const Reveal = ({
  delay = 0,
  y = 22,
  className = "",
  children,
  ...props
}) => {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return (
      <div className={className} {...props}>
        {children}
      </div>
    );
  }

  return (
    <Motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...props}
    >
      {children}
    </Motion.div>
  );
};

export default Reveal;
