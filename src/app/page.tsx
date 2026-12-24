import CreateForm from "@/components/CreateForm";
import Snow from "@/components/Snow";

export default function Home() {
  return (
    <>
      <Snow density={0.7} />
      <main className="relative z-10 mx-auto w-full max-w-xl px-5 pb-16 pt-10 sm:pt-16">
        <header className="animate-rise mb-8 text-center">
          <p className="mb-3 text-5xl">🎄</p>
          <h1 className="font-script text-glow text-6xl leading-none text-gold sm:text-7xl">Cartão Mágico</h1>
          <p className="mx-auto mt-5 max-w-md text-lg font-semibold leading-snug">
            Um cartão de Natal com as fotos da sua família, neve caindo e música, pronto pra mandar no WhatsApp.
          </p>
          <ul className="mt-5 flex flex-wrap justify-center gap-2 text-sm text-cream/80">
            <li className="rounded-full bg-white/10 px-3 py-1">✅ Grátis</li>
            <li className="rounded-full bg-white/10 px-3 py-1">⏱️ 1 minuto</li>
            <li className="rounded-full bg-white/10 px-3 py-1">📱 Sem baixar app</li>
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
