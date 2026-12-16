import React, { useEffect, useRef, useState } from "react";
import { FaTimes, FaRedo } from "react-icons/fa";
import { playDeploySuccess, playTick, playToggle } from "../../utils/sound";

const HIGHSCORE_KEY = "jingg_edge_highscore";
const OBSTACLE_LABELS = ["OOM", "200ms", "FP32"];

function readHighScore() {
  if (typeof window === "undefined") return 0;
  try {
    const val = Number.parseInt(window.localStorage.getItem(HIGHSCORE_KEY) || "0", 10);
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

function saveHighScore(score) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(HIGHSCORE_KEY, String(score));
  } catch {
    // Ignore storage errors
  }
}

const EdgeRunnerGame = ({ onClose }) => {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(readHighScore);
  const [gameOver, setGameOver] = useState(false);

  const actionRef = useRef({ jump: null, restart: null });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        playTick();
        onClose?.();
        return;
      }
      if (event.key === " " || event.key === "ArrowUp") {
        event.preventDefault();
        actionRef.current.jump?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reducedMotion = Boolean(
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTime = performance.now();

    const groundOffset = 28;
    const player = {
      x: 64,
      y: 0,
      vy: 0,
      radius: 12,
      grounded: true,
    };

    let obstacles = [];
    let shards = [];
    let spawnTimer = 0.7;
    let shardTimer = 1.2;
    let currentScore = 0;
    let bestScore = readHighScore();
    let speed = reducedMotion ? 190 : 240;
    let isOver = false;
    let beatRecordInRun = false;
    let pulsePhase = 0;
    let gridOffset = 0;

    const resetRun = () => {
      obstacles = [];
      shards = [];
      spawnTimer = 0.65;
      shardTimer = 1.1;
      currentScore = 0;
      speed = reducedMotion ? 190 : 240;
      isOver = false;
      beatRecordInRun = false;
      player.y = Math.max(20, height - groundOffset - player.radius);
      player.vy = 0;
      player.grounded = true;
      setScore(0);
      setGameOver(false);
    };

    const triggerJump = () => {
      if (isOver) {
        playTick();
        resetRun();
        return;
      }
      if (player.grounded) {
        player.vy = -410;
        player.grounded = false;
        playTick();
      }
    };

    actionRef.current.jump = triggerJump;
    actionRef.current.restart = () => {
      playTick();
      resetRun();
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = 176; // h-44
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (player.grounded) {
        player.y = height - groundOffset - player.radius;
      }
    };

    const drawPlayerPulse = (px, py) => {
      ctx.save();
      ctx.translate(px, py);

      // Soft neon glow
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
      glow.addColorStop(0, "rgba(206, 251, 5, 0.45)");
      glow.addColorStop(1, "rgba(206, 251, 5, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();

      // Mini infinity loop
      ctx.strokeStyle = "#CEFB05";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const t = (i / 32) * Math.PI * 2;
        const ix = Math.sin(t) * 13;
        const iy = Math.sin(t) * Math.cos(t) * 10;
        if (i === 0) ctx.moveTo(ix, iy);
        else ctx.lineTo(ix, iy);
      }
      ctx.stroke();

      // Core node
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(Math.sin(pulsePhase * Math.PI * 2) * 8, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const groundY = height - groundOffset;

      if (!isOver) {
        pulsePhase = (pulsePhase + dt * 1.4) % 1;
        gridOffset = (gridOffset + speed * dt) % 40;
        speed = Math.min(410, speed + dt * 7);

        // Physics
        player.vy += 1280 * dt;
        player.y += player.vy * dt;
        if (player.y >= groundY - player.radius) {
          player.y = groundY - player.radius;
          player.vy = 0;
          player.grounded = true;
        }

        // Score survival progression
        currentScore += dt * 12;
        const displayScore = Math.floor(currentScore);
        setScore(displayScore);
        if (displayScore > bestScore) {
          bestScore = displayScore;
          setHighScore(bestScore);
          saveHighScore(bestScore);
          if (!beatRecordInRun && bestScore > 20) {
            beatRecordInRun = true;
            playDeploySuccess();
          }
        }

        // Spawn bottlenecks
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          const label =
            OBSTACLE_LABELS[Math.floor(Math.random() * OBSTACLE_LABELS.length)];
          const w = label.length * 8 + 18;
          const h = 24;
          obstacles.push({
            x: width + 24,
            y: groundY - h,
            w,
            h,
            label,
            isAmber: label === "200ms",
          });
          spawnTimer = 1.05 + Math.random() * 0.85;
        }

        // Spawn INT8 shards
        shardTimer -= dt;
        if (shardTimer <= 0) {
          const elevated = Math.random() > 0.45;
          shards.push({
            x: width + 20,
            y: elevated ? groundY - 62 : groundY - 22,
            r: 10,
          });
          shardTimer = 1.4 + Math.random() * 1.1;
        }

        // Update obstacles & check collisions
        for (let i = obstacles.length - 1; i >= 0; i--) {
          const ob = obstacles[i];
          ob.x -= speed * dt;
          if (ob.x + ob.w < -20) {
            obstacles.splice(i, 1);
            continue;
          }

          const hitX =
            player.x + player.radius - 4 > ob.x &&
            player.x - player.radius + 4 < ob.x + ob.w;
          const hitY =
            player.y + player.radius - 3 > ob.y &&
            player.y - player.radius + 3 < ob.y + ob.h;

          if (hitX && hitY) {
            isOver = true;
            setGameOver(true);
            playToggle();
          }
        }

        // Update INT8 shards
        for (let i = shards.length - 1; i >= 0; i--) {
          const sh = shards[i];
          sh.x -= speed * dt;
          if (sh.x + sh.r < -20) {
            shards.splice(i, 1);
            continue;
          }

          const dist = Math.hypot(player.x - sh.x, player.y - sh.y);
          if (dist < player.radius + sh.r + 3) {
            currentScore += 15;
            const nextScore = Math.floor(currentScore);
            setScore(nextScore);
            if (nextScore > bestScore) {
              bestScore = nextScore;
              setHighScore(bestScore);
              saveHighScore(bestScore);
            }
            playTick();
            shards.splice(i, 1);
          }
        }
      }

      // Draw background & track
      ctx.clearRect(0, 0, width, height);

      ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
      ctx.lineWidth = 1;
      for (let gx = -gridOffset; gx <= width; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, groundY);
        ctx.stroke();
      }

      // Ground baseline
      ctx.strokeStyle = "rgba(206, 251, 5, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(width, groundY);
      ctx.stroke();

      // Draw INT8 shards
      for (const sh of shards) {
        ctx.fillStyle = "rgba(206, 251, 5, 0.16)";
        ctx.strokeStyle = "#CEFB05";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(sh.x - 16, sh.y - 10, 32, 20, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#CEFB05";
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("INT8", sh.x, sh.y + 0.5);
      }

      // Draw obstacles
      for (const ob of obstacles) {
        const stroke = ob.isAmber ? "#FFB020" : "#FF5A5F";
        const fill = ob.isAmber
          ? "rgba(255, 176, 32, 0.18)"
          : "rgba(255, 90, 95, 0.18)";
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ob.label, ob.x + ob.w / 2, ob.y + ob.h / 2 + 0.5);
      }

      // Draw player
      drawPlayerPulse(player.x, player.y);

      // Game over banner
      if (isOver) {
        ctx.fillStyle = "rgba(5, 5, 5, 0.72)";
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = "#FF5A5F";
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText("BOTTLENECK HIT // OOM", width / 2, height / 2 - 10);
        ctx.fillStyle = "#CEFB05";
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillText("PRESS SPACE OR TAP TO RETRY", width / 2, height / 2 + 12);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    resetRun();
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(tick);

    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="max-w-2xl mx-auto mb-10 glass-panel hud-corners rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest">
          <span className="text-lime font-semibold">EDGE BENCHMARK // RUNNER</span>
          <span className="text-mist hidden sm:inline">SPACE / ↑ / TAP TO JUMP</span>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="text-white tabular-nums">
            SCORE <span className="text-lime">{String(score).padStart(4, "0")}</span>
          </span>
          <span className="text-mist tabular-nums">
            HI <span className="text-white">{String(highScore).padStart(4, "0")}</span>
          </span>
          {gameOver && (
            <button
              type="button"
              onClick={() => actionRef.current.restart?.()}
              className="inline-flex items-center gap-1 glass-pill px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider text-lime hover:border-lime/50 cursor-pointer"
            >
              <FaRedo size={9} aria-hidden="true" /> Retry
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playTick();
              onClose?.();
            }}
            aria-label="Close edge benchmark game"
            className="inline-flex items-center gap-1.5 glass-pill px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider text-mist hover:text-lime hover:border-lime/50 transition-colors cursor-pointer"
          >
            <span>Close [ESC]</span>
            <FaTimes size={9} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="relative rounded-xl bg-black/70 border border-white/12 overflow-hidden">
        <canvas
          ref={canvasRef}
          onClick={() => actionRef.current.jump?.()}
          aria-label="Edge benchmark mini-game canvas. Press Space, Up Arrow, or tap to jump."
          className="block w-full h-44 cursor-pointer touch-manipulation"
        />
      </div>
    </div>
  );
};

export default EdgeRunnerGame;
