import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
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

// Endereço principal (o sem www redireciona pra ele). Usado nas imagens de prévia dos links.
// O domínio sem www redireciona (308) pro www, e o WhatsApp nem sempre segue redirecionamento
// na imagem de prévia, então sempre usamos o www.
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.cartaomagico.shop").replace(
  "://cartaomagico.shop",
  "://www.cartaomagico.shop",
);

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Cartão Mágico · Sua família numa árvore de Natal",
  description:
    "Pendure as fotos da sua família numa árvore de Natal com neve e música, e mande pelo WhatsApp. Grátis e pronto em 1 minuto.",
  openGraph: {
    title: "Cartão Mágico 🎄 Sua família numa árvore de Natal",
    description: "Pendure as fotos da família na árvore e mande pelo WhatsApp. Grátis.",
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
      <body className="min-h-dvh">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
