import "server-only";
import { put, head, list, del } from "@vercel/blob";
import { randomBytes } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export type Card = {
  id: string;
  from: string;
  to?: string;
  message: string;
  photos: string[];
  createdAt: number;
};

/** Dias que o cartão e as fotos ficam guardados. */
export const RETENTION_DAYS = 30;

const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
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
  if (useBlob) {
    const blob = await put(`cards/${id}/foto-${index}.${ext}`, data, {
      access: "public",
      contentType,
      addRandomSuffix: true,
      cacheControlMaxAge: 60 * 60 * 24 * 30,
    });
    return blob.url;
  }
  const dir = path.join(LOCAL_DIR, id);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, `foto-${index}.${ext}`), data);
  return `/api/local-photo/${id}/foto-${index}.${ext}`;
}

export async function saveCard(card: Card): Promise<void> {
  const json = JSON.stringify(card);
  if (useBlob) {
    await put(`cards/${card.id}/card.json`, json, {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      cacheControlMaxAge: 60,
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
      const meta = await head(`cards/${id}/card.json`);
      const res = await fetch(meta.url, { cache: "no-store" });
      if (!res.ok) return null;
      card = (await res.json()) as Card;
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

export async function readLocalPhoto(id: string, file: string): Promise<Buffer | null> {
  if (useBlob || !isValidId(id) || !/^foto-\d\.(jpg|png|webp)$/.test(file)) return null;
  try {
    return await fs.readFile(path.join(LOCAL_DIR, id, file));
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
