"""Synthesise the space game's music loop and sound effects (Round 6) into interaction_audio/*.ogg.
    python make_game_audio.py      (needs numpy + ffmpeg)
Deterministic (fixed seed), so a re-run produces the same files."""
import os, subprocess, shutil, wave
import numpy as np
SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "interaction_audio")
class _LazyRng:            # numpy.random is only loaded when a sound that needs it is made
    _r = None
    def __getattr__(self, k):
        if _LazyRng._r is None: _LazyRng._r = np.random.default_rng(7)
        return getattr(_LazyRng._r, k)
rng = _LazyRng()

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(n, a, r, sus=1.0):
    e = np.ones(n) * sus; a = max(1, int(a * SR)); r = max(1, int(r * SR))
    e[:a] = np.linspace(0, 1, a); e[a:] *= np.exp(-np.arange(n - a) / r)
    return e
def bell(f, dur, amp=1.0, decay=0.5):
    t = np.arange(int(dur * SR)) / SR
    s = np.sin(2*np.pi*f*t) + .35*np.sin(2*np.pi*2*f*t) + .12*np.sin(2*np.pi*3.01*f*t)
    return amp * s * env(len(t), .004, decay)
def mix(buf, s, at):
    i = int(at * SR); j = min(len(buf), i + len(s)); buf[i:j] += s[:j - i]
def delay(x, sec, fb, wet):
    d = int(sec * SR); y = x.copy()
    for k in range(1, 6):
        g = wet * fb ** (k - 1)
        if k * d >= len(x): break
        y[k*d:] += g * x[:-k*d]
    return y
