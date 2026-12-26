// Músicas de domínio público tocadas com sininhos sintetizados no navegador.
// Não precisa de arquivo de áudio.
//  - "Jingle Bells" (James Lord Pierpont, 1857)
//  - "Auld Lang Syne" (melodia tradicional escocesa)

const N: Record<string, number> = {
  G3: 196.0, A3: 220.0, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, C5: 523.25,
  C3: 130.81, F3: 174.61,
};

type Note = [string | null, number];
export type Song = {
  melody: Note[];
  /** um acorde grave por compasso de 4 tempos */
  bass: string[];
  /** tempos antes do primeiro compasso (anacruse) */
  pickup: number;
  beat: number;
};

const JB_A: Note[] = [
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["G4", 1], ["C4", 1.5], ["D4", 0.5], ["E4", 4],
  ["F4", 1], ["F4", 1], ["F4", 1.5], ["F4", 0.5],
  ["F4", 1], ["E4", 1], ["E4", 1], ["E4", 0.5], ["E4", 0.5],
];
export const JINGLE_BELLS: Song = {
  melody: [
    ...JB_A,
    ["E4", 1], ["D4", 1], ["D4", 1], ["E4", 1], ["D4", 2], ["G4", 2],
    ...JB_A,
    ["G4", 1], ["G4", 1], ["F4", 1], ["D4", 1], ["C4", 4],
    [null, 2],
  ],
  bass: ["C3", "C3", "C3", "C3", "F3", "C3", "G3", "G3", "C3", "C3", "C3", "C3", "F3", "C3", "G3", "C3"],
  pickup: 0,
  beat: 0.3,
};

const ALS_VERSE_END: Note[] = [["D4", 1.5], ["C4", 0.5], ["D4", 1], ["E4", 0.5], ["D4", 0.5], ["C4", 1.5], ["A3", 0.5], ["A3", 1], ["G3", 1]];
export const AULD_LANG_SYNE: Song = {
  melody: [
    ["G3", 1],
    ["C4", 1.5], ["C4", 0.5], ["C4", 1], ["E4", 1],
    ["D4", 1.5], ["C4", 0.5], ["D4", 1], ["E4", 0.5], ["D4", 0.5],
    ["C4", 1.5], ["C4", 0.5], ["E4", 1], ["G4", 1],
    ["A4", 3], ["A4", 1],
    ["G4", 1.5], ["E4", 0.5], ["E4", 1], ["C4", 1],
    ...ALS_VERSE_END,
    ["C4", 3], ["A4", 1],
    ["G4", 1.5], ["E4", 0.5], ["E4", 1], ["C4", 1],
    ["D4", 1.5], ["C4", 0.5], ["D4", 1], ["A4", 1],
    ["G4", 1.5], ["E4", 0.5], ["E4", 1], ["G4", 1],
    ["A4", 3], ["C5", 1],
    ["G4", 1.5], ["E4", 0.5], ["E4", 1], ["C4", 1],
    ...ALS_VERSE_END,
    ["C4", 4],
    [null, 3],
  ],
  bass: ["C3", "G3", "C3", "F3", "C3", "G3", "F3", "C3", "C3", "G3", "C3", "F3", "C3", "G3", "F3", "C3"],
  pickup: 1,
  beat: 0.36,
};

const VOLUME = 0.22;
const SAMPLE_RATE = 22050;

type AnyCtx = BaseAudioContext;

function bell(ctx: AnyCtx, dest: AudioNode, freq: number, when: number, dur: number, vol: number) {
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, when);
  env.gain.exponentialRampToValueAtTime(vol, when + 0.01);
  env.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.4);
  env.connect(dest);
  // parciais de sino
  [
    [1, 1],
    [2, 0.35],
    [3.01, 0.12],
    [4.2, 0.06],
  ].forEach(([mult, amp]) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq * mult;
    g.gain.value = amp;
    osc.connect(g).connect(env);
    osc.start(when);
    osc.stop(when + dur + 0.5);
  });
}

