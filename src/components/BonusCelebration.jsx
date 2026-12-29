import { useEffect, useRef, useState } from "react";
import { PiSparkleFill } from "react-icons/pi";
import { useAuth } from "../context/useAuth";

// How long the centre card stays up, and how long before the whole overlay is removed.
const CARD_MS = 5000;
const OVERLAY_MS = 6000;

const COLORS = ["#E4883E", "#F5C26B", "#38BDF8", "#FFFFFF", "#F472B6", "#A78BFA"];

const CSS = `
@keyframes ba-card {
  0%   { opacity: 0; transform: scale(.55) translateY(12px); }
  8%   { opacity: 1; transform: scale(1.06) translateY(0); }
  13%  { transform: scale(1); }
  90%  { opacity: 1; transform: scale(1); }
  100% { opacity: 0; transform: scale(.98) translateY(-10px); }
}
@keyframes ba-fade {
  0%   { opacity: 0; }
  8%   { opacity: 1; }
  90%  { opacity: 1; }
  100% { opacity: 0; }
}
.ba-card { animation: ba-card ${CARD_MS}ms cubic-bezier(.2,.8,.2,1) forwards; }
@media (prefers-reduced-motion: reduce) {
  .ba-card { animation-name: ba-fade; }
}
`;

const rand = (min, max) => min + Math.random() * (max - min);

// Confetti that falls from above the screen, fluttering as it goes.
function makeParticles(count, width, height) {
  return Array.from({ length: count }, () => {
    const life = rand(3.6, 4.6);
    return {
      x: rand(0, width),
      y: rand(-60, -10),
      delay: rand(0, 1),
      life,
      // Fall far enough to cross the screen during its life.
      vy: ((height + 60) / life) * rand(0.95, 1.3),
      swayAmp: rand(10, 34),
      swayFreq: rand(1.5, 3.5),
      phase: rand(0, Math.PI * 2),
      spin: rand(0, Math.PI * 2),
      spinSpeed: rand(-6, 6),
      flip: rand(4, 9),
      w: rand(6, 11),
      h: rand(10, 16),
      round: Math.random() < 0.22,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      age: 0,
    };
  });
}

export default function BonusCelebration() {
  const { auth } = useAuth();
  const user = auth?.user;
  const userId = user?._id ?? user?.id ?? user?.email ?? null;
  const bonus = typeof user?.bonusCoinBalance === "number" ? user.bonusCoinBalance : null;

  // Last balance we saw for this user. The first value we see is only a baseline.
  const last = useRef({ userId: null, bonus: null });
  const [celebration, setCelebration] = useState(null); // { amount, key }

  useEffect(() => {
    const prev = last.current;

    if (!userId || bonus === null) {
      last.current = { userId: null, bonus: null };
      return;
    }
    if (prev.userId !== userId || prev.bonus === null) {
      last.current = { userId, bonus };
      return;
    }

    last.current = { userId, bonus };
    const gained = bonus - prev.bonus;
    if (gained > 0) {
      // If one is already showing, add to it instead of stacking a second.
      setCelebration((c) => ({ amount: (c ? c.amount : 0) + gained, key: (c ? c.key : 0) + 1 }));
    }
  }, [userId, bonus]);

  const celebrationKey = celebration?.key ?? 0;

  // Remove the overlay a little after the last celebration.
  useEffect(() => {
    if (!celebrationKey) return undefined;
    const t = setTimeout(() => setCelebration(null), OVERLAY_MS);
    return () => clearTimeout(t);
  }, [celebrationKey]);

  // Confetti engine
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const raf = useRef(0);

  useEffect(() => {
    if (!celebrationKey) return undefined;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    if (reduce || !canvas) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const count = Math.max(70, Math.min(170, Math.round(width / 8)));
    particles.current.push(...makeParticles(count, width, height));

    if (!raf.current) {
      let lastTime = performance.now();
      const frame = (now) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        particles.current = particles.current.filter((p) => {
          p.age += dt;
          const t = p.age - p.delay;
          if (t >= p.life) return false;
          if (t < 0) return true;

          const x = p.x + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
          const y = p.y + p.vy * t;
          const fade = t > p.life - 0.5 ? Math.max(0, (p.life - t) / 0.5) : 1;

          ctx.save();
          ctx.globalAlpha = fade;
          ctx.translate(x, y);
          ctx.rotate(p.spin + p.spinSpeed * t);
          ctx.scale(1, Math.cos(t * p.flip + p.phase));
          ctx.fillStyle = p.color;
          if (p.round) {
            ctx.beginPath();
            ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          }
          ctx.restore();
          return true;
        });

        if (particles.current.length) {
          raf.current = requestAnimationFrame(frame);
        } else {
          raf.current = 0;
          ctx.clearRect(0, 0, width, height);
        }
      };
      raf.current = requestAnimationFrame(frame);
    }
    return undefined;
  }, [celebrationKey]);

  // Stop everything if the component goes away.
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      particles.current = [];
    },
    []
  );

  // When the overlay is removed, drop any particles that are left.
  useEffect(() => {
    if (celebration) return;
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    particles.current = [];
  }, [celebration]);

  if (!celebration) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[200]" role="status" aria-live="polite">
      <style>{CSS}</style>
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 flex items-center justify-center px-4">
        <div
          key={celebration.key}
          className="ba-card flex flex-col items-center rounded-3xl border border-white/10 bg-black/75 px-10 py-7 shadow-[0_0_80px_rgba(228,136,62,0.35)] backdrop-blur-md sm:px-14 sm:py-9"
        >
          <span className="font-erica text-6xl leading-none text-gold sm:text-7xl">
            +{celebration.amount.toLocaleString()}
          </span>
          <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
            <PiSparkleFill aria-hidden="true" className="text-base" />
            Bonus coins
          </span>
          <span className="sr-only">You earned {celebration.amount} bonus coins</span>
        </div>
      </div>
    </div>
  );
}