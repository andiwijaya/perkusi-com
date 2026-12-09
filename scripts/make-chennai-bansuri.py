"""Prepare two sustained bansuri notes from Ninad_P's CC0 recording."""

import argparse
from fractions import Fraction
import hashlib
import json
from pathlib import Path

import numpy as np
import soundfile
from scipy.io import wavfile
from scipy.signal import butter, resample_poly, sosfilt


OUT = Path(__file__).resolve().parents[1] / "internal" / "chennai-bansuri"
RATE = 48000
SOURCE = "https://freesound.org/people/Ninad_P/sounds/448458/"
PREVIEW = "https://cdn.freesound.org/previews/448/448458_8324755-hq.mp3"
DIGEST = "016ea80884bafa1cf8a1b49df5eef8996c622e5ca951a9f1c5c3d2f03ecba349"
ROOTS = [
    ("bansuri-a4", 0.784, 1.115, 472.93, 440, 0.112, 0.266),
    ("bansuri-d5", 2.803, 3.589, 595.32, 587.33, 0.244, 0.661),
]


def sustain(note, frequency, head, seam):
    """Crossfade phase-aligned interior repeats without repeating the attack."""
    head, seam = round(head * RATE), round(seam * RATE)
    blend = round(0.037 * RATE)
    period = round(RATE / frequency)
    reference = note[seam:seam + blend]

    def similarity(offset):
        segment = note[offset:offset + blend]
        return np.dot(reference, segment) / np.linalg.norm(segment)

    head = max(range(head - period, head + period + 1), key=similarity)
    fade = np.sin(np.linspace(0, np.pi / 2, blend)) ** 2
    middle = note[head:head + blend] * fade + reference * (1 - fade)
    repeat = np.concatenate((middle, note[head + blend:seam]))
    frames = round(1.52 * RATE)
    count = int(np.ceil((frames - seam) / len(repeat)))
    return np.concatenate((note[:seam], np.tile(repeat, count)))[:frames]


def prepare(source, rate, root):
    name, start, end, measured, frequency, head, seam = root
    ratio = Fraction(RATE * measured / (rate * frequency)).limit_denominator(600)
    note = resample_poly(source[round(start * rate):round(end * rate)],
                         ratio.numerator, ratio.denominator)
    note = sosfilt(butter(2, (135, 7200), btype="bandpass", fs=RATE, output="sos"), note)
    note = sustain(note, frequency, head, seam)
    time = np.arange(len(note)) / RATE
    note *= 0.94 + 0.045 * np.sin(2 * np.pi * 3.7 * time)
    attack, release = round(0.054 * RATE), round(0.15 * RATE)
    note[:attack] *= np.sin(np.linspace(0, np.pi / 2, attack)) ** 2
    note[-release:] *= np.cos(np.linspace(0, np.pi / 2, release)) ** 2
    audio = np.rint(note * (0.75 / max(abs(note))) * 32767).astype("<i2")
    path = OUT / "audio" / (name + ".wav")
    wavfile.write(path, RATE, audio)
    data = path.read_bytes()
    return {
        "id": name,
        "assetPath": path.relative_to(OUT).as_posix(),
        "sha256": hashlib.sha256(data).hexdigest(),
        "bytes": len(data),
        "sampleRate": RATE,
        "channels": 1,
        "frames": len(audio),
        "durationSeconds": len(audio) / RATE,
        "gainTrim": 0.80,
        "licenseId": "CC0-1.0",
        "sourceStartSeconds": start,
        "sourceEndSeconds": end,
        "measuredSourceHz": measured,
        "targetHz": frequency,
        "sustainSourceSeconds": [head, seam],
    }


def main(path):
    if hashlib.sha256(path.read_bytes()).hexdigest() != DIGEST:
        raise ValueError(f"Unexpected source hash for {path}")
    source, rate = soundfile.read(path, always_2d=True)
    (OUT / "audio").mkdir(parents=True, exist_ok=True)
    manifest = {
        "id": "chennai-bansuri",
        "title": "Bansuri from bansuri_flute_rag_jog.wav",
        "author": "Ninad_P",
        "source": SOURCE,
        "sourcePreview": PREVIEW,
        "sourceSha256": DIGEST,
        "license": "https://creativecommons.org/publicdomain/zero/1.0/",
        "sourceRecipe": "scripts/make-chennai-bansuri.py",
        "processing": "Isolate two single notes, tune them to A4 and D5, and extend their interiors with phase-aligned crossfades. Apply a band-pass, light tremolo and edge fades. Deliver 48 kHz mono PCM16.",
        "assets": [prepare(source.mean(axis=1), rate, root) for root in ROOTS],
    }
    (OUT / "manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    main(parser.parse_args().source)
