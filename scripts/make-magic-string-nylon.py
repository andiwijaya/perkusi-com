"""Prepare four new Studio notes from pinned FreePats nylon guitar FLACs."""

import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
import soundfile
from scipy.io import wavfile
from scipy.signal import resample_poly


OUT = Path(__file__).resolve().parents[1] / "internal" / "magic-string"
RATE = 48000
COMMIT = "6f4eb1b092acc88f5448cea1a0001bd07b971af8"
RAW = f"https://raw.githubusercontent.com/freepats/spanish-classical-guitar/{COMMIT}"
SOURCES = [
    ("E2", "18ce73f4243991132901b47efe3affa155c1b934d838cf02a29df5c62c8706a8", 1.78, 0.52),
    ("E4", "b8882fbba2b6a9d0cbae02867be4273aa8f0fddd00bc6f3d993dff6c77997246", 1.78, 0.58),
    ("A4", "bac918520eb26172cd734e79df9c53fc206e5aab60884583dd7d9ab5b17d16d1", 1.72, 0.44),
    ("D5", "611132fb0b34979c9681a7a4d826a12f36dd678447e83e5689837e4c2e11221d", 1.26, 0.55),
]


def prepare(channels, duration):
    mono = channels.mean(axis=1)
    onset = np.flatnonzero(np.abs(mono) > np.max(np.abs(mono)) * 0.04)[0]
    mono = mono[max(0, onset - round(44100 * 0.003)):]
    length = round(RATE * duration)
    dry = resample_poly(mono, 160, 147)[:length]
    dry = np.pad(dry, (0, length - len(dry)))
    result = dry.copy()
    for delay, gain in ((0.023, 0.085), (0.049, 0.055)):
        offset = round(RATE * delay)
        result[offset:] += dry[:-offset] * gain
    start, end = 48, round(RATE * 0.105)
    result[:start] *= np.sin(np.linspace(0, np.pi / 2, start)) ** 2
    result[-end:] *= np.cos(np.linspace(0, np.pi / 2, end)) ** 2
    peak = np.max(np.abs(result))
    return np.rint(result * (0.79 / peak) * 32767).astype("<i2")


def main(directory):
    (OUT / "audio").mkdir(parents=True, exist_ok=True)
    assets = []
    for pitch, digest, duration, trim in SOURCES:
        filename = pitch + ".flac"
        source = directory / filename
        if hashlib.sha256(source.read_bytes()).hexdigest() != digest:
            raise ValueError(f"Unexpected FreePats source hash for {source}")
        channels, rate = soundfile.read(source, always_2d=True)
        if rate != 44100:
            raise ValueError(f"Unexpected source sample rate for {source}")
        audio = prepare(channels, duration)
        sample_id = "nylon-" + pitch.lower()
        path = OUT / "audio" / (sample_id + ".wav")
        wavfile.write(path, RATE, audio)
        data = path.read_bytes()
        assets.append({
            "id": sample_id,
            "assetPath": path.relative_to(OUT).as_posix(),
            "sha256": hashlib.sha256(data).hexdigest(),
            "bytes": len(data),
            "sampleRate": RATE,
            "channels": 1,
            "frames": len(audio),
            "durationSeconds": len(audio) / RATE,
            "gainTrim": trim,
            "licenseId": "CC0-1.0",
            "sourceUrl": f"{RAW}/samples/{filename}",
            "sourceSha256": digest,
        })
    manifest = {
        "id": "magic-string-nylon",
        "title": "FreePats Spanish classical guitar",
        "author": "Roberto / FreePats",
        "source": "https://freepats.zenvoid.org/Guitar/acoustic-guitar.html",
        "sourceCommit": COMMIT,
        "license": "https://creativecommons.org/publicdomain/zero/1.0/",
        "processing": (
            "Trim to the attack, average channels, resample to 48 kHz, add two short "
            "room reflections, fade the edges, peak-scale to 0.79, and quantize to PCM16."
        ),
        "assets": assets,
    }
    (OUT / "manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_directory", type=Path)
    main(parser.parse_args().source_directory)
