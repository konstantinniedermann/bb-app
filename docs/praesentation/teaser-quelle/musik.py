"""Erzeugt die Musik zum Teaser (out/music.wav). Selbst synthetisiert, keine fremden Lizenzen.
Die Zeiten folgen stage.html (Konstanten T, U1, U2, FREI, ...)."""
import os

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
ENDE = 67.0
DUR = ENDE + 0.5
N = int(SR * DUR)
rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N)
BEAT = 0.5  # 120 BPM


def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def tt(d): return np.arange(int(SR * d)) / SR


def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    s = sig[: N - i] * gain
    L[i:i + len(s)] += s * np.sqrt(0.5 * (1 - pan))
    R[i:i + len(s)] += s * np.sqrt(0.5 * (1 + pan))


def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)
def saw(f, t, ph=0.0): return 2 * ((f * t + ph) % 1.0) - 1


def env(n, a, r):
    e = np.ones(n); ia = int(a * SR); ir = int(r * SR)
    e[:ia] = np.linspace(0, 1, ia) ** 2
    e[-ir:] *= np.linspace(1, 0, ir) ** 2
    return e


def pad(notes, d, cutoff=1800):
    t = tt(d); x = np.zeros_like(t)
    for n in notes:
        for det in (-0.09, 0.0, 0.11):
            x += saw(midi(n + det), t, rng.random())
    return lp(x / (len(notes) * 3), cutoff) * env(len(t), 0.8, 1.2)


def pluck(n, d=0.5, bright=3600):
    t = tt(d)
    x = lp(saw(midi(n), t) * 0.5 + np.sin(2 * np.pi * midi(n) * t), bright)
    return x * np.exp(-t * 8) * env(len(t), 0.003, 0.05)


def bell(n, d=1.6):
    t = tt(d); f = midi(n)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4)
    return x * np.exp(-t * 2.2) * env(len(t), 0.004, 0.1)


def kick():
    t = tt(0.45); f = 50 + 120 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)


def clap():
    t = tt(0.3)
    return lp(hp(rng.standard_normal(len(t)), 900), 5000) * np.exp(-t * 18) * 0.5


def hat():
    t = tt(0.08)
    return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * 60) * 0.25


def tick():
    t = tt(0.06)
    return (np.sin(2 * np.pi * 2400 * t) * 0.5 + hp(rng.standard_normal(len(t)), 3000) * 0.3) * np.exp(-t * 90)


def impact():
    t = tt(4.0); f = 34 + 60 * np.exp(-t * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.3) + lp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 2.5) * 0.35


def riser(d):
    t = tt(d); x = rng.standard_normal(len(t)); out = np.zeros_like(x); seg = int(0.05 * SR)
    for i in range(0, len(t), seg):
        fc = 300 + 7000 * (i / len(t)) ** 2
        out[i:i + seg] = sosfilt(butter(2, [fc * 0.7, fc * 1.3], 'band', fs=SR, output='sos'), x[i:i + seg])
    return out * (t / d) ** 2 * 0.6


# Akkorde: Dmaj9 · A/C# · Hm7 · Gmaj7 (je 4 s), hell und sommerlich
prog = [[50, 57, 61, 64, 66], [49, 57, 61, 64, 69], [47, 54, 59, 62, 66], [43, 55, 59, 62, 66]]
roots = [38, 37, 35, 31]
LOGO, B0, A0, B1, SCHLUSS = 6.0, 10.0, 18.0, 61.0, 61.0

for k, t0 in enumerate(np.arange(0, SCHLUSS, 4.0)):
    add(pad(prog[k % 4], 5.0, 900 if t0 < LOGO else 2600), t0, 0.22 if t0 < LOGO else 0.30)

# Intro-Wörter
for i, t0 in enumerate([0.25, 1.35, 2.45, 3.55]):
    add(bell([78, 81, 83, 85][i]), t0, 0.16, pan=[-0.4, 0.4, -0.2, 0.2][i])
add(bell(86, 2.5), 4.65, 0.14)
add(riser(1.5), LOGO - 1.5, 0.5); add(impact(), LOGO, 0.9)
add(pad([62, 66, 69, 73, 76], 5.0, 4000), LOGO, 0.18)

# Bass und Beat
for k, t0 in enumerate(np.arange(B0, B1 - 0.01, 4.0)):
    for b in range(8):
        t = tt(0.45)
        add(lp(saw(midi(roots[k % 4]), t), 400) * np.exp(-t * 3) * env(len(t), 0.005, 0.08), t0 + b * BEAT + 0.25, 0.22)
for tb in np.arange(B0, B1, BEAT):
    add(kick(), tb, 0.55 if tb >= A0 else 0.35)
for tb in np.arange(A0, B1, BEAT * 2):
    add(clap(), tb + BEAT, 0.5, pan=0.1)
for tb in np.arange(A0, B1, BEAT / 2):
    add(hat(), tb + BEAT / 4, 0.8, pan=-0.3 if int(tb * 4) % 2 else 0.3)
pat = [0, 2, 3, 1, 3, 2, 0, 3]
for i, tb in enumerate(np.arange(A0, B1, BEAT / 2)):
    c = prog[int((tb - B0) / 4) % 4]
    add(pluck(c[1:][pat[i % 8]] + 12), tb, 0.075, pan=np.sin(i * 0.7) * 0.5)

# Riser vor den Szenenwechseln
for t0 in [17.8, 26.4, 37.6, 46.6, 54.2]:
    add(riser(1.0), t0 - 1.0, 0.2)
# Tipps
for t0 in [17.6, 29.0, 39.6, 48.4, 51.0]:
    add(tick(), t0, 0.35)
# Schlösser, Push, Bestätigungen
for t0 in [20.4, 23.6]:
    add(bell(86, 1.2), t0, 0.14); add(bell(93, 1.6), t0 + 0.12, 0.14, pan=0.2)
for t0 in [30.25, 40.65]:
    add(bell(90, 1.0), t0, 0.12, pan=0.3); add(bell(95, 1.2), t0 + 0.13, 0.12, pan=0.3)
for t0, n in [(33.4, 88), (43.2, 88), (48.6, 93), (51.2, 90), (55.6, 86)]:
    add(bell(n, 1.2), t0, 0.11)

# Schluss
add(riser(1.4), SCHLUSS - 1.4, 0.45); add(impact(), SCHLUSS, 0.85)
add(pad([50, 57, 62, 66, 69, 73], DUR - SCHLUSS, 3000), SCHLUSS, 0.32)
add(bell(86, 3.0), SCHLUSS, 0.14); add(bell(90, 3.0), SCHLUSS + 1.0, 0.10)

# Hall
ir_t = tt(2.2); ir = lp(rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 3.2), 5000); ir /= np.sqrt(np.sum(ir ** 2))
L2 = L + 0.28 * fftconvolve(L, ir)[:N]; R2 = R + 0.28 * fftconvolve(R, np.roll(ir, 120))[:N]
fade = np.ones(N); a = int((ENDE - 3.0) * SR); fade[a:] = np.linspace(1, 0, N - a) ** 1.5
fi = int(0.05 * SR); fade[:fi] = np.linspace(0, 1, fi)
st = np.tanh(np.stack([L2 * fade, R2 * fade], 1) * 1.1)
st /= np.max(np.abs(st)) / 0.89
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
os.makedirs(out, exist_ok=True)
wavfile.write(os.path.join(out, 'music.wav'), SR, (st * 32767).astype(np.int16))
print('ok')
