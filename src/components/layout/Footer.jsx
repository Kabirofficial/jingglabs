import React, { useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../ui/Logo";
import EdgeRunnerGame from "../ui/EdgeRunnerGame";
import { SITE } from "../../config/site";
import { playTick } from "../../utils/sound";

function Footer() {
  const currentYear = new Date().getFullYear();
  const [showGame, setShowGame] = useState(false);

  return (
    <footer className="relative pt-24 pb-12 overflow-hidden border-t border-white/12 bg-black/60 backdrop-blur-xl">
      {/* Bottom Lime Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-56 pointer-events-none glow-lime"
      />

      {/* Massive Background Watermark */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full overflow-hidden pointer-events-none select-none flex justify-center"
      >
        <span className="text-[15vw] font-black uppercase tracking-tighter text-white/[0.04] whitespace-nowrap leading-none">
          {SITE.name}
        </span>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-20">
          <div className="md:col-span-2">
            <Link
              to="/"
              className="inline-flex items-center mb-6 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
            >
              <Logo variant="lockup" className="h-8 md:h-9 w-auto" />
            </Link>
            <p className="text-mist text-sm sm:text-base max-w-sm leading-relaxed">
              {SITE.tagline} {SITE.description}
            </p>
          </div>

          <div>
            <h4 className="font-mono text-white uppercase tracking-widest text-xs mb-6">
              Navigation
            </h4>
            <ul className="space-y-3.5 text-white/80">
              <li>
                <Link
                  to="/"
                  className="hover:text-lime transition-colors text-sm tracking-wide rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/services"
                  className="hover:text-lime transition-colors text-sm tracking-wide rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  Services
                </Link>
              </li>
              <li>
                <Link
                  to="/projects"
                  className="hover:text-lime transition-colors text-sm tracking-wide rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  Projects
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="hover:text-lime transition-colors text-sm tracking-wide rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-lime transition-colors text-sm tracking-wide rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-white uppercase tracking-widest text-xs mb-6">
              Connect
            </h4>
            <ul className="space-y-3.5 text-white/80">
              <li>
                <a
                  href={`mailto:${SITE.email}`}
                  className="hover:text-lime transition-colors text-sm tracking-wide rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  {SITE.email}
                </a>
              </li>
              <li>
                <a
                  href={SITE.social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-lime transition-colors text-sm tracking-wide rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href={SITE.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-lime transition-colors text-sm tracking-wide rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href={SITE.social.kaggle}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-lime transition-colors text-sm tracking-wide rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  Kaggle
                </a>
              </li>
              <li>
                <a
                  href={SITE.social.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-lime transition-colors text-sm tracking-wide rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  kabirthayani.tech
                </a>
              </li>
            </ul>
          </div>
        </div>

        {showGame && <EdgeRunnerGame onClose={() => setShowGame(false)} />}

        <div className="pt-8 border-t border-line flex flex-col md:flex-row justify-between items-center gap-4 text-mist text-xs font-mono tracking-wider uppercase">
          <p>&copy; {currentYear} {SITE.name}. All rights reserved.</p>
          <button
            type="button"
            onClick={() => {
              playTick();
              setShowGame((prev) => !prev);
            }}
            aria-expanded={showGame}
            className="glass-pill px-3 py-1 rounded-full text-[11px] font-mono tracking-wider text-lime hover:border-lime/60 hover:bg-lime/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
          >
            {showGame ? "HIDE EDGE BENCHMARK [GAME]" : "RUN EDGE BENCHMARK [GAME]"}
          </button>
          <p>{SITE.secondaryTagline}</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
