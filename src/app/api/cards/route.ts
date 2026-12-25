import { newId, saveCard, savePhoto, type Card } from "@/lib/storage";
import { themeOf } from "@/lib/themes";

const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function cleanMessage(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const theme = themeOf(body.theme);
  const from = clean(body.from, 40);
  const to = clean(body.to, 40);
  const message = cleanMessage(body.message, 400);
  const photos = Array.isArray(body.photos) ? body.photos.slice(0, theme.maxPhotos) : [];

  if (!from) return Response.json({ error: "Diga de quem é o cartão." }, { status: 400 });
  if (photos.length === 0) {
    return Response.json({ error: "Adicione pelo menos uma foto." }, { status: 400 });
  }

  const decoded: { data: Buffer; type: string }[] = [];
  for (const photo of photos) {
    const match = typeof photo === "string" && photo.match(/^data:(image\/[a-z]+);base64,(.+)$/);
    if (!match || !ALLOWED.includes(match[1])) {
      return Response.json({ error: "Formato de foto não suportado." }, { status: 400 });
    }
    const data = Buffer.from(match[2], "base64");
    if (data.length > MAX_PHOTO_BYTES) {
      return Response.json({ error: "Uma das fotos ficou grande demais." }, { status: 413 });
    }
    decoded.push({ data, type: match[1] });
  }

  try {
    const id = newId();
    const urls = await Promise.all(decoded.map((p, i) => savePhoto(id, i, p.data, p.type)));
    const card: Card = {
      id,
      ...(theme.id !== "natal" ? { theme: theme.id } : {}),
      from,
      ...(to ? { to } : {}),
      message,
      photos: urls,
      createdAt: Date.now(),
    };
    await saveCard(card);
    return Response.json({ id });
  } catch (err) {
    console.error("Erro ao salvar cartão", err);
    return Response.json({ error: "Não conseguimos salvar agora. Tente de novo." }, { status: 500 });
  }
}
