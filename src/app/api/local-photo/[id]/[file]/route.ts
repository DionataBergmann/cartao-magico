import { readLocalPhoto } from "@/lib/storage";

// Só usado em desenvolvimento, quando não há Vercel Blob configurado.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; file: string }> },
) {
  const { id, file } = await params;
  const data = await readLocalPhoto(id, file);
  if (!data) return new Response("Not found", { status: 404 });
  const type = file.endsWith(".png") ? "image/png" : file.endsWith(".webp") ? "image/webp" : "image/jpeg";
  return new Response(new Uint8Array(data), { headers: { "Content-Type": type } });
}
