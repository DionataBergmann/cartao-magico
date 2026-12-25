"use client";

import { useState } from "react";
import Lightbox from "./Lightbox";
import { FIREWORK_COLORS, skyLayout } from "@/lib/sky";

/** Fotos "estourando" no céu como fogos, uma de cada vez. Tocar abre a foto grande. */
export default function PhotoSky({ photos, from, hint }: { photos: string[]; from: string; hint: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const layout = skyLayout(photos.length);
  const step = photos.length > 6 ? 0.35 : 0.5;

  return (
    <>
      <div className="relative mx-auto w-full max-w-[380px]" style={{ aspectRatio: "300 / 400" }}>
        {photos.slice(0, 10).map((src, i) => {
          const spot = layout.spots[i];
          const color = FIREWORK_COLORS[i % FIREWORK_COLORS.length];
          const delay = 0.8 + i * step;
          return (
            <button
              key={src}
              onClick={() => setOpen(i)}
              aria-label={`Ver foto ${i + 1}`}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${layout.size}%` }}
            >
              {/* rastro do foguete subindo */}
              <span
                className="animate-rocket pointer-events-none absolute left-1/2 top-1/2 h-[140%] w-[3px] -translate-x-1/2 rounded-full"
                style={{ background: `linear-gradient(to bottom, ${color}, transparent)`, animationDelay: `${delay - 0.45}s` }}
              />
              {/* anel de faíscas do estouro */}
              <span
                className="animate-burst-ring pointer-events-none absolute inset-[-30%] rounded-full border-[3px] border-dotted"
                style={{ borderColor: color, animationDelay: `${delay}s` }}
              />
              <span
                className="animate-burst-ring pointer-events-none absolute inset-[-12%] rounded-full border-2 border-dashed"
                style={{ borderColor: "#ffffff", animationDelay: `${delay + 0.1}s` }}
              />
              <span
                className="animate-firework relative block aspect-square overflow-hidden rounded-full border-[3px]"
                style={{ borderColor: color, boxShadow: `0 0 22px ${color}aa, 0 0 6px ${color}`, animationDelay: `${delay}s` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Foto ${i + 1} de ${from}`} className="h-full w-full object-cover" />
              </span>
            </button>
          );
        })}
      </div>

      <p className="animate-rise mt-2 text-center text-sm text-cream/70" style={{ animationDelay: `${1.2 + photos.length * step}s` }}>
        {hint}
      </p>

      {open !== null && (
        <Lightbox photos={photos} from={from} index={open} onIndex={setOpen} onClose={() => setOpen(null)} downloadPrefix="foto-2026" />
      )}
    </>
  );
}

/** Silhueta de cidade com janelas acesas, fixa no pé da tela. */
export function Skyline() {
  const buildings: [number, number, number][] = [
    [0, 70, 40], [38, 110, 34], [70, 85, 46], [114, 140, 30], [142, 95, 40], [180, 160, 26],
    [204, 120, 44], [246, 80, 36], [280, 130, 34], [312, 100, 48], [358, 150, 28], [384, 90, 40],
  ];
  return (
    <svg viewBox="0 0 420 170" preserveAspectRatio="xMidYMax slice" className="pointer-events-none fixed inset-x-0 bottom-0 z-0 h-[22vh] w-full" aria-hidden>
      <defs>
        <linearGradient id="city" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141a3d" />
          <stop offset="1" stopColor="#070a1c" />
        </linearGradient>
      </defs>
      {buildings.map(([x, hgt, wdt]) => (
        <g key={x}>
          <rect x={x} y={170 - hgt} width={wdt} height={hgt} fill="url(#city)" />
          {Array.from({ length: Math.floor(hgt / 16) }).flatMap((_, r) =>
            Array.from({ length: Math.floor(wdt / 10) }).map((__, c) =>
              (r * 7 + c * 3 + x) % 4 === 0 ? (
                <rect key={`${r}-${c}`} x={x + 4 + c * 10} y={170 - hgt + 8 + r * 16} width="4" height="6" fill="#ffd56b" opacity="0.8" />
              ) : null,
            ),
          )}
        </g>
      ))}
    </svg>
  );
}
