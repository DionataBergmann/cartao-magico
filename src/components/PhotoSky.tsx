"use client";

import { useState } from "react";
import Lightbox from "./Lightbox";
import { FIREWORK_COLORS, PEG_ROTATIONS, WIRE_SAG, WIRE_TOP, clotheslines, lineHeight, pegX, polaroidWidth, wireY } from "@/lib/sky";

/** Varais de luzinhas atravessando o céu, com as fotos em polaroid presas e balançando. */
export default function PhotoSky({ photos, from, hint }: { photos: string[]; from: string; hint: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const lines = clotheslines(photos.length);
  const step = photos.length > 6 ? 0.45 : 0.6;
  const starts = lines.map((_, i) => lines.slice(0, i).reduce((a, b) => a + b, 0));

  return (
    <>
      <div className="mx-auto w-full max-w-[400px]">
        {lines.map((perLine, li) => {
          const h = lineHeight(perLine);
          const w = polaroidWidth(perLine);
          const start = starts[li];
          return (
            <div key={li} className="relative w-full" style={{ aspectRatio: `100 / ${h}` }}>
              {/* fio */}
              <svg viewBox={`0 0 100 ${h}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
                <path
                  d={`M0 ${WIRE_TOP} Q50 ${WIRE_TOP + WIRE_SAG * 2} 100 ${WIRE_TOP}`}
                  fill="none"
                  stroke="#e8d9a8"
                  strokeOpacity="0.55"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              {/* luzinhas no fio */}
              {Array.from({ length: 11 }).map((_, k) => {
                const x = 4 + k * 9.2;
                const color = FIREWORK_COLORS[(k + li) % FIREWORK_COLORS.length];
                return (
                  <span
                    key={k}
                    className={`${k % 2 === 0 ? "animate-blink-a" : "animate-blink-b"} absolute h-[2.2%] w-[2.2%] -translate-x-1/2 rounded-full`}
                    style={{
                      left: `${x}%`,
                      top: `${((wireY(x) + 1.2) / h) * 100}%`,
                      aspectRatio: "1",
                      height: "auto",
                      background: color,
                      boxShadow: `0 0 8px 2px ${color}`,
                    }}
                  />
                );
              })}
              {/* polaroids */}
              {photos.slice(start, start + perLine).map((src, j) => {
                const i = start + j;
                const x = pegX(j, perLine);
                const rot = PEG_ROTATIONS[i % PEG_ROTATIONS.length];
                const delay = 0.8 + i * step;
                return (
                  <button
                    key={src + i}
                    onClick={() => setOpen(i)}
                    aria-label={`Ver foto ${i + 1}`}
                    className="animate-hang absolute -translate-x-1/2"
                    style={
                      {
                        left: `${x}%`,
                        top: `${((wireY(x) - 1) / h) * 100}%`,
                        width: `${w}%`,
                        "--rot": `${rot}deg`,
                        animationDelay: `${delay}s, ${delay + 0.9}s`,
                      } as React.CSSProperties
                    }
                  >
                    {/* estouro de faíscas quando a polaroid chega no varal */}
                    <span
                      className="animate-burst-ring pointer-events-none absolute inset-[-28%] rounded-full border-[3px] border-dotted"
                      style={{ borderColor: FIREWORK_COLORS[i % FIREWORK_COLORS.length], animationDelay: `${delay + 0.45}s` }}
                    />
                    <span
                      className="animate-burst-ring pointer-events-none absolute inset-[-10%] rounded-full border-2 border-dashed border-white"
                      style={{ animationDelay: `${delay + 0.55}s` }}
                    />
                    <span
                      className="animate-flash pointer-events-none absolute inset-[-15%] rounded-full"
                      style={{ background: `radial-gradient(circle, ${FIREWORK_COLORS[i % FIREWORK_COLORS.length]}99 0%, transparent 65%)`, animationDelay: `${delay + 0.4}s` }}
                    />
                    {/* prendedor */}
                    <span className="absolute left-1/2 top-0 z-10 h-[16%] w-[11%] -translate-x-1/2 -translate-y-[35%] rounded-[2px] bg-gradient-to-b from-[#d9a66b] to-[#a8743e] shadow" />
                    <span className="block rounded-[3px] bg-[#fffdf8] p-[6%] pb-[18%] shadow-[0_10px_24px_rgba(0,0,0,0.5)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`Foto ${i + 1} de ${from}`} className="aspect-[4/5] w-full rounded-[2px] object-cover" />
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <p className="animate-rise mt-2 text-center text-sm text-cream/70" style={{ animationDelay: `${1.4 + photos.length * step}s` }}>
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