/** Agenda uma volta inteira da música a partir de t0 e devolve quando ela termina. */
function scheduleSong(ctx: AnyCtx, dest: AudioNode, song: Song, t0: number): number {
  const { melody, bass, pickup, beat } = song;
  let t = t0;
  for (const [note, beats] of melody) {
    if (note) bell(ctx, dest, N[note], t, Math.max(beats * beat, 0.6), 1);
    t += beats * beat;
  }
  bass.forEach((note, i) => bell(ctx, dest, N[note], t0 + (pickup + i * 4) * beat, 4 * beat, 0.35));
  return t;
}

function songLength(song: Song): number {
  return song.melody.reduce((t, [, b]) => t + b * song.beat, 0);
}

/** Converte o áudio renderizado num arquivo WAV (16 bits, mono). */
function toWav(buffer: AudioBuffer): Blob {
  const data = buffer.getChannelData(0);
  const bytes = new ArrayBuffer(44 + data.length * 2);
  const v = new DataView(bytes);
  const str = (o: number, t: string) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + data.length * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, buffer.sampleRate, true);
  v.setUint32(28, buffer.sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, data.length * 2, true);
  for (let i = 0; i < data.length; i++) {
    const x = Math.max(-1, Math.min(1, data[i] * VOLUME * 1.8));
    v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true);
  }
  return new Blob([bytes], { type: "audio/wav" });
}

/**
 * Toca a música em loop.
 * No iPhone, áudio gerado ao vivo (Web Audio) fica mudo com a chave de silêncio ligada e às vezes
 * nem começa. Por isso a música é pré-renderizada num arquivo WAV e tocada num <audio> comum,
 * que funciona como qualquer vídeo/música do navegador. Se o pré-render não estiver pronto,
 * cai no modo ao vivo.
 */
export class Music {
  private audio: HTMLAudioElement | null = null;
  private url: string | null = null;
  private live: { ctx: AudioContext; master: GainNode; timer: number; next: number } | null = null;
  private muted = false;

  constructor(private song: Song = JINGLE_BELLS) {}

  /** Gera o arquivo de áudio em segundo plano (chamar assim que a página abre). */
  async prepare() {
    if (this.audio || typeof window === "undefined") return;
    try {
      const Offline =
        window.OfflineAudioContext ||
        (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
      const len = songLength(this.song);
      const ctx = new Offline(1, Math.ceil((len + 0.2) * SAMPLE_RATE), SAMPLE_RATE);
      scheduleSong(ctx, ctx.destination, this.song, 0.05);
      const rendered = await ctx.startRendering();
      this.url = URL.createObjectURL(toWav(rendered));
      const audio = new Audio(this.url);
      audio.loop = true;
      audio.preload = "auto";
      audio.setAttribute("playsinline", "");
      audio.muted = this.muted;
      this.audio = audio;
    } catch {
      /* sem pré-render: usa o modo ao vivo */
    }
  }

  /** Começa a tocar (chamar dentro do toque do usuário). Repetir só tira do mudo. */
  start() {
    this.muted = false;
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = "playback";
    if (this.audio) {
      this.audio.muted = false;
      void this.audio.play().catch(() => this.startLive());
      return;
    }
    this.startLive();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.audio) this.audio.muted = muted;
    if (this.live) {
      const g = this.live.master.gain;
      const now = this.live.ctx.currentTime;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(muted ? 0 : VOLUME, now + 0.15);
    }
  }

  stop() {
    this.audio?.pause();
    if (this.url) URL.revokeObjectURL(this.url);
    this.audio = null;
    this.url = null;
    if (this.live) {
      window.clearInterval(this.live.timer);
      void this.live.ctx.close();
      this.live = null;
    }
  }

  private startLive() {
    if (this.live) {
      void this.live.ctx.resume();
      this.setMuted(false);
      return;
    }
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = VOLUME;
    master.connect(ctx.destination);
    void ctx.resume();
    const live = { ctx, master, timer: 0, next: ctx.currentTime + 0.15 };
    const schedule = () => {
      while (live.next < ctx.currentTime + 2) live.next = scheduleSong(ctx, master, this.song, live.next);
    };
    schedule();
    live.timer = window.setInterval(schedule, 500);
    this.live = live;
  }
}
