import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="text-6xl">☃️</p>
      <h1 className="mt-4 text-2xl font-extrabold">Esse cartão não existe ou já expirou</h1>
      <p className="mt-2 text-cream/70">Os cartões ficam no ar por 30 dias.</p>
      <Link href="/" className="btn-gold mt-8 rounded-full px-8 py-4 font-extrabold">
        Criar um cartão novo
      </Link>
    </main>
  );
}
