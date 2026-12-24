"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Snow from "./Snow";
import PhotoTree from "./PhotoTree";
import { JingleBells } from "@/lib/music";
import { renderKeepsake } from "@/lib/keepsake";
import { track } from "@vercel/analytics";

type Props = {
  from: string;
  to?: string;
  message: string;
  photos: string[];
  created: boolean;
};

function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={shown ? className : "w-full opacity-0"} style={shown ? { animationDelay: `${delay}s` } : undefined}>
      {children}
    </div>
  );
}

export default function CardView({ from, to, message, photos, created }: Props) {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const music = useRef<JingleBells | null>(null);

  useEffect(() => () => music.current?.stop(), []);

  function openCard() {
    setOpen(true);
    track(created ? "cartao_preview" : "cartao_aberto");
    try {
      music.current ??= new JingleBells();
      music.current.start();
      setPlaying(true);
    } catch {
      /* sem áudio, segue o cartão */
    }
    window.scrollTo({ top: 0 });
  }

  function toggleMusic() {
    music.current ??= new JingleBells();
    if (playing) music.current.setMuted(true);
    else music.current.start();
    setPlaying(!playing);
  }

  const shareUrl = typeof window !== "undefined" ? window.location.origin + window.location.pathname : "";
  const shareText = `🎄 ${from} te mandou um cartão de Natal! Toque para abrir: ${shareUrl}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copie o link:", shareUrl);
    }
  }

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Cartão de Natal", text: `🎄 ${from} te mandou um cartão de Natal!`, url: shareUrl });
      } catch {
        /* cancelado */
      }
    } else {
      void copyLink();
    }
  }

  // Gera a imagem de lembrança em segundo plano assim que o cartão abre, pra que o
  // compartilhar aconteça logo no toque (o iPhone exige isso) e só uma vez.
  const keepsake = useRef<Promise<File> | null>(null);
  const sharing = useRef(false);
  const getKeepsake = useCallback(() => {
    keepsake.current ??= renderKeepsake({ from, to, message, photos })
      .then((blob) => new File([blob], "cartao-de-natal.png", { type: "image/png" }))
      .catch((err) => {
        keepsake.current = null;
        throw err;
      });
    return keepsake.current;
  }, [from, to, message, photos]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => void getKeepsake().catch(() => {}), 2500);
    return () => clearTimeout(t);
  }, [open, getKeepsake]);

  async function saveKeepsake() {
    if (sharing.current) return;
    track("lembranca");
    sharing.current = true;
    setSaving(true);
    try {
      const file = await getKeepsake();
      // só o arquivo, sem título/texto: assim o WhatsApp recebe uma imagem só
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          return;
        } catch (err) {
          if ((err as Error).name === "AbortError") return;
        }
      }
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch {
      alert("Não conseguimos gerar a imagem agora. Tente de novo.");
    } finally {
      sharing.current = false;
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <>
        <Snow density={0.8} />
        <main className="relative z-10 flex min-h-dvh flex-col items-center justify-center px-6 text-center">
          <button onClick={openCard} className="group flex flex-col items-center" aria-label="Abrir cartão">
            <span className="animate-wiggle mb-6 block text-[7rem] leading-none drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)]">🎁</span>
            <span className="animate-rise block text-lg font-semibold text-cream/85">
              {to ? `${to}, você` : "Você"} recebeu um cartão de Natal de
            </span>
            <span className="animate-rise font-script text-glow mt-1 block text-5xl leading-tight text-gold sm:text-6xl" style={{ animationDelay: "0.2s" }}>
              {from}
            </span>
            <span className="btn-gold animate-rise mt-9 inline-block rounded-full px-9 py-4 text-lg font-extrabold shadow-xl" style={{ animationDelay: "0.4s" }}>
              Toque para abrir ✨
            </span>
            <span className="mt-4 text-xs text-cream/50">🔊 Aumente o volume</span>
          </button>
        </main>
      </>
    );
  }

  return (
    <>
      <Snow density={1.1} />

      <button
        onClick={toggleMusic}
        className="fixed right-4 top-4 z-30 grid h-11 w-11 place-items-center rounded-full bg-black/40 text-xl backdrop-blur"
        aria-label={playing ? "Pausar música" : "Tocar música"}
      >
        {playing ? "🔊" : "🔇"}
      </button>

      <main className={`relative z-10 mx-auto w-full max-w-md px-6 pt-14 ${created ? "pb-52" : "pb-16"}`}>
        <header className="text-center">
          <p className="animate-rise text-4xl">🎄</p>
          <h1 className="font-script text-glow animate-rise mt-2 text-7xl leading-none text-gold" style={{ animationDelay: "0.2s" }}>
            Feliz Natal
          </h1>
          {to && (
            <p className="animate-rise mt-4 text-xl font-bold" style={{ animationDelay: "0.5s" }}>
              {to}
            </p>
          )}
        </header>

        <section className="mt-8">
          <PhotoTree photos={photos} from={from} />
        </section>

        <Reveal className="animate-rise mt-10">
          <div className="rounded-3xl border border-gold/25 bg-black/25 px-6 py-7 text-center shadow-2xl backdrop-blur-sm">
            {message && <p className="whitespace-pre-line text-lg leading-relaxed">{message}</p>}
            <p className="mt-6 text-sm uppercase tracking-[0.2em] text-cream/60">Com carinho,</p>
            <p className="font-script text-glow mt-1 text-5xl leading-tight text-gold">{from}</p>
          </div>
          <div className="mt-5 text-center">
            <button
              onClick={saveKeepsake}
              disabled={saving}
              className="rounded-full border border-gold/50 bg-white/10 px-6 py-3 font-bold text-gold disabled:opacity-60"
            >
              {saving ? "Gerando imagem… ✨" : "📸 Guardar de lembrança"}
            </button>
            <p className="mt-2 text-xs text-cream/50">Salva uma imagem com a árvore, as fotos e a mensagem</p>
          </div>
        </Reveal>

        {!created && (
          <Reveal className="animate-rise mt-14 text-center">
            <p className="text-cream/80">Gostou? Faça um pra sua família também 💛</p>
            <Link href="/?ref=cartao" onClick={() => track("faca_o_seu")} className="btn-gold mt-4 inline-block rounded-full px-8 py-4 text-lg font-extrabold shadow-xl">
              Criar meu cartão grátis
            </Link>
            <p className="mt-6 text-xs text-cream/40">cartaomagico.shop</p>
          </Reveal>
        )}
      </main>

      {created && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#2a0509]/95 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 backdrop-blur">
          <div className="mx-auto max-w-md">
            <p className="mb-3 text-center text-sm font-bold text-gold">✨ Seu cartão está pronto! Mande pra família:</p>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              onClick={() => track("enviar_whatsapp")}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full rounded-2xl bg-[#25D366] px-5 py-3.5 text-center text-lg font-extrabold text-white shadow-lg"
            >
              Enviar no WhatsApp
            </a>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button onClick={copyLink} className="rounded-xl bg-white/10 px-3 py-2.5 text-sm font-bold">
                {copied ? "Link copiado ✓" : "Copiar link"}
              </button>
              <button onClick={nativeShare} className="rounded-xl bg-white/10 px-3 py-2.5 text-sm font-bold">
                Outras opções
              </button>
            </div>
            <Link href="/?editar=1" className="mt-2.5 block text-center text-sm font-semibold text-cream/70 underline underline-offset-4">
              ✏️ Não gostou? Editar o cartão
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
