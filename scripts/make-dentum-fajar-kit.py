"""Build the five edited CC0 one-shots used by the Dentum Fajar Studio kit."""

import hashlib
import json
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "internal" / "dentum-fajar"
RATE = 48000
CC0 = "https://creativecommons.org/publicdomain/zero/1.0/"

ARUS_SNARE = "internal/studio-kits/audio/arus-snare.wav"
BRUSH = "internal/jazz-master/audio/jazz-brush.wav"
TOM = "internal/jazz-master/audio/jazz-tom.wav"
GANGSA = "internal/bali-groove/audio/bali-gangsa-3.wav"
GONG = "internal/bali-groove/audio/bali-gong.wav"


def source(path):
    rate, samples = wavfile.read(ROOT / path)
    assert rate == RATE and samples.dtype == np.int16 and samples.ndim == 1
    return samples.astype(np.float64) / 32768


def peak_scale(samples, target):
    return samples * (target / np.max(np.abs(samples)))


def fade(samples, fade_in, fade_out):
    samples[:fade_in] *= np.sin(np.linspace(0, np.pi / 2, fade_in)) ** 2
    samples[-fade_out:] *= np.cos(np.linspace(0, np.pi / 2, fade_out)) ** 2
    return samples


def room(dry, duration, amount, seed):
    # Keep the crack dry, then gate a band-limited diffuse room after the hit.
    rng = np.random.default_rng(seed)
    reflection = rng.standard_normal(round(RATE * 0.3))
    reflection = sosfilt(
        butter(2, (170, 5700), fs=RATE, btype="bandpass", output="sos"),
        reflection,
    )
    reflection *= np.exp(-np.arange(reflection.size) / (RATE * 0.16))
    reflection = np.pad(reflection, (round(RATE * 0.019), 0))
    for delay, strength in ((0.023, 4), (0.037, -3), (0.053, 2)):
        reflection[round(RATE * delay)] += strength
    length = round(RATE * duration)
    wet = fftconvolve(dry, reflection)[:length]
    wet = fade(peak_scale(wet, amount), 96, 1800)
    direct = np.zeros(length)
    direct[:min(length, len(dry))] = dry[:length]
    return direct + wet


def write_asset(role, label, filename, samples, trim, sources, processing):
    path = OUT / "audio" / (filename + ".wav")
    samples = fade(samples, 48, 1500)
    pcm = np.rint(peak_scale(samples, 0.83) * 32767).astype("<i2")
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
        "frames": len(pcm),
        "durationSeconds": len(pcm) / RATE,
        "gainTrim": trim,
        "licenseId": "CC0-1.0",
        "sources": sources,
        "processing": processing,
    }


def main():
    (OUT / "audio").mkdir(parents=True, exist_ok=True)
    brush = source(BRUSH)
    snare = peak_scale(np.pad(source(ARUS_SNARE), (0, len(brush)))[:len(brush)], 0.92)
    snare += peak_scale(brush, 0.22)
    high_tom = resample_poly(source(TOM), 4, 5)
    floor_tom = resample_poly(source(TOM), 5, 4)
    assets = {
        "snare": write_asset(
            "snare", "Room Snare", "room-snare",
            room(snare, 0.33, 0.51, 217), 0.27, [ARUS_SNARE, BRUSH],
            "Layer synthesized snare and recorded brush, then mix in a short gated room.",
        ),
        "highTom": write_asset(
            "clap", "Rack Tom", "rack-tom",
            room(peak_scale(high_tom, 0.88), 0.42, 0.39, 219), 0.25, [TOM],
            "Resample 4:5 for higher pitch and add gated room.",
        ),
        "floorTom": write_asset(
            "tom", "Floor Tom", "floor-tom",
            room(peak_scale(floor_tom, 0.88), 0.56, 0.43, 221), 0.28, [TOM],
            "Resample 5:4 for lower pitch and add gated room.",
        ),
        "gangsa": write_asset(
            "rim", "Gangsa A", "gangsa-a",
            resample_poly(source(GANGSA), 44, 45), 0.185, [GANGSA],
            "Resample 44:45 to align the main partial with A5.",
        ),
        "gong": write_asset(
            "shaker", "Gong D", "gong-d",
            resample_poly(source(GONG), 71, 75), 0.20, [GONG],
            "Resample 71:75 to align the main partial with D2.",
        ),
    }
    manifest = {
        "id": "drum-gamelan",
        "name": "Drum & Gamelan",
        "credits": (
            "Perkusi.com original snare synthesis, jannevse (brush), "
            "soneproject (kick, hi-hat, crash and tom), and Chris Polcyn "
            "(Bwana Kumala gamelan). CC0 sources and edits."
        ),
        "license": CC0,
        "sourceRecipe": "scripts/make-dentum-fajar-kit.py",
        "assets": assets,
    }
    (OUT / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8",
    )


if __name__ == "__main__":
    main()
