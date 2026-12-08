"""Derive Studio one-shots from the pinned Freesound HQ previews (CC0).

Pass a directory containing the five MP3s listed in SOURCES. The release ships
only the edited WAVs. Rebuilding them requires numpy, scipy and soundfile.
"""

import argparse
import hashlib
import json
from fractions import Fraction
from pathlib import Path

import numpy as np
import soundfile
from scipy.io import wavfile
from scipy.signal import butter, resample_poly, sosfilt


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "internal" / "hilal-groove"
RATE = 48000
SOURCES = {
    "oud-c": (
        "hammondman", 172684, 3222989, "c3.wav",
        "f31486b36377b3a54f74373557f34684165dab77fa4a44534176722021f73943",
    ),
    "oud-g": (
        "hammondman", 172682, 3222989, "g2.wav",
        "a2665d9aea11ab178b906ff14f51a6b8b296123da334d7ec2e5bcd4b690cb0a1",
    ),
    "oud-a": (
        "hammondman", 172683, 3222989, "a2.wav",
        "e73c93138bf080cefc84c2bb84518f5d6b65a4f882690676ecda752ad088f1da",
    ),
    "dum": (
        "hollandm", 691748, 5309408, "Dum1.wav",
        "f963486d027e436fa40348324a68f69d4b1d1edc624291e3dd98cafe08d6851c",
    ),
    "tak": (
        "hollandm", 691751, 5309408, "Tek1.wav",
        "99f467352e402913da0c6cfd9ef1255aec2c84009baed68995ed1a6f52135926",
    ),
}

# Measure the source fundamentals from the strongest harmonic near the attack.
# Move the two inner Hijaz degrees slightly closer together for this voicing.
OUD = [
    ("open-hat", "D3", "oud-c", 131.25, 50, 0, 0.80, 0.084),
    ("clap", "Eb3", "oud-c", 131.25, 51, 12, 0.77, 0.136),
    ("tom", "F#3", "oud-c", 131.25, 54, -12, 0.68, 0.14),
    ("rim", "G3", "oud-g", 97.625, 55, 0, 0.69, 0.148),
    ("shaker", "A3", "oud-a", 110.16, 57, 0, 0.77, 0.16),
]


def read_source(directory, key):
    path = directory / (key + ".mp3")
    author, sound, uploader, title, expected = SOURCES[key]
    if hashlib.sha256(path.read_bytes()).hexdigest() != expected:
        raise ValueError(f"Unexpected source hash for {path}")
    channels, rate = soundfile.read(path, always_2d=True)
    signal = channels.mean(axis=1)
    return signal, rate, {
        "author": author,
        "sourceTitle": title,
        "sourcePage": f"https://freesound.org/people/{author}/sounds/{sound}/",
        "sourcePreview": f"https://cdn.freesound.org/previews/{sound // 1000}/{sound}_{uploader}-hq.mp3",
        "sourceSha256": expected,
    }


def shape(signal, fade_in_ms, fade_out_ms):
    start = round(RATE * fade_in_ms / 1000)
    end = round(RATE * fade_out_ms / 1000)
    signal[:start] *= np.sin(np.linspace(0, np.pi / 2, start)) ** 2
    signal[-end:] *= np.cos(np.linspace(0, np.pi / 2, end)) ** 2
    return signal


def render_oud(source, rate, source_hz, target_hz, duration):
    onset = np.flatnonzero(np.abs(source) > 0.025 * np.max(np.abs(source)))[0]
    dry = source[max(0, onset - round(rate * 0.003)):]
    ratio = Fraction(RATE * source_hz / (rate * target_hz)).limit_denominator(500)
    dry = resample_poly(dry, ratio.numerator, ratio.denominator)
    length = round(duration * RATE)
    dry = np.pad(dry, (0, length))[:length].copy()
    dry = sosfilt(butter(2, 6800, "lowpass", fs=RATE, output="sos"), dry)
    reflections = dry.copy()
    for delay, gain in ((0.034, 0.12), (0.071, 0.09), (0.106, 0.05)):
        offset = round(RATE * delay)
        reflections[offset:] += dry[:-offset] * gain
    return shape(reflections, 1.0, 95)


def render_darbuka(source, rate, duration, cutoff, band):
    ratio = Fraction(RATE, rate)
    hit = resample_poly(source, ratio.numerator, ratio.denominator)
    hit = hit[:round(duration * RATE)]
    hit = sosfilt(butter(2, cutoff, band, fs=RATE, output="sos"), hit)
    return shape(hit, 0.65, 48)


def write_asset(role, label, filename, samples, trim, provenance):
    path = OUT / "audio" / (filename + ".wav")
    peak = np.max(np.abs(samples))
    pcm = np.rint(samples * (0.84 / peak) * 32767).astype("<i2")
    wavfile.write(path, RATE, pcm)
    data = path.read_bytes()
    return {
        "id": role,
        "label": label,
        "assetPath": path.relative_to(OUT).as_posix(),
        "sha256": hashlib.sha256(data).hexdigest(),
        "bytes": len(data),
        "sampleRate": RATE,
        "channels": 1,
        "frames": len(samples),
        "durationSeconds": len(samples) / RATE,
        "gainTrim": trim,
        "licenseId": "CC0-1.0",
        **provenance,
    }


def main(directory):
    (OUT / "audio").mkdir(parents=True, exist_ok=True)
    sources = {key: read_source(directory, key) for key in SOURCES}
    assets = []
    for role, label, name, length, cutoff, band, trim in (
        ("kick", "Darbuka Dum", "dum", 0.42, 6100, "lowpass", 0.16),
        ("snare", "Darbuka Tak", "tak", 0.28, 185, "highpass", 0.21),
    ):
        source, rate, provenance = sources[name]
        audio = render_darbuka(source, rate, length, cutoff, band)
        assets.append(write_asset(role, label, name, audio, trim, provenance))

    for role, pitch, name, source_hz, midi, cents, duration, trim in OUD:
        source, rate, provenance = sources[name]
        target_hz = 440 * 2 ** ((midi - 69 + cents / 100) / 12)
        audio = render_oud(source, rate, source_hz, target_hz, duration)
        assets.append(write_asset(
            role, f"Oud {pitch}", "oud-" + pitch.lower().replace("#", "s"),
            audio, trim, {**provenance, "targetHz": round(target_hz, 3), "cents": cents},
        ))

    manifest = {
        "id": "oud-darbuka",
        "name": "Oud & Darbuka",
        "credits": "Oud by hammondman, darbuka by hollandm and tambourine by dfeltch. CC0.",
        "license": "https://creativecommons.org/publicdomain/zero/1.0/",
        "sourceRecipe": "scripts/make-hilal-groove-kit.py",
        "processing": (
            "Decode HQ MP3, average channels and resample to mono 48 kHz. Tune the oud "
            "from measured source pitch, trim its onset and add short room reflections. "
            "Filter the darbuka, apply edge fades and quantize all seven edits to PCM16."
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
