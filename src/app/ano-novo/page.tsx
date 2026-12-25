import type { Metadata } from "next";
import CreateForm from "@/components/CreateForm";
import Fireworks from "@/components/Fireworks";
import { Skyline } from "@/components/PhotoSky";

export const metadata: Metadata = {
  title: "Cartão Mágico · Feliz 2027 com as fotos do seu ano",
  description:
    "Junte as melhores fotos de 2026 num cartão de Ano Novo com fogos de artifício e música, e mande pelo WhatsApp. Grátis.",
  openGraph: {
    title: "Cartão Mágico 🎆 Feliz 2027 com as fotos do seu ano",
    description: "As melhores fotos de 2026 estourando como fogos. Mande pelo WhatsApp. Grátis.",
    locale: "pt_BR",
    type: "website",
  },
};

export default function AnoNovo() {
  return (
    <>
      <div className="bg-night pointer-events-none fixed inset-0 z-0" aria-hidden />
      <Fireworks intensity={0.7} />
      <Skyline />
      <main className="relative z-10 mx-auto w-full max-w-xl px-5 pb-40 pt-10 sm:pt-16">
        <header className="animate-rise mb-8 text-center">
          <p className="mb-3 text-5xl">🎆</p>
          <h1 className="font-script text-glow text-6xl leading-none text-gold sm:text-7xl">Feliz 2027</h1>
          <p className="mx-auto mt-5 max-w-md text-xl font-bold leading-snug">
            Junte as melhores fotos do seu 2026 num cartão de Ano Novo e mande pra quem fez parte dele.
          </p>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-cream/80">
            Quem recebe abre o cartão, os fogos começam e cada foto estoura no céu como uma lembrança do ano.
          </p>
          <ul className="mt-5 flex flex-wrap justify-center gap-2 text-sm text-cream/80">
            <li className="rounded-full bg-white/10 px-3 py-1">✅ Grátis</li>
            <li className="rounded-full bg-white/10 px-3 py-1">📸 Até 10 fotos</li>
            <li className="rounded-full bg-white/10 px-3 py-1">💬 Direto no WhatsApp</li>
          </ul>
        </header>

        <div className="animate-rise" style={{ animationDelay: "0.15s" }}>
          <CreateForm theme="ano-novo" />
        </div>

        <footer className="mt-10 text-center text-xs text-cream/40">cartaomagico.shop · Feito com carinho ✨</footer>
      </main>
    </>
  );
}
