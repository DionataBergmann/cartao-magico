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

export class Music {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private nextLoopAt = 0;

  constructor(private song: Song = JINGLE_BELLS) {}

  /** Começa a tocar (só uma vez). Chamadas repetidas apenas tiram do mudo. */
  start() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = VOLUME;
      this.master.connect(this.ctx.destination);
    }
    void this.ctx.resume();
    this.setMuted(false);
    if (this.timer !== null) return; // já existe um único agendador rodando
    this.nextLoopAt = this.ctx.currentTime + 0.15;
    const schedule = () => {
      if (!this.ctx) return;
      while (this.nextLoopAt < this.ctx.currentTime + 2) {
        this.nextLoopAt = this.scheduleLoop(this.nextLoopAt);
      }
    };
    schedule();
    this.timer = window.setInterval(schedule, 500);
  }

  /** Mudo de verdade: a música segue a mesma, só o volume vai a zero. */
  setMuted(muted: boolean) {
    if (!this.ctx || !this.master) return;
    const g = this.master.gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(muted ? 0 : VOLUME, now + 0.15);
  }

  /** Para tudo (ao sair da página). */
  stop() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
  }

  private scheduleLoop(t0: number): number {
    const { melody, bass, pickup, beat } = this.song;
    let t = t0;
    for (const [note, beats] of melody) {
      if (note) this.bell(N[note], t, Math.max(beats * beat, 0.6), 1);
      t += beats * beat;
    }
    bass.forEach((note, i) => this.bell(N[note], t0 + (pickup + i * 4) * beat, 4 * beat, 0.35));
    return t;
  }

  private bell(freq: number, when: number, dur: number, vol: number) {
    const ctx = this.ctx!;
    if (!this.master) return;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(vol, when + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.4);
    env.connect(this.master);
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
}
