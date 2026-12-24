import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const nunito = localFont({
  src: "../fonts/nunito-latin-wght-normal.woff2",
  variable: "--font-nunito",
  weight: "200 1000",
  display: "swap",
});
const script = localFont({
  src: "../fonts/great-vibes-latin-400-normal.woff2",
  variable: "--font-script-face",
  weight: "400",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://cartaomagico.shop";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Cartão Mágico · Cartão de Natal com fotos da família",
  description:
    "Crie um cartão de Natal animado com as fotos da sua família, neve e música, e mande pelo WhatsApp. Grátis e em 1 minuto.",
  openGraph: {
    title: "Cartão Mágico 🎄 Cartão de Natal com fotos da família",
    description: "Coloque as fotos, escreva uma mensagem e mande pelo WhatsApp. Grátis.",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#5c0a12",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${nunito.variable} ${script.variable} antialiased`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
