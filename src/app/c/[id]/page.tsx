import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CardView from "@/components/CardView";
import { themeOf } from "@/lib/themes";
import { getCard } from "@/lib/storage";

// Página lida do storage a cada acesso; espera os dados antes de responder
// (bom pra prévia do link no WhatsApp).
export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ criado?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const card = await getCard(id);
  if (!card) return { title: "Cartão não encontrado", robots: { index: false } };
  const t = themeOf(card.theme);
  const title = card.to
    ? `${t.emoji} ${card.to}, você recebeu um cartão de ${t.occasion} de ${card.from}`
    : `${t.emoji} Um cartão de ${t.occasion} de ${card.from}`;
  return {
    title,
    description: "Toque para abrir ✨",
    robots: { index: false, follow: false },
    openGraph: { title, description: "Toque para abrir ✨", type: "website", locale: "pt_BR" },
    twitter: { card: "summary_large_image", title, description: "Toque para abrir ✨" },
  };
}

export default async function CardPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { criado } = await searchParams;
  const card = await getCard(id);
  if (!card) notFound();
  return <CardView from={card.from} to={card.to} message={card.message} photos={card.photos} created={criado === "1"} theme={card.theme} />;
}
