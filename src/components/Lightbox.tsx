"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** Foto aberta em tela cheia. Arrastar pro lado (ou ‹ ›) passa as fotos em loop. */
export default function Lightbox({
  photos,
  from,
  index,
  onIndex,
  onClose,
  downloadPrefix = "foto",
}: {
  photos: string[];
  from: string;
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  downloadPrefix?: string;
}) {
  const open = index;
  const [dragX, setDragX] = useState(0);
  const [slide, setSlide] = useState<"next" | "prev" | null>(null);
  const drag = useRef<{ x: number; id: number } | null>(null);

  const go = useCallback(
    (step: 1 | -1) => {
      setSlide(step === 1 ? "next" : "prev");
      onIndex((open + step + photos.length) % photos.length);
    },
    [open, onIndex, photos.length],
  );

  // página ampliada (pinça)? então o arrastar move a tela e não troca a foto
  const [zoomed, setZoomed] = useState(false);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => setZoomed(vv.scale > 1.05);
    update();
    vv.addEventListener("resize", update);
    return () => vv.removeEventListener("resize", update);
  }, []);

  // dedos na tela: com 2 ou mais é pinça (zoom) e o navegador cuida, sem trocar de foto
  const pointers = useRef(new Set<number>());

  function cancelDrag() {
    drag.current = null;
    setDragX(0);
  }

  function onPointerDown(e: React.PointerEvent) {
    pointers.current.add(e.pointerId);
    if (pointers.current.size > 1) return cancelDrag();
    if (photos.length < 2) return;
    // com a página ampliada, arrastar serve pra mover a tela, não pra trocar a foto
    if (zoomed) return;
    drag.current = { x: e.clientX, id: e.pointerId };
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current || drag.current.id !== e.pointerId || pointers.current.size > 1) return;
    setDragX(e.clientX - drag.current.x);
  }
  function onPointerEnd(e: React.PointerEvent) {
    pointers.current.delete(e.pointerId);
    if (!drag.current || drag.current.id !== e.pointerId) return;
    const dx = e.clientX - drag.current.x;
    cancelDrag();
    if (e.type === "pointerup" && Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  return createPortal(
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 px-5 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
        >
          <figure
            key={open}
            className={`${slide === "next" ? "animate-slide-next" : slide === "prev" ? "animate-slide-prev" : "animate-rise"} cursor-grab select-none rounded-[6px] bg-[#fffdf8] p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.5)] active:cursor-grabbing`}
            style={{
              touchAction: zoomed ? "auto" : "pan-y pinch-zoom",
              ...(dragX ? { transform: `translateX(${dragX}px) rotate(${dragX / 40}deg)`, transition: "none", animation: "none" } : { transition: "transform 0.2s" }),
            }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onPointerLeave={onPointerEnd}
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
            download={`${downloadPrefix}-${open + 1}.jpg`}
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
          <button onClick={onClose} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-xl" aria-label="Fechar">
            ✕
          </button>
        </div>,
    document.body,
  );
}
