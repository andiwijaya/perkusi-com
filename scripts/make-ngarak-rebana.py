"""Prepare three CC0 rebana one-shots from the pinned Freesound HQ previews."""

import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
import soundfile
from scipy.io import wavfile
from scipy.signal import butter, resample_poly, sosfilt


OUT = Path(__file__).resolve().parents[1] / "internal" / "ngarak-rame"
RATE = 48000
SOURCES = [
    (
        "kick", "Rebana Dasar", "rebana-dasar", 88591, "rebana1.wav",
        "58461903624d616538b0de678b914ca13577ec59e915fa69c5cfe4d29dc577d8",
        (52, 4600), 0.34, 0.16,
    ),
    (
        "snare", "Rebana Tepi", "rebana-tepi", 88594, "rebana4.wav",
        "0044514c0615504bb6b0661deeae4f7001932feddfff7c0b8f09cf2cd6b11b8c",
        (170, 7200), 0.22, 0.205,
    ),
    (
        "closed-hat", "Rebana Sela", "rebana-sela", 88593, "rebana3.wav",
        "ed0f66942eeeb008a84259b3feb8d515a945b18c86a19c66f4311a08c24bb45f",
        (145, 5600), 0.17, 0.086,
    ),
]


def derive(directory, item):
    role, label, filename, sound, title, digest, band, duration, trim = item
    source = directory / f"{sound}.mp3"
    if hashlib.sha256(source.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Unexpected source hash for {source}")
    channels, rate = soundfile.read(source, always_2d=True)
    if rate != 44100:
        raise ValueError(f"Unexpected sample rate for {source}")
    mono = channels.mean(axis=1)
    onset = np.flatnonzero(np.abs(mono) > 0.035 * np.max(np.abs(mono)))[0]
    length = round(duration * RATE)
    hit = resample_poly(mono[max(0, onset - 45):], 160, 147)[:length]
    hit = sosfilt(butter(2, band, btype="bandpass", fs=RATE, output="sos"), hit)
    attack, tail = 28, round(RATE * 0.036)
    hit[:attack] *= np.sin(np.linspace(0, np.pi / 2, attack)) ** 2
    hit[-tail:] *= np.cos(np.linspace(0, np.pi / 2, tail)) ** 2
    audio = np.rint(hit * (0.82 / np.max(np.abs(hit))) * 32767).astype("<i2")
    path = OUT / "audio" / (filename + ".wav")
    wavfile.write(path, RATE, audio)
    data = path.read_bytes()
    return {
        "id": role,
        "label": label,
        "assetPath": path.relative_to(OUT).as_posix(),
        "sha256": hashlib.sha256(data).hexdigest(),
        "bytes": len(data),
        "sampleRate": RATE,
        "channels": 1,
        "frames": len(audio),
        "durationSeconds": duration,
        "gainTrim": trim,
        "licenseId": "CC0-1.0",
        "sourceTitle": title,
        "sourcePage": f"https://freesound.org/people/rivv3t/sounds/{sound}/",
        "sourcePreview": f"https://cdn.freesound.org/previews/88/{sound}_25702-hq.mp3",
        "sourceSha256": digest,
        "eqBandHz": band,
    }


def main(directory):
    (OUT / "audio").mkdir(parents=True, exist_ok=True)
    manifest = {
        "id": "rebana-oud",
        "name": "Rebana & Oud",
        "credits": "Malaysian rebana by rivv3t, oud by hammondman and tambourine by dfeltch, CC0.",
        "license": "https://creativecommons.org/publicdomain/zero/1.0/",
        "sourceRecipe": "scripts/make-ngarak-rebana.py",
        "processing": (
            "Decode the public HQ preview, average channels, trim to the attack, resample "
            "to mono 48 kHz, band-pass, fade the edges, peak-scale and quantize to PCM16."
        ),
        "assets": [derive(directory, item) for item in SOURCES],
    }
    (OUT / "manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_directory", type=Path)
    main(parser.parse_args().source_directory)
