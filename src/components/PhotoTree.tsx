"use client";

import { useEffect, useState } from "react";

type Spot = { x: number; y: number };

// Posição (em % da árvore) de cada bolinha com foto, conforme a quantidade de fotos.
const LAYOUTS: Record<number, { size: number; spots: Spot[] }> = {
  1: { size: 34, spots: [{ x: 50, y: 56 }] },
  2: { size: 27, spots: [{ x: 38, y: 48 }, { x: 62, y: 68 }] },
  3: { size: 25, spots: [{ x: 50, y: 29 }, { x: 35, y: 56 }, { x: 65, y: 66 }] },
  4: { size: 23, spots: [{ x: 50, y: 27 }, { x: 35, y: 50 }, { x: 65, y: 52 }, { x: 50, y: 75 }] },
  5: { size: 22, spots: [{ x: 50, y: 25 }, { x: 36, y: 48 }, { x: 64, y: 49 }, { x: 31, y: 72 }, { x: 69, y: 73 }] },
};

// Luzinhas da árvore (coordenadas do SVG 300x380)
const LIGHTS = [
  [118, 80], [178, 95], [140, 118], [96, 160], [205, 150], [160, 185], [70, 210], [230, 205],
  [120, 230], [190, 250], [60, 285], [245, 280], [150, 300], [100, 315], [210, 318], [170, 140],
];
const LIGHT_COLORS = ["#ffd56b", "#ff6b6b", "#7fd3ff", "#b6ff8a", "#ffffff"];

export default function PhotoTree({ photos, from }: { photos: string[]; from: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const layout = LAYOUTS[Math.min(Math.max(photos.length, 1), 5)];

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % photos.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, photos.length]);

  return (
    <>
      <div className="relative mx-auto w-full max-w-[360px]" style={{ aspectRatio: "300 / 380" }}>
        <svg viewBox="0 0 300 380" className="animate-grow absolute inset-0 h-full w-full drop-shadow-[0_18px_30px_rgba(0,0,0,0.45)]" aria-hidden>
          <defs>
            <linearGradient id="pine" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#1f7a4c" />
              <stop offset="1" stopColor="#0b3d26" />
            </linearGradient>
            <radialGradient id="starGlow">
              <stop offset="0" stopColor="#fff3c4" stopOpacity="0.9" />
              <stop offset="1" stopColor="#f3c969" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* tronco */}
          <rect x="132" y="322" width="36" height="42" rx="5" fill="#6b3a1e" />
          <rect x="108" y="356" width="84" height="16" rx="6" fill="#8e1220" />
          {/* galhos */}
          <path d="M150 140 L22 326 Q150 342 278 326 Z" fill="url(#pine)" />
          <path d="M150 74 L44 216 Q150 232 256 216 Z" fill="url(#pine)" />
          <path d="M150 26 L80 134 Q150 148 220 134 Z" fill="url(#pine)" />
          {/* festão dourado */}
          <g fill="none" stroke="#f3c969" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 7" opacity="0.9">
            <path d="M98 110 Q150 132 204 104" />
            <path d="M66 190 Q150 222 236 182" />
            <path d="M44 290 Q150 326 258 280" />
          </g>
          {/* luzinhas */}
          {LIGHTS.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="3.6"
              fill={LIGHT_COLORS[i % LIGHT_COLORS.length]}
              className="animate-twinkle"
              style={{ animationDelay: `${(i % 7) * 0.35}s` }}
            />
          ))}
          {/* estrela */}
          <circle cx="150" cy="22" r="30" fill="url(#starGlow)" className="animate-twinkle" />
          <path
            d="M150 2 L156 17 L172 18 L159 28 L164 44 L150 35 L136 44 L141 28 L128 18 L144 17 Z"
            fill="#f3c969"
            stroke="#fff3c4"
            strokeWidth="1.5"
          />
        </svg>

        {photos.slice(0, 5).map((src, i) => {
          const spot = layout.spots[i];
          return (
            <button
              key={src}
              onClick={() => setOpen(i)}
              aria-label={`Ver foto ${i + 1}`}
              className="animate-pop absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${layout.size}%`, animationDelay: `${0.9 + i * 0.45}s` }}
            >
              {/* ganchinho da bolinha */}
              <span className="absolute left-1/2 top-0 h-[14%] w-[22%] -translate-x-1/2 -translate-y-[85%] rounded-t-md bg-gradient-to-b from-[#ffe39a] to-[#c9922c]" />
              <span className="relative block aspect-square overflow-hidden rounded-full border-[3px] border-gold shadow-[0_6px_16px_rgba(0,0,0,0.5),inset_0_0_0_2px_rgba(255,255,255,0.35)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Foto ${i + 1} de ${from}`} className="h-full w-full object-cover" />
                {/* brilho de vidro */}
                <span className="pointer-events-none absolute left-[18%] top-[14%] h-[22%] w-[30%] rotate-[-30deg] rounded-full bg-white/35 blur-[2px]" />
              </span>
            </button>
          );
        })}
      </div>

      <p className="animate-rise mt-4 text-center text-sm text-cream/70" style={{ animationDelay: `${1.2 + photos.length * 0.45}s` }}>
        👆 Toque nas bolinhas para ver as fotos
      </p>

      {open !== null && (
        <div
          className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-black/80 px-5 backdrop-blur-sm"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-modal="true"
        >
          <figure className="polaroid animate-rise w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photos[open]} alt={`Foto ${open + 1} de ${from}`} className="max-h-[65dvh] w-full rounded-sm object-contain" />
            <figcaption className="font-script mt-2 text-center text-3xl text-[#5c0a12]">{from}</figcaption>
          </figure>
          {photos.length > 1 && (
            <div className="mt-5 flex items-center gap-6" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setOpen((open - 1 + photos.length) % photos.length)} className="grid h-12 w-12 place-items-center rounded-full bg-white/15 text-2xl" aria-label="Foto anterior">
                ‹
              </button>
              <span className="text-sm text-cream/70">
                {open + 1} / {photos.length}
              </span>
              <button onClick={() => setOpen((open + 1) % photos.length)} className="grid h-12 w-12 place-items-center rounded-full bg-white/15 text-2xl" aria-label="Próxima foto">
                ›
              </button>
            </div>
          )}
          <button onClick={() => setOpen(null)} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-xl" aria-label="Fechar">
            ✕
          </button>
        </div>
      )}
    </>
  );
}
