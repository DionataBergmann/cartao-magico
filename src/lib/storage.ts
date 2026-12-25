import "server-only";
import { put, get, list, del } from "@vercel/blob";
import { randomBytes } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export type Card = {
  id: string;
  /** "natal" (padrão, cartões antigos não têm) ou "ano-novo" */
  theme?: "natal" | "ano-novo";
  from: string;
  to?: string;
  message: string;
  photos: string[];
  createdAt: number;
};

/** Dias que o cartão e as fotos ficam guardados. */
export const RETENTION_DAYS = 30;

// Na Vercel, o Blob conectado ao projeto define BLOB_READ_WRITE_TOKEN (ou BLOB_STORE_ID com OIDC).
// O store é privado: nada fica acessível por URL pública, tudo passa por /api/foto.
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const ACCESS = "private" as const;
const LOCAL_DIR = path.join(process.cwd(), ".data", "cards");

/** ID aleatório e difícil de adivinhar (12 caracteres url-safe). */
export function newId(): string {
  return randomBytes(9).toString("base64url");
}

export function isValidId(id: string): boolean {
  return /^[A-Za-z0-9_-]{12}$/.test(id);
}

export async function savePhoto(
  id: string,
  index: number,
  data: Buffer,
  contentType: string,
): Promise<string> {
  const ext = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const file = `foto-${index}.${ext}`;
  if (useBlob) {
    await put(`cards/${id}/${file}`, data, { access: ACCESS, contentType, addRandomSuffix: false });
  } else {
    const dir = path.join(LOCAL_DIR, id);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, file), data);
  }
  return `/api/foto/${id}/${file}`;
}

export async function saveCard(card: Card): Promise<void> {
  const json = JSON.stringify(card);
  if (useBlob) {
    await put(`cards/${card.id}/card.json`, json, {
      access: ACCESS,
      contentType: "application/json",
      addRandomSuffix: false,
    });
    return;
  }
  const dir = path.join(LOCAL_DIR, card.id);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, "card.json"), json);
}

export async function getCard(id: string): Promise<Card | null> {
  if (!isValidId(id)) return null;
  try {
    let card: Card;
    if (useBlob) {
      const res = await get(`cards/${id}/card.json`, { access: ACCESS });
      if (!res || res.statusCode !== 200) return null;
      card = JSON.parse(await new Response(res.stream).text()) as Card;
    } else {
      const raw = await fs.readFile(path.join(LOCAL_DIR, id, "card.json"), "utf8");
      card = JSON.parse(raw) as Card;
    }
    if (Date.now() - card.createdAt > RETENTION_DAYS * 864e5) return null;
    return card;
  } catch {
    return null;
  }
}

export async function readPhoto(
  id: string,
  file: string,
): Promise<{ body: ReadableStream<Uint8Array>; type: string } | null> {
  if (!isValidId(id) || !/^foto-\d{1,2}\.(jpg|png|webp)$/.test(file)) return null;
  const type = file.endsWith(".png") ? "image/png" : file.endsWith(".webp") ? "image/webp" : "image/jpeg";
  try {
    if (useBlob) {
      const res = await get(`cards/${id}/${file}`, { access: ACCESS });
      if (!res || res.statusCode !== 200) return null;
      return { body: res.stream, type };
    }
    const bytes = new Uint8Array(await fs.readFile(path.join(LOCAL_DIR, id, file)));
    return { body: new Blob([bytes]).stream(), type };
  } catch {
    return null;
  }
}

/** Apaga tudo que passou do prazo de retenção. Retorna quantos arquivos apagou. */
export async function cleanupOld(): Promise<number> {
  const cutoff = Date.now() - RETENTION_DAYS * 864e5;
  let removed = 0;
  if (useBlob) {
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: "cards/", cursor, limit: 1000 });
      const old = page.blobs.filter((b) => b.uploadedAt.getTime() < cutoff).map((b) => b.url);
      if (old.length) {
        await del(old);
        removed += old.length;
      }
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return removed;
  }
  try {
    for (const id of await fs.readdir(LOCAL_DIR)) {
      const stat = await fs.stat(path.join(LOCAL_DIR, id));
      if (stat.mtimeMs < cutoff) {
        await fs.rm(path.join(LOCAL_DIR, id), { recursive: true, force: true });
        removed++;
      }
    }
  } catch {
    /* pasta ainda não existe */
  }
  return removed;
}
