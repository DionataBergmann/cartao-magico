"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GIFTS, LIGHTS, LIGHT_COLORS, TREE_PATHS, layoutFor } from "@/lib/tree";

export default function PhotoTree({ photos, from }: { photos: string[]; from: string }) {
  const [open, setOpen] = useState<number | null>(null);
  // arrastar pro lado troca de foto (em loop); botões continuam embaixo
  const [dragX, setDragX] = useState(0);
  const [slide, setSlide] = useState<"next" | "prev" | null>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);

  const go = useCallback(
    (step: 1 | -1) => {
      setSlide(step === 1 ? "next" : "prev");
      setOpen((i) => (i === null ? i : (i + step + photos.length) % photos.length));
    },
    [photos.length],
  );

  function onPointerDown(e: React.PointerEvent) {
    if (photos.length < 2) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    setDragX(e.clientX - drag.current.x);
  }
  function onPointerEnd(e: React.PointerEvent) {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    const dx = e.clientX - drag.current.x;
    drag.current = null;
    setDragX(0);
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  }
  const layout = layoutFor(photos.length);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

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
          <g fill="none" stroke="#f3c969" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 7" opacity="0.9">
            {TREE_PATHS.garlands.map((d) => (
              <path key={d} d={d} />
            ))}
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
              onClick={() => {
                setSlide(null);
                setOpen(i);
              }}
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

      {open !== null &&
        createPortal(
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 px-5 backdrop-blur-sm"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-modal="true"
        >
          <figure
            key={open}
            className={`${slide === "next" ? "animate-slide-next" : slide === "prev" ? "animate-slide-prev" : "animate-rise"} cursor-grab touch-pan-y select-none rounded-[6px] bg-[#fffdf8] p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.5)] active:cursor-grabbing`}
            style={dragX ? { transform: `translateX(${dragX}px) rotate(${dragX / 40}deg)`, transition: "none", animation: "none" } : { transition: "transform 0.2s" }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
          >
            {/* moldura igual nos 4 lados, abraçando a foto */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photos[open]}
              alt={`Foto ${open + 1} de ${from}`}
              draggable={false}
              className="pointer-events-none block h-auto max-h-[65dvh] w-auto max-w-[calc(100vw-60px)] rounded-[3px] sm:max-w-sm"
            />
          </figure>
          <a
            href={photos[open]}
            download={`foto-natal-${open + 1}.jpg`}
            onClick={(e) => e.stopPropagation()}
            className="mt-4 rounded-full bg-white/15 px-5 py-2.5 text-sm font-bold"
          >
            ⬇️ Baixar foto
          </a>
          {photos.length > 1 && (
            <div className="mt-4 flex items-center gap-6" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => go(-1)} className="grid h-12 w-12 place-items-center rounded-full bg-white/15 text-2xl" aria-label="Foto anterior">
                ‹
              </button>
              <span className="text-sm text-cream/70">
                {open + 1} / {photos.length}
              </span>
              <button onClick={() => go(1)} className="grid h-12 w-12 place-items-center rounded-full bg-white/15 text-2xl" aria-label="Próxima foto">
                ›
              </button>
            </div>
          )}
          <button onClick={() => setOpen(null)} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-xl" aria-label="Fechar">
            ✕
          </button>
        </div>,
          document.body,
        )}
    </>
  );
}
