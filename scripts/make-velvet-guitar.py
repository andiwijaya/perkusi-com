"""Prepare the CC0 FreePats jazz-guitar notes and two bends for Rhythm Studio.

Pass a directory containing the three FLAC files in SOURCES.
"""

import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
import soundfile
from scipy.io import wavfile
from scipy.signal import butter, sosfilt


OUT = Path(__file__).resolve().parents[1] / "internal" / "velvet-guitar"
RATE = 48000
COMMIT = "9a5430a220725ee26f272f62de1381de8da982ed"
SOURCE = "https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html"
RAW = f"https://raw.githubusercontent.com/freepats/electric-guitar-FSBS-jazz/{COMMIT}"
SOURCES = {
    "e4": ("E4_s6_01.flac", "90bfb47b389d3a9c8fef45fb11e4ed7645a8e460cfaad1cad0b276200f3f90d9"),
    "b4": ("B4_s6_01.flac", "6b4925844e8086e2e1c11ac4b664f59d755be5d61322e8f6c374d117dc2a595e"),
    "d5": ("D5_s6_01.flac", "4902833b42540db83d7a4a72b0ab982dd81e8dc2cf4899e490a5706cd6422d32"),
}


def read_note(directory, root):
    filename, digest = SOURCES[root]
    path = directory / filename
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Unexpected FreePats source hash for {path}")
    channels, rate = soundfile.read(path, always_2d=True)
    if rate != RATE:
        raise ValueError(f"Unexpected source sample rate for {path}")
    return channels[:2 * RATE].mean(axis=1), {
        "sourceUrl": f"{RAW}/samples/bridge/{filename}",
        "sourceSha256": digest,
    }


def bend(note, length, initial_offset, vibrato_speed):
    time = np.arange(round(length * RATE)) / RATE
    lift = np.clip((time - 0.046) / 0.185, 0, 1)
    smooth_lift = lift ** 2 * (3 - 2 * lift)
    vibrato = np.clip((time - 0.22) / 0.19, 0, 1)
    vibrato *= 0.22 * np.sin(2 * np.pi * vibrato_speed * (time - 0.22))
    semitones = initial_offset + 2 * smooth_lift + vibrato
    positions = np.cumsum(2 ** (semitones / 12))
    return np.interp(positions, np.arange(note.size), note, right=0)


def prepare(note, end_ms):
    note = sosfilt(
        butter(2, (95, 5100), btype="bandpass", fs=RATE, output="sos"),
        note,
    )
    # Keep the attack up front and give the sustained notes a small room tail.
    result = note.copy()
    for delay, gain in ((0.029, 0.12), (0.061, 0.08), (0.097, 0.06)):
        offset = round(RATE * delay)
        result[offset:] += note[:-offset] * gain
    attack, release = 48, round(RATE * end_ms / 1000)
    result[:attack] *= np.sin(np.linspace(0, np.pi / 2, attack)) ** 2
    result[-release:] *= np.cos(np.linspace(0, np.pi / 2, release)) ** 2
    return result


def write_asset(sample_id, audio, provenance, articulation):
    path = OUT / "audio" / f"{sample_id}.wav"
    peak = np.max(np.abs(audio))
    samples = np.rint(audio * (0.83 / peak) * 32767).astype("<i2")
    wavfile.write(path, RATE, samples)
    data = path.read_bytes()
    return {
        "id": sample_id,
        "assetPath": path.relative_to(OUT).as_posix(),
        "sha256": hashlib.sha256(data).hexdigest(),
        "bytes": len(data),
        "sampleRate": RATE,
        "channels": 1,
        "frames": len(samples),
        "durationSeconds": len(samples) / RATE,
        "gainTrim": 0.43,
        "licenseId": "CC0-1.0",
        "articulation": articulation,
        **provenance,
    }


def main(directory):
    (OUT / "audio").mkdir(parents=True, exist_ok=True)
    sources = {root: read_note(directory, root) for root in SOURCES}
    assets = []
    for root, (note, provenance) in sources.items():
        sample = prepare(note[:round(1.18 * RATE)], 110)
        assets.append(write_asset("electric-" + root, sample, provenance, "picked"))
    for root, sample_id, start, speed in (
        ("b4", "electric-a4-bend", -4, 5.4),
        ("d5", "electric-e5-bend", 0, 5.8),
    ):
        note, provenance = sources[root]
        sample = prepare(bend(note, 1.48, start, speed), 140)
        assets.append(write_asset(sample_id, sample, provenance, "whole-step bend and vibrato"))
    manifest = {
        "id": "velvet-electric-guitar",
        "title": "FSBS Electric Guitar Clean #2 (Jazz)",
        "author": "FreePats project",
        "source": SOURCE,
        "sourceCommit": COMMIT,
        "license": "https://creativecommons.org/publicdomain/zero/1.0/",
        "processing": (
            "Downmix to mono, trim to one-shots, band-pass, add short reflections and edge "
            "fades, peak-scale, and quantize to PCM16. Two edits use a rising two-semitone "
            "position ramp with post-bend vibrato."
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
