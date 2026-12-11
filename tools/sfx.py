"""Synthesizes ChessHop sound effects (wooden knocks, chimes, jingles) into app/www/sfx/*.mp3.
Run: python3 tools/sfx.py  (needs numpy, scipy, ffmpeg)."""
import numpy as np, subprocess, os, tempfile
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'app', 'www', 'sfx')
rng = np.random.default_rng(7)

def t(d): return np.arange(int(SR * d)) / SR
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)

def knock(pitch=1.0, weight=1.0, d=0.35):
    """Wooden piece on a wooden board: inharmonic damped modes + short filtered noise click + low thump."""
    x = t(d); y = np.zeros_like(x)
    for f, a, dec in [(520, 1.0, 38), (1180, .55, 55), (1930, .35, 75), (2870, .22, 95), (4100, .12, 130)]:
        y += a * np.sin(2 * np.pi * f * pitch * x + rng.uniform(0, 6)) * np.exp(-dec * x)
    n = rng.standard_normal(len(x)) * np.exp(-260 * x)
    y += 1.4 * bp(n, 1500 * pitch, 7000)
    y += weight * 1.3 * np.sin(2 * np.pi * 130 * pitch * x) * np.exp(-28 * x)
    y *= np.minimum(1, x / 0.0015)
    return y

def bell(f, d=0.8, dec=4.5):
    x = t(d); y = np.zeros_like(x)
    for r, a, k in [(1, 1, 1), (2.0, .5, 1.6), (2.76, .35, 2.2), (5.4, .18, 3.5), (8.9, .08, 5)]:
        y += a * np.sin(2 * np.pi * f * r * x) * np.exp(-dec * k * x)
    return y * np.minimum(1, x / 0.003)

def note(f, d, kind='tri', dec=3.0):
    x = t(d); p = 2 * np.pi * f * x
    if kind == 'tri': w = 2 / np.pi * np.arcsin(np.sin(p))
    elif kind == 'sq': w = lp(np.sign(np.sin(p)), 3500) * .6
    else: w = np.sin(p)
    w = w + .3 * np.sin(2 * p)
    env = np.minimum(1, x / 0.01) * np.exp(-dec * x)
    return w * env

def mix(parts, d):
    y = np.zeros(int(SR * d))
    for at, s, g in parts:
        i = int(SR * at); s = s[:len(y) - i]; y[i:i + len(s)] += g * s
    return y

def sparkle(d=0.6, base=2000, n=9):
    return mix([(i * d / n * 0.8, bell(base * 2 ** (rng.uniform(0, 1.5)), .35, 9), .25) for i in range(n)], d)

def save(name, y, peak=0.89):
    y = y / (np.max(np.abs(y)) + 1e-9) * peak
    fade = int(SR * 0.02); y[-fade:] *= np.linspace(1, 0, fade)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f: tmp = f.name
    wavfile.write(tmp, SR, (y * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-b:a', '96k', os.path.join(OUT, name + '.mp3')], check=True)
    os.remove(tmp)

C5, E5, G5, C6 = 523.25, 659.25, 783.99, 1046.5
os.makedirs(OUT, exist_ok=True)
save('move', knock(1.0), .8)
save('capture', mix([(0, knock(1.08, .7), .8), (0.075, knock(.9, 1.1), 1)], .45), .85)
save('castle', mix([(0, knock(1.0), 1), (0.13, knock(1.05), .85)], .5), .8)
save('check', mix([(0, knock(1.0, 1.2), 1), (0.05, bell(1320, .6, 5), .55)], .65))
save('promote', mix([(0, knock(1.0), 1), (0.08, sparkle(.7, 1800), 1), (0.1, bell(C6, .7, 4), .4)], .85))
save('mate', mix([(0, knock(.8, 2.2, .6), 1), (0, np.sin(2 * np.pi * 55 * t(1.3)) * np.exp(-3.2 * t(1.3)), 1.1),
                  (0, lp(rng.standard_normal(int(SR * 1.3)), 300) * np.exp(-5 * t(1.3)), .6)], 1.4), .92)
save('win', mix([(0, note(C5, .2, 'sq', 6), .5), (.12, note(E5, .2, 'sq', 6), .5), (.24, note(G5, .2, 'sq', 6), .5),
                 (.38, note(C6, 1.4, 'sq', 2.2), .55), (.38, note(E5, 1.4, 'tri', 2.2), .35), (.38, note(G5, 1.4, 'tri', 2.2), .35),
                 (.38, sparkle(1.0, 2600, 12), .8)], 2.0))
save('lose', mix([(0, note(G5 / 2 * 2, .45, 'tri', 3), .6), (.3, note(E5, .45, 'tri', 3), .6), (.6, note(415.3, .5, 'tri', 3), .6),
                  (.9, note(392, 1.1, 'tri', 2.2), .6), (.9, note(196, 1.1, 'sin', 2.2), .4)], 2.0))
save('draw', mix([(0, bell(784, 1.0, 3), .7), (.32, bell(659.25, 1.1, 3), .7)], 1.5))
save('start', mix([(i * .07 + rng.uniform(0, .03), knock(rng.uniform(.85, 1.2), .4, .3), rng.uniform(.4, .9)) for i in range(7)], .9), .75)
save('wrong', mix([(0, note(196, .16, 'sq', 12), .6), (.13, note(174.6, .28, 'sq', 9), .6)], .5), .6)
save('correct', mix([(0, bell(1568, .5, 6), .8), (.0, bell(2093, .5, 7), .3)], .55), .75)
save('solved', mix([(0, bell(C6, .5, 6), .7), (.11, bell(1318.5, .5, 6), .7), (.22, bell(1568, .9, 3.5), .8), (.2, sparkle(.7, 2600), .6)], 1.2), .8)
save('achieve', mix([(0, sparkle(.8, 2200, 14), 1), (.15, bell(C6, 1.5, 2.2), .6), (.15, bell(1318.5, 1.5, 2.2), .5), (.15, bell(1568, 1.5, 2.2), .5),
                     (.15, note(C5, 1.4, 'tri', 2.2), .3)], 1.9))
save('tick', mix([(0, bp(rng.standard_normal(int(SR * .03)) * np.exp(-400 * t(.03)), 2500, 9000), 1), (0, np.sin(2 * np.pi * 3200 * t(.03)) * np.exp(-250 * t(.03)), .5)], .08), .5)
print('ok', sorted(os.listdir(OUT)))
