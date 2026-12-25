"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { track } from "@vercel/analytics";
import { THEMES, type ThemeId } from "@/lib/themes";

type Photo = { id: string; dataUrl: string };

async function fitPayload(list: string[]): Promise<string[]> {
  const total = list.reduce((n, d) => n + d.length, 0);
  return total > MAX_PAYLOAD ? Promise.all(list.map(shrink)) : list;
}

/** Rascunho guardado só neste aparelho, pra quem criou poder voltar e editar. */
const draftKey = (theme: ThemeId) => (theme === "natal" ? "cartao-magico:rascunho" : `cartao-magico:rascunho:${theme}`);
type Draft = { from: string; to: string; message: string; photos: string[] };

/** Reduz uma foto já comprimida (usado quando o total passaria do limite de envio). */
async function shrink(dataUrl: string): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = dataUrl;
  });
  const scale = Math.min(1, 900 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.68);
}

// O servidor aceita até ~4,5 MB por envio; deixamos folga.
const MAX_PAYLOAD = 3_800_000;

async function compress(file: File, maxSide = 1280, quality = 0.8): Promise<string> {
  let source: ImageBitmap | HTMLImageElement;
  try {
    source = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    source = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }
  const scale = Math.min(1, maxSide / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(source.width * scale);
  canvas.height = Math.round(source.height * scale);
  canvas.getContext("2d")!.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

export default function CreateForm({ theme: themeId = "natal" }: { theme?: ThemeId }) {
  const theme = THEMES[themeId];
  const MAX_PHOTOS = theme.maxPhotos;
  const DRAFT_KEY = draftKey(themeId);
  // com muitas fotos, comprime um pouco mais pra caber no envio
  const [maxSide, quality] = MAX_PHOTOS > 5 ? [1080, 0.75] : [1280, 0.8];
  const router = useRouter();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [message, setMessage] = useState(theme.defaultMessage);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Voltando de "Editar cartão": preenche com o que a pessoa tinha feito
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("editar")) return;
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw) as Draft;
      /* eslint-disable react-hooks/set-state-in-effect */
      setFrom(d.from);
      setTo(d.to);
      setMessage(d.message);
      setPhotos(d.photos.map((dataUrl) => ({ id: crypto.randomUUID(), dataUrl })));
      /* eslint-enable react-hooks/set-state-in-effect */
    } catch {
      /* sem rascunho */
    }
  }, [DRAFT_KEY]);

  async function onFiles(list: FileList | null) {
    if (!list?.length) return;
    setError("");
    setLoadingPhotos(true);
    const room = MAX_PHOTOS - photos.length;
    const files = Array.from(list).slice(0, room);
    try {
      const added = await Promise.all(
        files.map(async (f) => ({ id: crypto.randomUUID(), dataUrl: await compress(f, maxSide, quality) })),
      );
      setPhotos((p) => [...p, ...added].slice(0, MAX_PHOTOS));
      if (list.length > room) setError(`Dá pra colocar até ${MAX_PHOTOS} fotos.`);
    } catch {
      setError("Não conseguimos ler uma das fotos. Tente outra.");
    } finally {
      setLoadingPhotos(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!from.trim()) return setError("Coloque de quem é o cartão (ex: Família Silva).");
    if (!photos.length) return setError("Adicione pelo menos uma foto.");
    setSending(true);
    try {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: themeId, from, to, message, photos: await fitPayload(photos.map((p) => p.dataUrl)) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.id) throw new Error(data.error || "Erro ao criar o cartão.");
      try {
        const draft: Draft = { from, to, message, photos: photos.map((p) => p.dataUrl) };
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      } catch {
        /* armazenamento cheio ou bloqueado: só não dá pra editar depois */
      }
      track("cartao_criado", { fotos: photos.length, tema: themeId });
      router.push(`/c/${data.id}?criado=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar o cartão.");
      setSending(false);
    }
  }

  const input =
    "w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-base text-cream placeholder:text-cream/45 outline-none focus:border-gold/70 focus:bg-white/15";

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-3xl border border-white/10 bg-black/25 p-5 shadow-2xl backdrop-blur-md sm:p-7">
      <div>
        <label className="mb-1.5 block text-sm font-bold text-gold">De quem é o cartão? *</label>
        <input className={input} value={from} onChange={(e) => setFrom(e.target.value)} maxLength={40} placeholder="Ex: Família Silva" />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-bold text-gold">Para quem? (opcional)</label>
        <input className={input} value={to} onChange={(e) => setTo(e.target.value)} maxLength={40} placeholder="Ex: Vó Maria, Tia Rose, Família toda" />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-bold text-gold">Fotos * <span className="font-normal text-cream/60">(até {MAX_PHOTOS})</span></label>
        <div className="grid grid-cols-3 gap-2.5">
          {photos.map((p, i) => (
            <div key={p.id} className="relative aspect-square overflow-hidden rounded-xl border border-white/15">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.dataUrl} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setPhotos((list) => list.filter((x) => x.id !== p.id))}
                className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-black/70 text-sm text-white"
                aria-label="Remover foto"
              >
                ✕
              </button>
            </div>
          ))}
          {photos.length < MAX_PHOTOS && (
            <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-gold/50 bg-white/5 text-center text-sm text-cream/80 hover:bg-white/10">
              <span>
                <span className="block text-3xl">{loadingPhotos ? "⏳" : "📷"}</span>
                {loadingPhotos ? "Carregando…" : "Adicionar"}
              </span>
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { void onFiles(e.target.files); e.target.value = ""; }} />
            </label>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-bold text-gold">Mensagem</label>
        <textarea className={`${input} min-h-32 resize-y`} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={400} />
        <p className="mt-1 text-right text-xs text-cream/50">{message.length}/400</p>
      </div>

      {error && <p className="rounded-xl bg-red-950/60 px-4 py-3 text-sm text-red-100">{error}</p>}

      <button
        type="submit"
        disabled={sending || loadingPhotos}
        className="btn-gold w-full rounded-2xl px-6 py-4 text-lg font-extrabold shadow-lg disabled:opacity-60"
      >
        {sending ? "Criando seu cartão… ✨" : `Criar meu cartão ${theme.id === "natal" ? "🎁" : "🎆"}`}
      </button>

      <p className="text-center text-xs leading-relaxed text-cream/55">
        🔒 Só quem tiver o link consegue ver o cartão. As fotos são apagadas automaticamente depois de 30 dias.
      </p>
    </form>
  );
}
