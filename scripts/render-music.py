"""Gera as músicas do site (sininhos) como MP3 em public/musica/.

Músicas de domínio público: "Jingle Bells" (1857) e "Auld Lang Syne" (tradicional).
Uso: python3 scripts/render-music.py   (precisa de numpy e ffmpeg)
"""
import subprocess, wave
import numpy as np

SR = 44100
N = {'G3':196.0,'A3':220.0,'C4':261.63,'D4':293.66,'E4':329.63,'F4':349.23,'G4':392.0,'A4':440.0,'C5':523.25,'C3':130.81,'F3':174.61}

JB_A = [('E4',1),('E4',1),('E4',2),('E4',1),('E4',1),('E4',2),('E4',1),('G4',1),('C4',1.5),('D4',.5),('E4',4),
        ('F4',1),('F4',1),('F4',1.5),('F4',.5),('F4',1),('E4',1),('E4',1),('E4',.5),('E4',.5)]
JINGLE = dict(
    melody=JB_A+[('E4',1),('D4',1),('D4',1),('E4',1),('D4',2),('G4',2)]+JB_A+[('G4',1),('G4',1),('F4',1),('D4',1),('C4',4),(None,2)],
    bass=['C3','C3','C3','C3','F3','C3','G3','G3','C3','C3','C3','C3','F3','C3','G3','C3'], pickup=0, beat=0.3)
END = [('D4',1.5),('C4',.5),('D4',1),('E4',.5),('D4',.5),('C4',1.5),('A3',.5),('A3',1),('G3',1)]
AULD = dict(
    melody=[('G3',1),('C4',1.5),('C4',.5),('C4',1),('E4',1),('D4',1.5),('C4',.5),('D4',1),('E4',.5),('D4',.5),
            ('C4',1.5),('C4',.5),('E4',1),('G4',1),('A4',3),('A4',1),('G4',1.5),('E4',.5),('E4',1),('C4',1)]+END+
           [('C4',3),('A4',1),('G4',1.5),('E4',.5),('E4',1),('C4',1),('D4',1.5),('C4',.5),('D4',1),('A4',1),
            ('G4',1.5),('E4',.5),('E4',1),('G4',1),('A4',3),('C5',1),('G4',1.5),('E4',.5),('E4',1),('C4',1)]+END+[('C4',4),(None,3)],
    bass=['C3','G3','C3','F3','C3','G3','F3','C3','C3','G3','C3','F3','C3','G3','F3','C3'], pickup=1, beat=0.36)

def render(song, loops, out):
    loop_len = sum(b for _, b in song['melody']) * song['beat']
    total = loop_len * loops
    buf = np.zeros(int(SR * (total + 2)))
    def bell(f, t, d, v):
        n = int(SR * (d + 0.4)); tt = np.arange(n) / SR
        env = np.minimum(tt / 0.01, 1) * np.exp(-tt * 3.2 / (d + 0.4))
        s = sum(a * np.sin(2 * np.pi * f * m * tt) for m, a in [(1,1),(2,.35),(3.01,.12),(4.2,.06)])
        i = int(SR * t); seg = buf[i:i+n]; seg += (s * env * v)[:len(seg)]
    for k in range(loops):
        t0 = k * loop_len; t = t0
        for note, b in song['melody']:
            if note: bell(N[note], t, max(b * song['beat'], 0.6), 1)
            t += b * song['beat']
        for i, n in enumerate(song['bass']):
            bell(N[n], t0 + (song['pickup'] + i * 4) * song['beat'], 4 * song['beat'], 0.35)
    # o rabo do fim volta pro começo, pra emendar o loop sem corte
    end = int(SR * total); tail = buf[end:]; buf = buf[:end]; buf[:len(tail)] += tail
    buf = buf / np.abs(buf).max() * 0.75
    w = wave.open('/tmp/_m.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((buf * 32767).astype(np.int16).tobytes()); w.close()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/_m.wav', '-ac', '1', '-b:a', '80k', out], check=True)

render(JINGLE, 3, 'public/musica/natal.mp3')
render(AULD, 2, 'public/musica/ano-novo.mp3')
print('ok')
