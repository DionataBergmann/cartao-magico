// Disposição das fotos no céu do cartão de Ano Novo (em % de uma área 300x400).
// Fileiras alternadas, simétricas, com um leve deslocamento pra parecer fogos espalhados.

const ROWS: Record<number, number[]> = {
  1: [1],
  2: [2],
  3: [1, 2],
  4: [2, 2],
  5: [2, 1, 2],
  6: [3, 3],
  7: [2, 3, 2],
  8: [3, 2, 3],
  9: [3, 3, 3],
  10: [3, 4, 3],
};

export type SkySpot = { x: number; y: number };

export function skyLayout(count: number): { size: number; spots: SkySpot[] } {
  const n = Math.min(Math.max(count, 1), 10);
  const rows = ROWS[n];
  const widest = Math.max(...rows);
  const size = widest === 1 ? (n === 1 ? 50 : 34) : widest === 2 ? 36 : widest === 3 ? 27 : 19;
  const top = 18;
  const bottom = 78;
  const spots: SkySpot[] = [];
  rows.forEach((count, r) => {
    const y = rows.length === 1 ? 46 : top + ((bottom - top) * r) / (rows.length - 1);
    for (let c = 0; c < count; c++) {
      const x = ((c + 1) * 100) / (count + 1);
      // pequeno deslocamento determinístico (sobe e desce alternado)
      const dy = count > 1 ? (c % 2 === 0 ? -2.5 : 2.5) : 0;
      spots.push({ x, y: y + dy });
    }
  });
  return { size, spots };
}

export const FIREWORK_COLORS = ["#ffd56b", "#ff7eb6", "#7fd3ff", "#b6ff8a", "#ffffff", "#c9a7ff"];
