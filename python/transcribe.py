"""Transcribe a clip with WhisperX and write word-level timings as JSON.

Usage: python transcribe.py <media> <out.json> [--model small] [--language en]
"""

import argparse
import json
import os

import whisperx


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("media")
    ap.add_argument("out")
    ap.add_argument("--model", default="small")
    ap.add_argument("--language", default=None)
    args = ap.parse_args()

    device = "cpu"
    threads = os.cpu_count() or 4
    model = whisperx.load_model(
        args.model, device, compute_type="int8", language=args.language, threads=threads
    )
    audio = whisperx.load_audio(args.media)
    result = model.transcribe(audio, batch_size=8)
    language = result.get("language") or args.language or "en"

    segments = result["segments"]
    if segments:
        align_model, metadata = whisperx.load_align_model(language_code=language, device=device)
        segments = whisperx.align(
            segments, align_model, metadata, audio, device, return_char_alignments=False
        )["segments"]

    out = {"language": language, "segments": [], "words": []}
    for seg in segments:
        out["segments"].append(
            {"start": seg["start"], "end": seg["end"], "text": seg["text"].strip()}
        )
        for w in seg.get("words", []):
            # Numbers and symbols sometimes come back without timings; skip those.
            if "start" in w and "end" in w:
                out["words"].append({"text": w["word"], "start": w["start"], "end": w["end"]})

    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
