"""Scores voiceover takes so the most natural one wins.

For each take: transcribe it independently (faster-whisper), compare to the script, and measure
  - wer:       word error rate vs the script (garbled, skipped or repeated words)
  - stretched: words held unnaturally long (the "stuck on a word" glitch)
  - deadAir:   gaps over 0.9s between words
  - rate:      words per second
  - pitchVar:  pitch variation in semitones (low = flat / robotic, higher = lively)
and combine them into one score (higher is better).

  python voice_critic.py --text "<script without tags>" take1.mp3 take2.mp3 ...
"""
import argparse
import json
import re
import subprocess

import numpy as np

import torch
from faster_whisper import WhisperModel


def norm(s):
    return re.sub(r"[^a-z0-9' ]", " ", s.lower().replace("-", " ")).split()


def wer(ref, hyp):
    d = list(range(len(hyp) + 1))
    for i, r in enumerate(ref, 1):
        prev, d[0] = d[0], i
        for j, h in enumerate(hyp, 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (r != h))
            prev, d[j] = d[j], cur
    return d[-1] / max(1, len(ref))


def load16k(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def pitch_var(audio):
    wav = torch.from_numpy(audio).unsqueeze(0)
    frame = 640  # 40 ms
    frames = wav[0, : wav.shape[1] // frame * frame].reshape(-1, frame)
    energy = frames.pow(2).mean(1).sqrt()
    voiced = energy > energy.max() * 0.12
    f0 = []
    for fr, v in zip(frames, voiced):
        if not v:
            continue
        fr = fr - fr.mean()
        ac = torch.nn.functional.conv1d(fr.view(1, 1, -1), fr.view(1, 1, -1), padding=frame - 1)[0, 0, frame - 1 :]
        lo, hi = 16000 // 400, 16000 // 70  # 70-400 Hz
        lag = int(torch.argmax(ac[lo:hi])) + lo
        if ac[lag] > 0.3 * ac[0]:
            f0.append(16000 / lag)
    if len(f0) < 10:
        return 0.0
    st = 12 * torch.log2(torch.tensor(f0) / torch.tensor(f0).median())
    st = st[(st > -12) & (st < 12)]
    return float(st.std())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--text", required=True)
    ap.add_argument("files", nargs="+")
    args = ap.parse_args()
    model = WhisperModel("small", device="cpu", compute_type="int8")
    ref = norm(args.text)
    out = []
    for f in args.files:
        audio = load16k(f)
        segs, _ = model.transcribe(audio, language="en", word_timestamps=True, vad_filter=False)
        words = [w for s in segs for w in s.words]
        hyp = norm(" ".join(w.word for w in words))
        stretched = [w.word.strip() for w in words if (w.end - w.start) > 0.45 + 0.07 * len(w.word.strip())]
        gaps = [f"{a.word.strip()}…{b.word.strip()} {b.start - a.end:.2f}s" for a, b in zip(words, words[1:]) if b.start - a.end > 0.9]
        dur = words[-1].end - words[0].start if words else 1
        rate = len(words) / dur
        pv = pitch_var(audio)
        e = wer(ref, hyp)
        score = 100 - 120 * e - 9 * len(stretched) - 5 * len(gaps) + 6 * min(pv, 4) - 10 * max(0, 2.4 - rate) - 10 * max(0, rate - 3.9)
        out.append({"file": f, "score": round(score, 1), "wer": round(e, 3), "stretched": stretched, "deadAir": gaps,
                    "rate": round(rate, 2), "pitchVar": round(pv, 2), "heard": " ".join(hyp)})
    print(json.dumps(out))


if __name__ == "__main__":
    main()
