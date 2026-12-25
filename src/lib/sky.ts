// Cartão de Ano Novo: cores dos fogos e disposição do varal de polaroids.

export const FIREWORK_COLORS = ["#ffd56b", "#ff7eb6", "#7fd3ff", "#b6ff8a", "#ffffff", "#c9a7ff"];

// ---------- Varal de polaroids ----------
// Cada varal é um fio de luzinhas curvado (catenária simplificada) com até 3 fotos.
// Unidades: % da largura do cartão.

export const WIRE_TOP = 6;
export const WIRE_SAG = 9;

export function wireY(x: number): number {
  const t = x / 100;
  return WIRE_TOP + WIRE_SAG * 4 * t * (1 - t);
}

/** Divide as fotos em varais (no máximo 3 por varal, equilibrado). */
export function clotheslines(count: number, maxPerLine = 3): number[] {
  const n = Math.min(Math.max(count, 1), 10);
  const lines = Math.ceil(n / maxPerLine);
  const base = Math.floor(n / lines);
  const extra = n % lines;
  return Array.from({ length: lines }, (_, i) => base + (i < extra ? 1 : 0));
}

export function polaroidWidth(perLine: number): number {
  return perLine === 1 ? 46 : perLine === 2 ? 36 : perLine === 3 ? 28 : 21;
}

/** Altura do varal (em % da largura): fio + polaroid + folga. */
export function lineHeight(perLine: number): number {
  return WIRE_TOP + WIRE_SAG + polaroidWidth(perLine) * 1.42 + 8;
}

const PEGS: Record<number, number[]> = { 1: [50], 2: [27, 73], 3: [18, 50, 82], 4: [13.5, 37.8, 62.2, 86.5] };
export function pegX(i: number, perLine: number): number {
  return PEGS[perLine][i];
}

export const PEG_ROTATIONS = [-5, 4, -3, 5, -4, 3];
