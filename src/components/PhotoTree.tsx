"use client";

import { useState } from "react";
import Lightbox from "./Lightbox";
import { GIFTS, LIGHTS, LIGHT_COLORS, TREE_PATHS, layoutFor } from "@/lib/tree";

export default function PhotoTree({ photos, from }: { photos: string[]; from: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const layout = layoutFor(photos.length);

  return (
    <>
      <div className="relative mx-auto w-full max-w-[360px]" style={{ aspectRatio: "300 / 380" }}>
        <svg viewBox="0 0 300 380" overflow="visible" className="animate-grow absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_18px_30px_rgba(0,0,0,0.45)]" aria-hidden>
          <defs>
            <linearGradient id="pine" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#1f7a4c" />
              <stop offset="1" stopColor="#0b3d26" />
            </linearGradient>
            <filter id="bulbGlow" x="-200%" y="-200%" width="500%" height="500%">
              <feGaussianBlur stdDeviation="2.4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <radialGradient id="starGlow">
              <stop offset="0" stopColor="#fff3c4" stopOpacity="0.9" />
              <stop offset="1" stopColor="#f3c969" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* tronco */}
          <rect x="136" y="312" width="28" height="44" rx="4" fill="#6b3a1e" />
          {/* galhos (de baixo pra cima), com volume e neve na borda */}
          {TREE_PATHS.tiers.map((d, i) => (
            <g key={d}>
              <path d={d} fill="url(#pine)" />
              <path d={TREE_PATHS.shades[i]} fill="#ffffff" opacity="0.07" />
              <path d={TREE_PATHS.snow[i]} fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
            </g>
          ))}
          {/* presentes */}
          {GIFTS.map(([x, y, w, h, box, ribbon]) => (
            <g key={`${x}-${y}`}>
              <rect x={x} y={y} width={w} height={h} rx="3" fill={box} />
              <rect x={x + w / 2 - 3} y={y} width="6" height={h} fill={ribbon} />
              <rect x={x} y={y + h / 2 - 3} width={w} height="6" fill={ribbon} opacity="0.9" />
              <circle cx={x + w / 2 - 5} cy={y - 3} r="5" fill="none" stroke={ribbon} strokeWidth="3" />
              <circle cx={x + w / 2 + 5} cy={y - 3} r="5" fill="none" stroke={ribbon} strokeWidth="3" />
            </g>
          ))}
          {/* festão dourado */}
          <g fill="none" stroke="#f3c969" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 7" opacity="0.9" className="animate-garland">
            {TREE_PATHS.garlands.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
          {/* pisca-pisca: dois grupos acendendo alternados, com brilho */}
          {LIGHTS.map(([x, y], i) => (
            <g key={i} className={i % 2 === 0 ? "animate-blink-a" : "animate-blink-b"}>
              <circle cx={x} cy={y} r="8" fill={LIGHT_COLORS[i % LIGHT_COLORS.length]} opacity="0.25" />
              <circle cx={x} cy={y} r="4" fill={LIGHT_COLORS[i % LIGHT_COLORS.length]} filter="url(#bulbGlow)" />
            </g>
          ))}
          {/* estrela */}
          <circle cx="150" cy="22" r="30" fill="url(#starGlow)" className="animate-star-glow" />
          <path
            d={TREE_PATHS.star}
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
              className="animate-ornament absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${spot.x}%`,
                top: `${spot.y}%`,
                width: `${layout.size}%`,
                // aparece uma de cada vez e depois fica balançando de leve
                animationDelay: `${1.3 + i * 0.8}s, ${2 + i * 0.8}s`,
              }}
            >
              {/* brilho dourado quando a bolinha aparece */}
              <span
                className="animate-burst-ring pointer-events-none absolute inset-[-25%] rounded-full border-[3px] border-dotted border-gold"
                style={{ animationDelay: `${1.3 + i * 0.8}s` }}
              />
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

      <p className="animate-rise mt-4 text-center text-sm text-cream/70" style={{ animationDelay: `${1.6 + photos.length * 0.8}s` }}>
        👆 Toque nas bolinhas para ver as fotos
      </p>

      {open !== null && (
        <Lightbox photos={photos} from={from} index={open} onIndex={setOpen} onClose={() => setOpen(null)} downloadPrefix="foto-natal" />
      )}
    </>
  );
}
