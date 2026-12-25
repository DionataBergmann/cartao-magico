"use client";

import { useEffect, useRef } from "react";
import { FIREWORK_COLORS } from "@/lib/sky";

type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; r: number };
type Rocket = { x: number; y: number; vy: number; targetY: number; color: string };

/** Céu noturno com estrelas piscando e fogos de artifício estourando de tempos em tempos. */
export default function Fireworks({ intensity = 1 }: { intensity?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let raf = 0;
    let frame = 0;
    let stars: { x: number; y: number; r: number; p: number }[] = [];
    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.round((w * h) / 6000) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 0.75,
        r: 0.5 + Math.random() * 1.3,
        p: Math.random() * Math.PI * 2,
      }));
    };

    const burst = (x: number, y: number, color: string) => {
      const count = reduced ? 24 : 60;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const speed = 1.2 + Math.random() * 2.6;
        const max = 55 + Math.random() * 35;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          life: max,
          max,
          color: Math.random() < 0.2 ? "#ffffff" : color,
          r: 1.2 + Math.random() * 1.4,
        });
      }
    };

    const launch = () => {
      rockets.push({
        x: w * (0.15 + Math.random() * 0.7),
        y: h + 10,
        vy: -(7 + Math.random() * 3),
        targetY: h * (0.12 + Math.random() * 0.35),
        color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
      });
    };

    const tick = () => {
      frame++;
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        s.p += 0.03;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${0.35 + Math.sin(s.p) * 0.3})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const every = Math.round((reduced ? 140 : 55) / intensity);
      if (frame % every === 1) launch();

      ctx.globalCompositeOperation = "lighter";
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy *= 0.985;
        ctx.beginPath();
        ctx.fillStyle = r.color;
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,220,150,0.35)";
        ctx.fillRect(r.x - 1, r.y, 2, 14);
        if (r.y <= r.targetY || r.vy > -1.5) {
          burst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.975;
        s.vy = s.vy * 0.975 + 0.035;
        s.life--;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, s.life / s.max);
        ctx.beginPath();
        ctx.fillStyle = s.color;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(tick);
    };

    resize();
    tick();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [intensity]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
