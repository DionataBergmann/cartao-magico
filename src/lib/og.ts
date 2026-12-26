import "server-only";
import sharp from "sharp";

/**
 * O WhatsApp ignora a prévia quando a imagem passa de ~300 KB.
 * As imagens geradas em PNG ficam perto disso; em JPEG ficam ~50–90 KB.
 */
export async function asJpeg(png: Response, maxAge = 60 * 60 * 24 * 7): Promise<Response> {
  const input = Buffer.from(await png.arrayBuffer());
  const jpeg = await sharp(input).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": `public, max-age=${maxAge}, s-maxage=${maxAge}`,
    },
  });
}
