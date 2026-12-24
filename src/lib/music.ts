// "Jingle Bells" (James Lord Pierpont, 1857 — domínio público), tocado com
// sininhos sintetizados no navegador. Não precisa de arquivo de áudio.

const N: Record<string, number> = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0,
  C3: 130.81, F3: 174.61, G3: 196.0,
};

type Note = [string | null, number];

const A: Note[] = [
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["G4", 1], ["C4", 1.5], ["D4", 0.5], ["E4", 4],
  ["F4", 1], ["F4", 1], ["F4", 1.5], ["F4", 0.5],
  ["F4", 1], ["E4", 1], ["E4", 1], ["E4", 0.5], ["E4", 0.5],
];
const END1: Note[] = [["E4", 1], ["D4", 1], ["D4", 1], ["E4", 1], ["D4", 2], ["G4", 2]];
const END2: Note[] = [["G4", 1], ["G4", 1], ["F4", 1], ["D4", 1], ["C4", 4]];
const MELODY: Note[] = [...A, ...END1, ...A, ...END2, [null, 2]];

// Baixo simples, um acorde por compasso (4 tempos).
const BASS = ["C3", "C3", "C3", "C3", "F3", "C3", "G3", "G3", "C3", "C3", "C3", "C3", "F3", "C3", "G3", "C3"];

const BEAT = 0.3; // segundos por tempo
const VOLUME = 0.22;

export class JingleBells {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private nextLoopAt = 0;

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
    let t = t0;
    for (const [note, beats] of MELODY) {
      if (note) this.bell(N[note], t, Math.max(beats * BEAT, 0.6), 1);
      t += beats * BEAT;
    }
    BASS.forEach((note, i) => this.bell(N[note], t0 + i * 4 * BEAT, 4 * BEAT, 0.35));
    return t;
  }

  private bell(freq: number, when: number, dur: number, vol: number) {
    const ctx = this.ctx!;
    if (!this.master) return;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(vol, when + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.4);
    env.connect(this.master!);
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
