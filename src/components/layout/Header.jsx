import React, { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { FaTerminal } from "react-icons/fa";
import Button from "../ui/Button";
import Logo from "../ui/Logo";
import { isSoundEnabled, subscribeSound, toggleSound, playTick } from "../../utils/sound";

const EqualizerBars = ({ active }) => (
  <span aria-hidden="true" className="inline-flex items-end gap-[2px] h-3">
    {[0, 120, 240].map((delay, idx) => (
      <span
        key={idx}
        style={active ? { animationDelay: `${delay}ms` } : undefined}
        className={`w-[2px] rounded-full transition-colors ${
          active
            ? "h-3 bg-lime eq-bar"
            : "h-1.5 bg-mist/60"
        }`}
      />
    ))}
  </span>
);

const Header = ({ onOpenTerminal }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const { pathname } = useLocation();

  useEffect(() => {
    return subscribeSound(setSoundOn);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const links = [
    { to: "/", label: "Home", end: true },
    { to: "/services", label: "Services" },
    { to: "/projects", label: "Projects" },
    { to: "/about", label: "About" },
    { to: "/contact", label: "Contact" },
  ];

  const handleToggleSound = () => {
    const next = toggleSound();
    setSoundOn(next);
  };

  const handleOpenCmd = () => {
    playTick();
    setIsOpen(false);
    onOpenTerminal?.();
  };

  return (
    <header className="sticky top-3 z-50 px-4">
      <nav
        aria-label="Primary navigation"
        className="max-w-6xl mx-auto rounded-2xl glass-panel px-4 sm:px-6 py-3 flex items-center justify-between gap-3"
      >
        <Link
          to="/"
          className="flex items-center rounded shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
        >
          <Logo variant="lockup" className="h-7 md:h-8 w-auto" />
        </Link>

        <div className="hidden md:flex items-center gap-1 lg:gap-2 text-xs tracking-widest font-mono uppercase">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={() => playTick()}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 px-2.5 lg:px-3.5 py-1.5 rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime ${
                  isActive
                    ? "glass-pill text-lime border-lime/30"
                    : "text-white/85 hover:text-lime border border-transparent"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-lime motion-safe:animate-pulse"
                    />
                  )}
                  <span>{link.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? "Mute UI sound effects" : "Enable UI sound effects"}
            className={`inline-flex items-center gap-2 glass-pill px-3 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime ${
              soundOn
                ? "text-lime border-lime/40"
                : "text-mist hover:text-white hover:border-white/25"
            }`}
          >
            <EqualizerBars active={soundOn} />
            <span>{soundOn ? "SOUND: ON" : "SOUND: OFF"}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenCmd}
            aria-label="Open command terminal (Ctrl+K)"
            className="inline-flex items-center gap-1.5 glass-pill px-3 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider text-white/85 hover:text-lime hover:border-lime/50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
          >
            <FaTerminal size={10} className="text-lime" aria-hidden="true" />
            <span>CMD [⌘K]</span>
          </button>

          <Button
            to="/contact"
            variant="primary"
            size="sm"
            className="hidden lg:inline-flex shrink-0"
          >
            Start a project
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-nav"
          className="md:hidden flex flex-col gap-1.5 p-2 rounded-lg border border-transparent hover:border-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
        >
          <span
            aria-hidden="true"
            className={`block w-5 h-[2px] bg-white transition-transform ${
              isOpen ? "rotate-45 translate-y-[8px]" : ""
            }`}
          />
          <span
            aria-hidden="true"
            className={`block w-5 h-[2px] bg-white transition-opacity ${
              isOpen ? "opacity-0" : ""
            }`}
          />
          <span
            aria-hidden="true"
            className={`block w-5 h-[2px] bg-white transition-transform ${
              isOpen ? "-rotate-45 -translate-y-[8px]" : ""
            }`}
          />
        </button>
      </nav>

      {/* Mobile Drawer */}
      <div
        id="mobile-nav"
        aria-hidden={!isOpen}
        className={`md:hidden max-w-6xl mx-auto overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen
            ? "max-h-[32rem] opacity-100 visible glass-panel rounded-2xl mt-2"
            : "max-h-0 opacity-0 invisible"
        }`}
      >
        <div className="p-4 flex flex-col gap-2">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              tabIndex={isOpen ? 0 : -1}
              onClick={() => {
                playTick();
                setIsOpen(false);
              }}
              className={({ isActive }) =>
                `inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs tracking-widest font-mono uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime ${
                  isActive
                    ? "glass-pill text-lime"
                    : "text-white/85 hover:text-lime hover:bg-white/5"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-lime motion-safe:animate-pulse"
                    />
                  )}
                  <span>{link.label}</span>
                </>
              )}
            </NavLink>
          ))}

          <div className="pt-2 mt-2 border-t border-line flex flex-wrap items-center gap-2">
            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={handleToggleSound}
              aria-pressed={soundOn}
              className={`inline-flex items-center gap-2 glass-pill px-3.5 py-2 rounded-full font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                soundOn ? "text-lime border-lime/40" : "text-mist"
              }`}
            >
              <EqualizerBars active={soundOn} />
              <span>{soundOn ? "SOUND: ON" : "SOUND: OFF"}</span>
            </button>

            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={handleOpenCmd}
              className="inline-flex items-center gap-1.5 glass-pill px-3.5 py-2 rounded-full font-mono text-[11px] uppercase tracking-wider text-white/90 hover:text-lime transition-colors cursor-pointer"
            >
              <FaTerminal size={10} className="text-lime" aria-hidden="true" />
              <span>CMD [⌘K]</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