def save(name, x, peak=0.8):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    wav = os.path.join(OUT, name + ".wav"); ogg = os.path.join(OUT, name + ".ogg")
    with wave.open(wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
    subprocess.run([shutil.which("ffmpeg"), "-y", "-loglevel", "error", "-i", wav, "-ac", "1",
                    "-codec:a", "libopus", "-b:a", "64k", ogg], check=True)
    print(f"  {name}.ogg  {len(x)/SR:.2f}s")

# ---- bgm_space: 8 bars at 84 bpm, a soft pad + a twinkling pentatonic music-box line; loops seamlessly
def bgm():
    bpm = 84; beat = 60 / bpm; bars = 8; L = bars * 4 * beat
    n = int(L * SR); buf = np.zeros(n + SR * 4)
    chords = [[57, 64, 69, 72], [53, 60, 65, 69], [55, 62, 67, 71], [52, 59, 64, 67]] * 2   # Am F G Em
    t = np.arange(int(4 * beat * SR)) / SR
    for b, ch in enumerate(chords):
        pad = sum(np.sin(2*np.pi*hz(m)*t + .3*np.sin(2*np.pi*.25*t)) for m in ch) / len(ch)
        pad += .5 * np.sin(2*np.pi*hz(ch[0]-12)*t)
        e = np.minimum(1, np.minimum(t / .6, (t[-1] - t) / .6 + .0))
        mix(buf, .22 * pad * np.clip(e, 0, 1), b * 4 * beat)
    scale = [69, 72, 74, 76, 79, 81, 84]
    for i in range(bars * 8):                       # eighth notes, sparse
        if rng.random() < .55:
            m = scale[rng.integers(len(scale))] + (12 if rng.random() < .25 else 0)
            mix(buf, bell(hz(m), 1.6, .18 + .08 * rng.random(), .35), i * beat / 2)
    for i in range(bars * 4):                       # soft "blip" pulse on beats 2 and 4
        if i % 2: mix(buf, bell(hz(45), .5, .10, .08), i * beat)
    buf = delay(buf, beat * .75, .45, .35)
    out = buf[:n].copy(); tail = buf[n:n + SR * 4]; out[:len(tail)] += tail   # wrap the echo tail round
    f = int(.02 * SR); out[:f] *= np.linspace(.9, 1, f)
    save("bgm_space", out, .5)

# ---- sfx_space_chime: a cheerful rising arpeggio with sparkle (sequence complete)
def chime():
    buf = np.zeros(int(1.8 * SR))
    for k, m in enumerate([72, 76, 79, 84, 88]):
        mix(buf, bell(hz(m), 1.4, 1 - k * .08, .45), k * .085)
    for k in range(10):
        mix(buf, bell(hz(96 + rng.integers(0, 8)), .3, .18, .06), .35 + k * .07)
    save("sfx_space_chime", delay(buf, .11, .4, .25), .85)

# ---- sfx_space_twinkle: short two-note sparkle for a correct seat
def twinkle():
    buf = np.zeros(int(.7 * SR))
    mix(buf, bell(hz(84), .6, 1, .18), 0); mix(buf, bell(hz(91), .6, .9, .22), .07)
    save("sfx_space_twinkle", buf, .7)

# ---- sfx_space_sputter: a little engine that coughs and fails (wrong answer)
def sputter():
    dur = 1.0; n = int(dur * SR); buf = np.zeros(n)
    noise = rng.standard_normal(n)
    lp = np.convolve(noise, np.ones(60) / 60, mode="same")          # muffled rumble
    for k, at in enumerate([0, .14, .26, .45, .58]):
        L = int((.09 if k < 4 else .22) * SR); t = np.arange(L) / SR
        f0 = 70 - k * 6
        pop = (np.sign(np.sin(2*np.pi*f0*t)) * .5 + lp[:L] * 6) * env(L, .004, .05 if k < 4 else .09)
        mix(buf, pop * (1 - k * .1), at)
    t = np.arange(int(.35 * SR)) / SR                                # sad slide down at the end
    mix(buf, .35 * np.sin(2*np.pi*(320 - 500*t)*t) * env(len(t), .01, .12), .62)
    save("sfx_space_sputter", buf, .75)

# ---- sfx_space_tumble: a squeaky slide and two soft springs, timed to the landings
def tumble():
    buf = np.zeros(int(1.04 * SR))

    def slide(start, dur, high, low, decay, level):
        t = np.arange(int(dur * SR)) / SR
        f = low + (high - low) * np.exp(-4 * t / dur)
        f *= 1 + .05 * np.sin(2 * np.pi * 16 * t)
        phase = 2 * np.pi * np.cumsum(f) / SR
        fade = np.clip((dur - t) / .025, 0, 1)
        tone = np.sin(phase) + .22 * np.sin(2 * phase) + .08 * np.sin(3 * phase)
        mix(buf, level * tone * env(len(t), .008, decay) * fade, start)

    slide(0, .13, 620, 850, .12, .32)        # surprised squeak
    slide(.13, .49, 760, 225, .34, .56)      # falling slide
    slide(.624, .24, 415, 118, .08, .85)     # landing boing
    slide(.894, .14, 490, 174, .045, .44)    # small rebound
    save("sfx_space_tumble", buf, .78)

# ---- sfx_munch: one crunchy carrot bite (G5's rabbit eats its carrot) — two quick bright crackles
def munch():
    import random; prng = random.Random(11)
    buf = np.zeros(int(.32 * SR))
    for k, at in enumerate([0, .06, .13]):
        L = int(.07 * SR); n = np.array([prng.gauss(0, 1) for _ in range(L)])
        hp = n - np.convolve(n, np.ones(8) / 8, mode="same")          # bright: keep the crackle, drop the rumble
        mix(buf, hp * env(L, .002, .018) * (1 - k * .25), at)
    save("sfx_munch", buf, .7)

# ---- sfx_wings: the grasshopper's flight — a fluttering buzz (noise band, wingbeat tremolo, rising then falling)
def wings():
    import random; prng = random.Random(5)
    n = int(.7 * SR); noise = np.array([prng.gauss(0, 1) for _ in range(n)])
    band = noise - np.convolve(noise, np.ones(14) / 14, mode="same")
    band = np.convolve(band, np.ones(3) / 3, mode="same")
    t = np.arange(n) / SR; trem = .55 + .45 * np.sin(2 * np.pi * 38 * t)
    save("sfx_wings", band * trem * np.sin(np.pi * t / t[-1]) ** .7, .7)

# ---- sfx_wriggle: the earthworm's crawl — three soft, rubbery squelches
def wriggle():
    buf = np.zeros(int(.5 * SR))
    for k, at in enumerate([0, .14, .28]):
        L = int(.12 * SR); t = np.arange(L) / SR
        f = 180 + 90 * np.sin(np.pi * t / t[-1])
        mix(buf, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(L, .01, .04) * (1 - k * .15), at)
    save("sfx_wriggle", buf, .75)

if __name__ == "__main__":
    import sys
    if sys.argv[1:] == ["munch"]: munch(); sys.exit()
    if sys.argv[1:] == ["foley"]: wings(); wriggle(); sys.exit()
    if sys.argv[1:] == ["tumble"]: tumble(); sys.exit()
    bgm(); chime(); twinkle(); sputter(); tumble(); munch(); wings(); wriggle()
