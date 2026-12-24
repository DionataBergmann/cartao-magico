import { readPhoto } from "@/lib/storage";

// Serve as fotos do cartão (o Blob é privado). Só funciona com o ID aleatório do cartão.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; file: string }> },
) {
  const { id, file } = await params;
  const photo = await readPhoto(id, file);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(photo.body, {
    headers: {
      "Content-Type": photo.type,
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
      "X-Robots-Tag": "noindex",
    },
  });
}
