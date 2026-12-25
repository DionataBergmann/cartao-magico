// Cada data comemorativa é um tema. O cartão guarda o tema; cartões antigos sem tema são de Natal.

export type ThemeId = "natal" | "ano-novo";

export type Theme = {
  id: ThemeId;
  /** página de criação */
  path: string;
  maxPhotos: number;
  emoji: string;
  /** título grande no cartão aberto */
  title: string;
  /** nome da ocasião, usado em frases ("um cartão de ___") */
  occasion: string;
  defaultMessage: string;
  /** frase do botão de abrir */
  openLabel: string;
  closedIcon: string;
  hint: string;
};

export const THEMES: Record<ThemeId, Theme> = {
  natal: {
    id: "natal",
    path: "/",
    maxPhotos: 5,
    emoji: "🎄",
    title: "Feliz Natal",
    occasion: "Natal",
    defaultMessage:
      "Que este Natal traga paz, saúde e muita união para todos nós. Obrigado por cada momento juntos neste ano! Feliz Natal e um próspero Ano Novo! ❤️",
    openLabel: "Toque para abrir ✨",
    closedIcon: "🎁",
    hint: "👆 Toque nas bolinhas para ver as fotos",
  },
  "ano-novo": {
    id: "ano-novo",
    path: "/ano-novo",
    maxPhotos: 10,
    emoji: "🎆",
    title: "Feliz 2027",
    occasion: "Ano Novo",
    defaultMessage:
      "Obrigado por cada momento que vivemos juntos em 2026. Que 2027 venha com muita saúde, amor, alegria e ainda mais motivos pra gente comemorar! 🥂",
    openLabel: "Toque para estourar 🎉",
    closedIcon: "🥂",
    hint: "👆 Toque nas fotos para ver maior",
  },
};

export function themeOf(id: unknown): Theme {
  return id === "ano-novo" ? THEMES["ano-novo"] : THEMES.natal;
}
