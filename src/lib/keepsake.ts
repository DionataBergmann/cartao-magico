import { GIFTS, LIGHTS, LIGHT_COLORS, TREE_PATHS, layoutFor } from "./tree";
import { FIREWORK_COLORS, PEG_ROTATIONS, WIRE_SAG, WIRE_TOP, clotheslines, lineHeight, pegX, polaroidWidth, wireY } from "./sky";

type Input = { from: string; to?: string; message: string; photos: string[]; theme?: "natal" | "ano-novo" };

const W = 1080;
const H = 1920;

function cssFont(variable: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value || fallback;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    lines.push(line);
  }
  return lines;
}

/** Gera a imagem de lembrança (formato story 1080x1920) com a árvore, as fotos e a mensagem. */
export async function renderKeepsake({ from, to, message, photos, theme = "natal" }: Input): Promise<Blob> {
  const isNewYear = theme === "ano-novo";
  await document.fonts.ready;
  const sans = cssFont("--font-nunito", "sans-serif");
  const script = cssFont("--font-script-face", "cursive");
  const images = await Promise.all(photos.slice(0, isNewYear ? 10 : 5).map(loadImage));

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const rand = (n: number) => {
    const x = Math.sin(n * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };
  if (isNewYear) {
    // céu noturno, estrelas e cidade
    const bg = ctx.createRadialGradient(W / 2, 0, 50, W / 2, H * 0.3, H);
    bg.addColorStop(0, "#2a1f5c");
    bg.addColorStop(0.45, "#10143a");
    bg.addColorStop(1, "#05061a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 220; i++) {
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${0.25 + rand(i + 300) * 0.6})`;
      ctx.arc(rand(i + 1) * W, rand(i + 101) * H * 0.8, 1 + rand(i + 201) * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // faíscas de fogos ao fundo
    for (let f = 0; f < 5; f++) {
      const cx = 140 + rand(f + 500) * 800;
      const cy = 120 + rand(f + 600) * 700;
      const color = FIREWORK_COLORS[f % FIREWORK_COLORS.length];
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.35;
      for (let k = 0; k < 36; k++) {
        const a = (Math.PI * 2 * k) / 36;
        const r = 60 + rand(f * 40 + k) * 50;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    for (let b = 0; b < 14; b++) {
      const bw = 60 + rand(b + 700) * 50;
      const bh = 90 + rand(b + 800) * 170;
      const bx = (b * W) / 13 - 20;
      ctx.fillStyle = "#0b0f2a";
      ctx.fillRect(bx, H - bh, bw, bh);
      ctx.fillStyle = "rgba(255,213,107,0.75)";
      for (let r = 0; r < bh / 26 - 1; r++)
        for (let c = 0; c < bw / 18 - 1; c++)
          if (rand(b * 100 + r * 10 + c) > 0.7) ctx.fillRect(bx + 8 + c * 18, H - bh + 12 + r * 26, 7, 10);
    }
  } else {
    // fundo vermelho com neve
    const bg = ctx.createRadialGradient(W / 2, 0, 50, W / 2, H * 0.3, H);
    bg.addColorStop(0, "#9b1525");
    bg.addColorStop(0.45, "#4d0811");
    bg.addColorStop(1, "#1d0306");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 160; i++) {
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${0.35 + rand(i + 300) * 0.55})`;
      ctx.arc(rand(i + 1) * W, rand(i + 101) * H, 2 + rand(i + 201) * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // título
  ctx.shadowColor = "rgba(243,201,105,0.55)";
  ctx.shadowBlur = 30;
  ctx.fillStyle = "#f3c969";
  ctx.font = `160px ${script}`;
  ctx.fillText(isNewYear ? "Feliz 2027" : "Feliz Natal", W / 2, 230);
  ctx.shadowBlur = 0;
  let top = 270;
  if (isNewYear) {
    ctx.fillStyle = "rgba(255,248,236,0.7)";
    ctx.font = `700 30px ${sans}`;
    ctx.fillText("NOSSOS MOMENTOS DE 2026", W / 2, 292);
    top = 310;
  }
  if (to) {
    ctx.fillStyle = "#fff8ec";
    ctx.font = `700 46px ${sans}`;
    ctx.fillText(to, W / 2, top + 45);
    top += 70;
  }

  let sceneH: number;
  if (isNewYear) {
    // varais de luzinhas com as fotos em polaroid
    const lines = clotheslines(images.length, 4);
    const units = lines.reduce((t, n) => t + lineHeight(n), 0) / 100;
    const available = H - top - 520; // espaço pra mensagem e assinatura
    const skyW = Math.min(900, available / units);
    const sx = (W - skyW) / 2;
    sceneH = units * skyW;
    let y0 = top;
    let idx = 0;
    lines.forEach((perLine, li) => {
      const lh = (lineHeight(perLine) / 100) * skyW;
      const px = (v: number) => sx + (v / 100) * skyW;
      const py = (v: number) => y0 + (v / 100) * skyW;
      // fio
      ctx.strokeStyle = "rgba(232,217,168,0.55)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx - 40, py(WIRE_TOP));
      ctx.quadraticCurveTo(px(50), py(WIRE_TOP + WIRE_SAG * 2), sx + skyW + 40, py(WIRE_TOP));
      ctx.stroke();
      // luzinhas
      for (let k = 0; k < 11; k++) {
        const x = 4 + k * 9.2;
        const color = FIREWORK_COLORS[(k + li) % FIREWORK_COLORS.length];
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 14;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(px(x), py(wireY(x) + 1.2), skyW * 0.011, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // polaroids
      const w = (polaroidWidth(perLine) / 100) * skyW;
      for (let j = 0; j < perLine; j++, idx++) {
        const img = images[idx];
        const x = pegX(j, perLine);
        const rot = (PEG_ROTATIONS[idx % PEG_ROTATIONS.length] * Math.PI) / 180;
        const pad = w * 0.06;
        const imgW = w - pad * 2;
        const imgH = imgW * 1.25;
        const frameH = imgH + pad + w * 0.18;
        // faíscas em volta da polaroid
        const color = FIREWORK_COLORS[idx % FIREWORK_COLORS.length];
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.8;
        const ccx = px(x);
        const ccy = py(wireY(x) - 1) + frameH / 2;
        const rr = Math.max(w, frameH) * 0.68;
        for (let k = 0; k < 28; k++) {
          const a = (Math.PI * 2 * k) / 28;
          ctx.beginPath();
          ctx.arc(ccx + Math.cos(a) * rr, ccy + Math.sin(a) * rr, skyW * 0.005, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.translate(px(x), py(wireY(x) - 1));
        ctx.rotate(rot);
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = "#fffdf8";
        ctx.fillRect(-w / 2, 0, w, frameH);
        ctx.shadowColor = "transparent";
        ctx.save();
        ctx.beginPath();
        ctx.rect(-w / 2 + pad, pad, imgW, imgH);
        ctx.clip();
        const scale = Math.max(imgW / img.width, imgH / img.height);
        ctx.drawImage(img, -(img.width * scale) / 2, pad + imgH / 2 - (img.height * scale) / 2, img.width * scale, img.height * scale);
        ctx.restore();
        // prendedor
        ctx.fillStyle = "#c08a50";
        ctx.fillRect(-w * 0.055, -w * 0.06, w * 0.11, w * 0.17);
        ctx.restore();
      }
      y0 += lh;
    });
  } else {
    sceneH = 0; // definido abaixo pela árvore

  // árvore
  const treeW = 780;
  const s = treeW / 300;
  const tx = (W - treeW) / 2;
  const ty = top;
  ctx.save();
  ctx.translate(tx, ty);
  ctx.scale(s, s);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "#6b3a1e";
  ctx.beginPath();
  ctx.roundRect(136, 312, 28, 44, 4);
  ctx.fill();
  const pine = ctx.createLinearGradient(0, 0, 300, 380);
  pine.addColorStop(0, "#1f7a4c");
  pine.addColorStop(1, "#0b3d26");
  TREE_PATHS.tiers.forEach((d, i) => {
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.fillStyle = pine;
    ctx.fill(new Path2D(d));
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    ctx.fill(new Path2D(TREE_PATHS.shades[i]));
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.stroke(new Path2D(TREE_PATHS.snow[i]));
  });
  for (const [x, y, w, h, box, ribbon] of GIFTS) {
    ctx.fillStyle = box;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 3);
    ctx.fill();
    ctx.fillStyle = ribbon;
    ctx.fillRect(x + w / 2 - 3, y, 6, h);
    ctx.fillRect(x, y + h / 2 - 3, w, 6);
    ctx.strokeStyle = ribbon;
    ctx.lineWidth = 3;
    for (const dx of [-5, 5]) {
      ctx.beginPath();
      ctx.arc(x + w / 2 + dx, y - 3, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "#f3c969";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.setLineDash([1, 7]);
  for (const d of TREE_PATHS.garlands) ctx.stroke(new Path2D(d));
  ctx.setLineDash([]);
  LIGHTS.forEach(([x, y], i) => {
    ctx.beginPath();
    ctx.fillStyle = LIGHT_COLORS[i % LIGHT_COLORS.length];
    ctx.arc(x, y, 3.6, 0, Math.PI * 2);
    ctx.fill();
  });
  const glow = ctx.createRadialGradient(150, 22, 0, 150, 22, 30);
  glow.addColorStop(0, "rgba(255,243,196,0.9)");
  glow.addColorStop(1, "rgba(243,201,105,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(150, 22, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f3c969";
  ctx.fill(new Path2D(TREE_PATHS.star));
  ctx.restore();

  // bolinhas com fotos
  const layout = layoutFor(images.length);
  const treeH = 380 * s;
  images.forEach((img, i) => {
    const spot = layout.spots[i];
    const d = (layout.size / 100) * treeW;
    const cx = tx + (spot.x / 100) * treeW;
    const cy = ty + (spot.y / 100) * treeH;
    const r = d / 2;
    // ganchinho
    ctx.fillStyle = "#d9a53c";
    ctx.beginPath();
    ctx.roundRect(cx - d * 0.11, cy - r - d * 0.11, d * 0.22, d * 0.16, 6);
    ctx.fill();
    // sombra + foto recortada
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = "#f3c969";
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
    ctx.clip();
    const scale = Math.max(d / img.width, d / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.38, cy - r * 0.45, r * 0.3, r * 0.14, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

    sceneH = treeH;
  }

  // mensagem
  const boxTop = top + sceneH + 30;
  const boxBottom = H - 90;
  const signature = 96;
  let size = 46;
  let lines: string[] = [];
  for (; size >= 26; size -= 2) {
    ctx.font = `600 ${size}px ${sans}`;
    lines = wrap(ctx, message, 900);
    if (lines.length * size * 1.35 + signature + 60 <= boxBottom - boxTop) break;
  }
  const lineH = size * 1.35;
  const blockH = (message ? lines.length * lineH : 0) + signature + 50;
  let y = boxTop + (boxBottom - boxTop - blockH) / 2 + size;
  ctx.fillStyle = "#fff8ec";
  if (message) {
    for (const line of lines) {
      ctx.fillText(line, W / 2, y);
      y += lineH;
    }
  }
  ctx.fillStyle = "rgba(255,248,236,0.65)";
  ctx.font = `700 28px ${sans}`;
  ctx.fillText("COM CARINHO,", W / 2, y + 20);
  ctx.fillStyle = "#f3c969";
  ctx.shadowColor = "rgba(243,201,105,0.5)";
  ctx.shadowBlur = 20;
  ctx.font = `86px ${script}`;
  ctx.fillText(from, W / 2, y + 110);
  ctx.shadowBlur = 0;

  // marca
  ctx.fillStyle = "rgba(255,248,236,0.45)";
  ctx.font = `600 28px ${sans}`;
  ctx.fillText("cartaomagico.shop", W / 2, H - 40);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Falha ao gerar imagem"))), "image/png"),
  );
}
