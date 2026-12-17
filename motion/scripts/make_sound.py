"""Bande son générée : kicks ~110 bpm, hats, basse sidechainée, whoosh à chaque coupe,
impacts sur les chiffres et le prix, risers. Lit src/timeline.json -> public/sound.wav"""
import json, os, wave
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = os.path.join(os.path.dirname(__file__), '..')
T = json.load(open(os.path.join(ROOT, 'src/timeline.json')))
SR = 48000
FPS, TOTAL, BPM = T['fps'], T['total'], T['bpm']
N = int(TOTAL / FPS * SR) + SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(16)
fr = lambda f: int(f / FPS * SR)
beat_s = 60 / BPM

def add(sig, at, gain=1.0, pan=0.0):
    a = int(at); b = min(N, a + len(sig))
    if b <= a: return
    s = sig[: b - a] * gain
    L[a:b] += s * (1 - max(0, pan)); R[a:b] += s * (1 + min(0, pan))

def env(n, att, dec):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / dec)

def lp(x, fc, order=2): return sosfilt(butter(order, fc, 'low', fs=SR, output='sos'), x)
def hp(x, fc, order=2): return sosfilt(butter(order, fc, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)

def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 48 + 140 * np.exp(-t / 0.035)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22)
    click = hp(rng.standard_normal(n), 2500) * np.exp(-t / 0.004) * 0.35
    return np.tanh((body + click) * 1.8)

def hat(open_=False):
    n = int((0.25 if open_ else 0.06) * SR)
    return hp(rng.standard_normal(n), 7000) * env(n, 0.001, 0.08 if open_ else 0.018)

def clap():
    n = int(0.3 * SR); x = bp(rng.standard_normal(n), 900, 4000)
    e = sum(env(n, 0.001, 0.012 if k < 3 else 0.12) * (np.arange(n) >= int(k * 0.011 * SR)) for k in range(4))
    return x * e * 0.6

def whoosh(dur=0.7, peak=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    shape = np.where(t < peak * dur, (t / (peak * dur)) ** 2.5, np.exp(-(t - peak * dur) / (dur * 0.18)))
    # balayage du filtre (grave -> aigu -> grave)
    out = np.zeros(n); seg = 2048
    for i in range(0, n, seg):
        p = (i / n)
        fc = 300 + 5200 * np.sin(np.pi * min(1, p / peak * 0.5 + (0 if p < peak else (p - peak))))**2
        out[i:i + seg] = bp(x[i:i + seg], max(80, fc * 0.4), min(SR / 2 - 100, fc * 1.6))
    return out * shape * 1.4

def impact():
    n = int(1.6 * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (38 + 60 * np.exp(-t / 0.08)) * t) * np.exp(-t / 0.6)
    crack = lp(rng.standard_normal(n), 3000) * np.exp(-t / 0.05) * 0.7
    tail = lp(rng.standard_normal(n), 600) * np.exp(-t / 0.5) * 0.25
    return np.tanh((sub * 1.2 + crack + tail) * 1.5)

def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = hp(rng.standard_normal(n), 1500) * (t / dur) ** 3 * 0.5
    tone = np.sin(2 * np.pi * np.cumsum(200 + 900 * (t / dur) ** 2) / SR) * (t / dur) ** 2 * 0.12
    return x + tone

def bass_note(freq, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sign(np.sin(2 * np.pi * freq * t)) * 0.5 + np.sin(2 * np.pi * freq * t)
    return lp(s, 380) * env(n, 0.005, dur * 0.6)

C = T['cuts']
k, h, hpen, cl = kick(), hat(), hat(True), clap()
nbeats = int(TOTAL / FPS / beat_s) + 1
roots = [55.0, 55.0, 65.41, 49.0]  # La, La, Do, Sol (graves)
for i in range(nbeats):
    t = i * beat_s; f = t * FPS
    if f >= C['end'] - 4: break
    intro = f < C['s2']
    if f >= C['s3'] + 40 and f < C['s4'] + 4: continue  # respiration pendant la plongée
    add(k, t * SR, 0.55 if intro else 0.95)
    if not intro:
        add(hp(hat(), 5000), (t + beat_s / 2) * SR, 0.35, pan=0.3)
        add(hat(), (t + beat_s / 4) * SR, 0.12, pan=-0.3)
        add(hat(), (t + 3 * beat_s / 4) * SR, 0.12, pan=-0.3)
        if i % 2 == 1: add(cl, t * SR, 0.55)
        if i % 4 == 3: add(hpen, (t + beat_s / 2) * SR, 0.2)
        add(bass_note(roots[(i // 4) % 4], beat_s * 0.9), (t + 0.01) * SR, 0.45)
    elif i % 2 == 1:
        add(hat(), (t + beat_s / 2) * SR, 0.15)

for w in T['whooshes']:
    add(whoosh(0.7, 0.55), fr(w) - int(0.7 * 0.55 * SR), 0.6, pan=-0.4)
    add(whoosh(0.7, 0.55), fr(w) - int(0.7 * 0.55 * SR) + 300, 0.45, pan=0.4)
for p in T['impacts']:
    add(impact(), fr(p), 0.9)
for a, b in T['risers']:
    add(riser((b - a) / FPS), fr(a), 0.7)
# boom final + accord tenu
add(impact(), fr(C['s7']), 1.0)
n = fr(C['end']) - fr(C['s7']); t = np.arange(n) / SR
pad = sum(np.sin(2 * np.pi * fq * t + i) for i, fq in enumerate([110, 164.8, 220, 277.2])) * 0.05 * np.minimum(1, t / 0.3) * np.minimum(1, (n / SR - t) / 0.8)
add(lp(pad, 1800), fr(C['s7']), 1.0)

# ducking des pads/bass sous le kick : déjà dans l'enveloppe ; mastering simple
mix = np.stack([L, R], 1)[: fr(C['end'])]
fade = np.minimum(1, (len(mix) - np.arange(len(mix))) / (0.5 * SR))[:, None]
mix = np.tanh(mix * 1.1) * fade
mix = mix / np.max(np.abs(mix)) * 0.89
os.makedirs(os.path.join(ROOT, 'public'), exist_ok=True)
with wave.open(os.path.join(ROOT, 'public/sound.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('public/sound.wav', round(len(mix) / SR, 2), 's')
