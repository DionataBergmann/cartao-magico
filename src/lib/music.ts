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

/**
 * Toca a música em loop.
 * A música é um MP3 pronto (gerado por scripts/render-music.py) tocado num <audio> comum:
 * no iPhone isso toca como qualquer música do navegador, inclusive com a chave de silêncio.
 * Se o arquivo não tocar por algum motivo, cai no modo "ao vivo" com Web Audio.
 */
export class Music {
  private audio: HTMLAudioElement | null = null;
  private live: { ctx: AudioContext; master: GainNode; timer: number; next: number } | null = null;

  constructor(
    private song: Song = JINGLE_BELLS,
    private src = song === AULD_LANG_SYNE ? "/musica/ano-novo.mp3" : "/musica/natal.mp3",
  ) {}

  /** Já começa a baixar o arquivo (chamar assim que a página abre). */
  prepare() {
    if (this.audio || typeof window === "undefined") return;
    const audio = new Audio(this.src);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.9;
    audio.setAttribute("playsinline", "");
    this.audio = audio;
  }

  /** Começa a tocar (chamar dentro do toque do usuário). Repetir só tira do mudo. */
  start() {
    if (!this.audio) this.prepare();
    const audio = this.audio!;
    audio.muted = false;
    if (!audio.paused) return;
    void audio.play().catch(() => {
      this.audio = null;
      this.startLive();
    });
  }

  setMuted(muted: boolean) {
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
    this.audio = null;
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
