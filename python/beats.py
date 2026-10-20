"""Find the tempo, beat times and the drop in a music file.

Usage: python beats.py <audio> <expected drop seconds>
Prints JSON: {"bpm", "dropAt", "beats": [seconds...]} with beats from the drop onward.
"""

import json
import subprocess
import sys

import numpy as np
from scipy.signal import butter, sosfilt

path, expected_drop = sys.argv[1], float(sys.argv[2])
sr = 22050
raw = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
    capture_output=True,
    check=True,
).stdout
x = np.frombuffer(raw, dtype=np.float32)

hop = int(sr * 0.01)
low = sosfilt(butter(4, 150, "low", fs=sr, output="sos"), x)
env = np.array([np.sqrt(np.mean(low[i : i + hop] ** 2)) for i in range(0, len(low) - hop, hop)])
full = np.array([np.sqrt(np.mean(x[i : i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])

def db(v):
    return 20 * np.log10(np.maximum(v, 1e-6))


if expected_drop <= 0.5:
    # Track starts on the drop: take the first strong low-end hit.
    lowdb = db(env)
    first = np.where(lowdb > lowdb.max() - 6)[0]
    drop = first[0] / 100 if len(first) else 0.0
else:
    # The music model doesn't always respect section lengths, so search the whole track
    # (after a 2s minimum intro) for the biggest jump in low-end loudness, 1.5s before vs after.
    lowdb = db(np.convolve(env, np.ones(150) / 150, mode="same"))
    lo, hi = 200, len(lowdb) - 400
    if hi > lo:
        jumps = lowdb[lo + 75 : hi + 75] - lowdb[lo - 75 : hi - 75]
        # Mild preference for drops near where one was asked for.
        jumps = jumps - 0.15 * np.abs(np.arange(lo, hi) / 100 - expected_drop)
        drop = (lo + int(np.argmax(jumps))) / 100
    else:
        drop = expected_drop

# Tempo from the low-band onset envelope after the drop.
onset = np.maximum(0, np.diff(env))
seg = onset[int(drop * 100) :]
seg = seg - seg.mean()
ac = np.correlate(seg, seg, "full")[len(seg) - 1 :]
lags = np.arange(len(ac)) * 0.01
mask = (lags > 60 / 170) & (lags < 60 / 70)
period = lags[mask][np.argmax(ac[mask])]

# Snap the drop to the strongest nearby onset, then lay a beat grid from it.
win = onset[int((drop - 0.15) * 100) : int((drop + 0.15) * 100)]
if len(win):
    drop = (int((drop - 0.15) * 100) + int(np.argmax(win))) / 100
beats = list(np.round(np.arange(drop, len(x) / sr, period), 3))
print(json.dumps({"bpm": round(60 / period, 1), "dropAt": round(drop, 3), "beats": beats}))
