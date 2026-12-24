// Desenho da árvore compartilhado entre a página (SVG) e a imagem de lembrança (canvas).
// Coordenadas no espaço 300x380.

export type Spot = { x: number; y: number };

/** Posição (em % da árvore) de cada bolinha com foto, conforme a quantidade de fotos. */
export const LAYOUTS: Record<number, { size: number; spots: Spot[] }> = {
  1: { size: 40, spots: [{ x: 50, y: 56 }] },
  2: { size: 28, spots: [{ x: 33, y: 58 }, { x: 67, y: 58 }] },
  3: { size: 26, spots: [{ x: 50, y: 31 }, { x: 33, y: 63 }, { x: 67, y: 63 }] },
  4: { size: 23, spots: [{ x: 36, y: 40 }, { x: 64, y: 40 }, { x: 32, y: 68 }, { x: 68, y: 68 }] },
  5: { size: 22, spots: [{ x: 50, y: 25 }, { x: 36, y: 48 }, { x: 64, y: 49 }, { x: 31, y: 72 }, { x: 69, y: 73 }] },
};

export function layoutFor(count: number) {
  return LAYOUTS[Math.min(Math.max(count, 1), 5)];
}

/** Camada de galhos: triângulo com a borda de baixo ondulada (ponto, base, meia largura, nº de ondas). */
function tier(topY: number, bottomY: number, half: number, waves: number) {
  const left = 150 - half;
  const step = (half * 2) / waves;
  let d = `M150 ${topY} L${left} ${bottomY}`;
  for (let i = 0; i < waves; i++) {
    const x0 = left + i * step;
    d += ` Q${x0 + step / 2} ${bottomY + 14} ${x0 + step} ${bottomY}`;
  }
  return `${d} Z`;
}

/** Borda de neve acompanhando as ondas de baixo de cada camada. */
function snowEdge(bottomY: number, half: number, waves: number) {
  const left = 150 - half;
  const step = (half * 2) / waves;
  let d = `M${left} ${bottomY}`;
  for (let i = 0; i < waves; i++) {
    const x0 = left + i * step;
    d += ` Q${x0 + step / 2} ${bottomY + 14} ${x0 + step} ${bottomY}`;
  }
  return d;
}

const TIERS: [number, number, number, number][] = [
  // topo, base, meia largura, ondas (de baixo pra cima)
  [150, 318, 132, 7],
  [96, 240, 108, 6],
  [56, 168, 84, 5],
  [26, 104, 58, 4],
];

export const TREE_PATHS = {
  tiers: TIERS.map(([t, b, h, w]) => tier(t, b, h, w)),
  /** metade esquerda de cada camada, mais clara, pra dar volume */
  shades: TIERS.map(([t, b, h]) => `M150 ${t} L${150 - h} ${b} Q${150 - h / 2} ${b + 10} 150 ${b + 4} Z`),
  snow: TIERS.map(([, b, h, w]) => snowEdge(b, h, w)),
  garlands: ["M104 92 Q150 110 196 88", "M76 156 Q150 182 224 150", "M54 228 Q150 258 246 222", "M32 300 Q150 334 268 296"],
  star: "M150 2 L156 17 L172 18 L159 28 L164 44 L150 35 L136 44 L141 28 L128 18 L144 17 Z",
};

/** Presentes embaixo da árvore: x, y, largura, altura, cor da caixa, cor da fita */
export const GIFTS: [number, number, number, number, string, string][] = [
  [62, 336, 50, 36, "#c81d2e", "#f3c969"],
  [188, 330, 56, 42, "#f3c969", "#c81d2e"],
  [240, 348, 34, 24, "#2a7fd1", "#ffffff"],
  [28, 352, 30, 20, "#8c2bd9", "#f3c969"],
];

export const LIGHTS: [number, number][] = [
  [124, 76], [176, 70], [150, 96], [100, 140], [204, 132], [168, 160], [80, 200], [226, 196],
  [124, 212], [186, 230], [56, 276], [246, 270], [150, 288], [100, 300], [210, 306], [136, 150],
  [116, 252], [176, 120],
];

export const LIGHT_COLORS = ["#ffd56b", "#ff6b6b", "#7fd3ff", "#b6ff8a", "#ffffff"];
