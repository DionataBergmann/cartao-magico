// Desenho da árvore compartilhado entre a página (SVG) e a imagem de lembrança (canvas).
// Coordenadas no espaço 300x380.

export type Spot = { x: number; y: number };

/** Posição (em % da árvore) de cada bolinha com foto, conforme a quantidade de fotos. */
export const LAYOUTS: Record<number, { size: number; spots: Spot[] }> = {
  1: { size: 40, spots: [{ x: 50, y: 56 }] },
  2: { size: 31, spots: [{ x: 38, y: 46 }, { x: 62, y: 70 }] },
  3: { size: 28, spots: [{ x: 50, y: 30 }, { x: 34, y: 58 }, { x: 66, y: 69 }] },
  4: { size: 24, spots: [{ x: 50, y: 27 }, { x: 34, y: 50 }, { x: 66, y: 52 }, { x: 50, y: 76 }] },
  5: { size: 22, spots: [{ x: 50, y: 25 }, { x: 36, y: 48 }, { x: 64, y: 49 }, { x: 31, y: 72 }, { x: 69, y: 73 }] },
};

export function layoutFor(count: number) {
  return LAYOUTS[Math.min(Math.max(count, 1), 5)];
}

export const TREE_PATHS = {
  tiers: [
    "M150 140 L22 326 Q150 342 278 326 Z",
    "M150 74 L44 216 Q150 232 256 216 Z",
    "M150 26 L80 134 Q150 148 220 134 Z",
  ],
  garlands: ["M98 110 Q150 132 204 104", "M66 190 Q150 222 236 182", "M44 290 Q150 326 258 280"],
  star: "M150 2 L156 17 L172 18 L159 28 L164 44 L150 35 L136 44 L141 28 L128 18 L144 17 Z",
};

export const LIGHTS: [number, number][] = [
  [118, 80], [178, 95], [140, 118], [96, 160], [205, 150], [160, 185], [70, 210], [230, 205],
  [120, 230], [190, 250], [60, 285], [245, 280], [150, 300], [100, 315], [210, 318], [170, 140],
];

export const LIGHT_COLORS = ["#ffd56b", "#ff6b6b", "#7fd3ff", "#b6ff8a", "#ffffff"];
