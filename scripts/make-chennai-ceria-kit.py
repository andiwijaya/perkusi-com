"""Make the Chennai Ceria one-shots from the pinned CC0 Freesound previews."""

import argparse
from fractions import Fraction
import hashlib
import json
from pathlib import Path

import numpy as np
import soundfile
from scipy.io import wavfile
from scipy.signal import butter, resample_poly, sosfilt


OUT = Path(__file__).resolve().parents[1] / "internal" / "chennai-ceria"
RATE = 48000
DHOLAK_AUTHOR = "curesforbrokenhearts"
SITAR_HZ = 169.22
SOURCES = {
    "dholak-low": (
        DHOLAK_AUTHOR, "DHOLAK (BASS SKIN)", 536872, 8738244,
        "d019860f98221f29105e676783019247472d4ce67d0a38848335a45ecfd41b3c",
    ),
    "dholak-high": (
        DHOLAK_AUTHOR, "DHOLAK (TREBLE SKIN)", 536871, 8738244,
        "396ee13252467dae1f4a8987abb391c3d4d02dbdc68731f36b86e356dbd83f53",
    ),
    "mridangam": (
        "ajaysm", "Mridangam Jati", 194579, 2385996,
        "622d628cff3770555196cffc7e8097185df1d0b4ef03a6d44c8963a85ba8cb38",
    ),
    "sitar": (
        "deleted_user_229898", "sitar01.flac", 42192, 229898,
        "03cb8c0b97453a24822212ed6c179127bbf90dd1809f711ee120c33cfab931a4",
    ),
}

DRUMS = [
    ("kick", "Dholak Bas", "dholak-low", 0, 0.22, 0.16, (47, 5900)),
    ("snare", "Dholak Treble", "dholak-high", 0, 0.18, 0.20, (106, 9600)),
    ("closed-hat", "Mridangam", "mridangam", 0.112, 0.180, 0.086, (180, 6700)),
]
SITAR = [
    ("clap", "D3", "d3", 146.832, 0.15),
    ("tom", "E3", "e3", 164.814, 0.14),
    ("rim", "F#3", "fs3", 184.997, 0.15),
    ("shaker", "A3", "a3", 220, 0.15),
]


def load(directory, source):
    name = directory / f"{source}.mp3"
    author, title, sound, account, digest = SOURCES[source]
    if hashlib.sha256(name.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Unexpected source hash for {name}")
    channels, rate = soundfile.read(name, always_2d=True)
    return channels.mean(axis=1), rate, {
        "licenseId": "CC0-1.0",
        "author": author,
        "sourceTitle": title,
        "sourcePage": f"https://freesound.org/people/{author}/sounds/{sound}/",
        "sourcePreview": f"https://cdn.freesound.org/previews/{sound // 1000}/{sound}_{account}-hq.mp3",
        "sourceSha256": digest,
    }


def derive(recording, role, label, filename, offset, duration, trim, band, pitch=None):
    mono, rate, origin = recording
    pitch_ratio = SITAR_HZ / pitch if pitch else 1
    ratio = Fraction(RATE * pitch_ratio / rate).limit_denominator(500)
    frames = round(duration * RATE)
    start = round(offset * rate)
    end = start + round(frames / ratio) + 32
    hit = resample_poly(mono[start:end], ratio.numerator, ratio.denominator)[:frames]
    hit = sosfilt(butter(2, band, btype="bandpass", fs=RATE, output="sos"), hit)
    attack = 28
    tail = round(RATE * (0.14 if pitch else 0.035))
    hit[:attack] *= np.sin(np.linspace(0, np.pi / 2, attack)) ** 2
    hit[-tail:] *= np.cos(np.linspace(0, np.pi / 2, tail)) ** 2
    audio = np.rint(hit * (0.82 / np.max(np.abs(hit))) * 32767).astype("<i2")
    path = OUT / "audio" / f"{filename}.wav"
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
        "frames": frames,
        "durationSeconds": duration,
        "gainTrim": trim,
        **origin,
        "sourceStartSeconds": offset,
        "eqBandHz": band,
        **({"measuredSourcePitchHz": SITAR_HZ, "targetPitchHz": pitch} if pitch else {}),
    }


def main(directory):
    (OUT / "audio").mkdir(parents=True, exist_ok=True)
    assets = [
        derive(load(directory, name), role, label, name, offset, duration, gain, band)
        for role, label, name, offset, duration, gain, band in DRUMS
    ]
    sitar = load(directory, "sitar")
    assets.extend(
        derive(sitar, role, f"Sitar {label}", f"sitar-{name}", .047, .64, gain, (115, 7100), pitch)
        for role, label, name, pitch, gain in SITAR
    )
    manifest = {
        "id": "dholak-sitar",
        "name": "Dholak, Mridangam & Sitar",
        "credits": "CC0 dholak by curesforbrokenhearts, mridangam by ajaysm, sitar by deleted_user_229898, and tambourine by dfeltch (reused from Goyang Senja).",
        "license": "https://creativecommons.org/publicdomain/zero/1.0/",
        "sourceRecipe": "scripts/make-chennai-ceria-kit.py",
        "processing": "Trim individual hits from public HQ previews, average channels, resample/pitch-shift, filter, fade and peak-scale to 48 kHz signed mono PCM16. Four sitar notes share the isolated first pluck.",
        "assets": assets,
    }
    (OUT / "manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_directory", type=Path)
    main(parser.parse_args().source_directory)
