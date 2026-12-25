import CreateForm from "@/components/CreateForm";
import Link from "next/link";
import Snow from "@/components/Snow";

export default function Home() {
  return (
    <>
      <Snow density={0.7} />
      <main className="relative z-10 mx-auto w-full max-w-xl px-5 pb-16 pt-10 sm:pt-16">
        <header className="animate-rise mb-8 text-center">
          <Link
            href="/ano-novo"
            className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm font-semibold text-cream/90 hover:bg-white/15"
          >
            🎆 Novo: cartão de Ano Novo com até 10 fotos →
          </Link>
          <p className="mb-3 text-5xl">🎄</p>
          <h1 className="font-script text-glow text-6xl leading-none text-gold sm:text-7xl">Cartão Mágico</h1>
          <p className="mx-auto mt-5 max-w-md text-xl font-bold leading-snug">
            Pendure as fotos da sua família numa árvore de Natal e mande pra quem você ama.
          </p>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-cream/80">
            Quem recebe abre o presente, a neve começa a cair, a música toca e cada bolinha da árvore guarda uma lembrança do ano.
          </p>
          <ul className="mt-5 flex flex-wrap justify-center gap-2 text-sm text-cream/80">
            <li className="rounded-full bg-white/10 px-3 py-1">✅ Grátis</li>
            <li className="rounded-full bg-white/10 px-3 py-1">⏱️ Pronto em 1 minuto</li>
            <li className="rounded-full bg-white/10 px-3 py-1">💬 Direto no WhatsApp</li>
          </ul>
        </header>

        <div className="animate-rise" style={{ animationDelay: "0.15s" }}>
          <CreateForm />
        </div>

        <footer className="mt-10 text-center text-xs text-cream/40">cartaomagico.shop · Feito com carinho ✨</footer>
      </main>
    </>
  );
}
