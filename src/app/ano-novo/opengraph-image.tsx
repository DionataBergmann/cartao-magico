import { ImageResponse } from "next/og";
import { asJpeg } from "@/lib/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Cartão Mágico · Feliz 2027 com as fotos do seu ano";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export default async function Image() {
  const [nunito, script, gift] = await Promise.all([
    readFile(join(process.cwd(), "src/fonts/nunito-latin-800-normal.woff")),
    readFile(join(process.cwd(), "src/fonts/great-vibes-latin-400-normal.woff")),
    readFile(join(process.cwd(), "src/app/icon.png")),
  ]);
  const rand = (n: number) => {
    const x = Math.sin(n * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };
  const dots = Array.from({ length: 80 }, (_, i) => ({
    left: Math.round(rand(i + 1) * 1200),
    top: Math.round(rand(i + 101) * 630),
    s: 3 + Math.round(rand(i + 201) * 8),
  }));

  const png = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 56,
          background: "radial-gradient(ellipse at top, #2a1f5c 0%, #10143a 55%, #05061a 100%)",
          color: "#fff8ec",
          fontFamily: "Nunito",
          position: "relative",
        }}
      >
        {dots.map((d, i) => (
          <div
            key={i}
            style={{ position: "absolute", left: d.left, top: d.top, width: d.s, height: d.s, borderRadius: 999, background: "rgba(255,255,255,0.75)" }}
          />
        ))}
        <img src={`data:image/png;base64,${gift.toString("base64")}`} width={300} height={300} style={{ borderRadius: 48 }} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Great Vibes", fontSize: 130, color: "#f3c969", lineHeight: 1.05, display: "flex" }}>Feliz 2027</div>
          <div style={{ fontSize: 40, marginTop: 14, display: "flex" }}>As fotos do seu 2026</div>
          <div style={{ fontSize: 40, display: "flex" }}>estourando como fogos</div>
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
  return asJpeg(png);
}
