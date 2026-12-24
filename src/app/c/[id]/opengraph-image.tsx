import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getCard } from "@/lib/storage";

export const alt = "Cartão de Natal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await getCard(id);
  const from = card?.from ?? "Cartão Mágico";
  const photo = card?.photos[0]?.startsWith("https://") ? card.photos[0] : null;

  const [nunito, script] = await Promise.all([
    readFile(join(process.cwd(), "src/fonts/nunito-latin-800-normal.woff")),
    readFile(join(process.cwd(), "src/fonts/great-vibes-latin-400-normal.woff")),
  ]);

  // flocos de neve espalhados de forma pseudoaleatória (sempre iguais)
  const rand = (n: number) => {
    const x = Math.sin(n * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };
  const dots = Array.from({ length: 80 }, (_, i) => ({
    left: Math.round(rand(i + 1) * 1200),
    top: Math.round(rand(i + 101) * 630),
    s: 3 + Math.round(rand(i + 201) * 8),
  }));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 60,
          background: "radial-gradient(ellipse at top, #a3172a 0%, #5c0a12 55%, #2a0509 100%)",
          color: "#fff8ec",
          position: "relative",
          fontFamily: "Nunito",
        }}
      >
        {dots.map((d, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: d.left,
              top: d.top,
              width: d.s,
              height: d.s,
              borderRadius: 999,
              background: "rgba(255,255,255,0.75)",
            }}
          />
        ))}

        {photo && (
          <div
            style={{
              display: "flex",
              padding: "16px 16px 52px",
              background: "#fffdf8",
              borderRadius: 6,
              transform: "rotate(-4deg)",
              boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
            }}
          >
            <img src={photo} width={330} height={400} style={{ objectFit: "cover", borderRadius: 3 }} alt="" />
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", alignItems: photo ? "flex-start" : "center", maxWidth: photo ? 640 : 1000 }}>
          <div style={{ fontSize: 40, opacity: 0.9, display: "flex" }}>Um cartão de Natal de</div>
          <div
            style={{
              fontFamily: "Great Vibes",
              fontSize: from.length > 22 ? 96 : 124,
              color: "#f3c969",
              lineHeight: 1.05,
              marginTop: 10,
              display: "flex",
              textAlign: photo ? "left" : "center",
            }}
          >
            {from}
          </div>
          <div
            style={{
              marginTop: 40,
              display: "flex",
              background: "#f3c969",
              color: "#4a0a10",
              fontSize: 36,
              fontWeight: 800,
              padding: "16px 36px",
              borderRadius: 999,
            }}
          >
            Toque para abrir
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Nunito", data: nunito, weight: 800, style: "normal" },
        { name: "Great Vibes", data: script, weight: 400, style: "normal" },
      ],
    },
  );
}
