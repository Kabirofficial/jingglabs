import React from "react";
import { SITE } from "../../config/site";

const LOGO_ASSETS = {
  lockup: { src: "/brand/logo-lockup.png", width: 963, height: 137 },
  mark: { src: "/brand/logo-mark.png", width: 287, height: 137 },
};

const Logo = ({ variant = "lockup", className = "", decorative = false }) => {
  const asset = LOGO_ASSETS[variant] || LOGO_ASSETS.lockup;

  return (
    <img
      src={asset.src}
      width={asset.width}
      height={asset.height}
      loading="eager"
      alt={decorative ? "" : SITE.name}
      aria-hidden={decorative ? "true" : undefined}
      className={`object-contain ${className}`.trim()}
    />
  );
};

export default Logo;
