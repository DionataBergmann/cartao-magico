import { cleanupOld } from "@/lib/storage";

// Chamado pelo Cron da Vercel (ver vercel.json) uma vez por dia.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const removed = await cleanupOld();
  return Response.json({ removed });
}
