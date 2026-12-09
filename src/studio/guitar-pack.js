import manifest from "../../internal/guitar-short/manifest.json";
import electricManifest from "../../internal/velvet-guitar/manifest.json";
import classicalManifest from "../../internal/magic-string/manifest.json";
import bansuriManifest from "../../internal/chennai-bansuri/manifest.json";
import guitarLicense from "../../internal/guitar-short/LICENSE.txt?url&no-inline";
import provenance from "../../internal/guitar-short/manifest.json?url&no-inline";
import electricProvenance from "../../internal/velvet-guitar/manifest.json?url&no-inline";
import classicalProvenance from "../../internal/magic-string/manifest.json?url&no-inline";
import { validatePack } from "../audio/sample-bank.js";
import { STUDIO_GUITAR_MAX_STEMS } from "../project/guitar.js";
const urls = import.meta.glob("../../internal/guitar-short/audio/*.wav", {
  eager: true,
  query: "?url",
  import: "default",
});
const electricUrls = import.meta.glob(
  "../../internal/velvet-guitar/audio/*.wav",
  {
    eager: true,
    query: "?url",
    import: "default",
  },
);
const classicalUrls = import.meta.glob(
  "../../internal/magic-string/audio/*.wav",
  {
    eager: true,
    query: "?url",
    import: "default",
  },
);
const bansuriUrls = import.meta.glob(
  "../../internal/chennai-bansuri/audio/*.wav",
  {
    eager: true,
    query: "?url",
    import: "default",
  },
);
export const guitarNotices = {
  license: guitarLicense,
  provenance,
  source: "https://freepats.zenvoid.org/Guitar/acoustic-guitar.html",
};
export const studioGuitarNotices = {
  ...guitarNotices,
  electricSource: electricManifest.source,
  electricProvenance,
  classicalProvenance,
  bansuriSource: bansuriManifest.source,
};
export function guitarPack() {
  return validatePack({
    schemaVersion: 1,
    id: manifest.id,
    kind: "one-shot",
    version: manifest.version,
    bpm: 120,
    beatsPerBar: 4,
    bars: 1,
    key: null,
    stems: manifest.assets.map((a) => ({
      ...a,
      url: urls["../../internal/guitar-short/" + a.assetPath],
    })),
  });
}
export function studioGuitarPack() {
  const acoustic = guitarPack();
  return validatePack(
    {
      ...acoustic,
      id: "studio-guitars",
      stems: [
        ...acoustic.stems,
        ...electricManifest.assets.map((asset) => ({
          ...asset,
          url: electricUrls["../../internal/velvet-guitar/" + asset.assetPath],
        })),
        ...classicalManifest.assets.map((asset) => ({
          ...asset,
          url: classicalUrls["../../internal/magic-string/" + asset.assetPath],
        })),
        ...bansuriManifest.assets.map((asset) => ({
          ...asset,
          url: bansuriUrls["../../internal/chennai-bansuri/" + asset.assetPath],
        })),
      ],
    },
    { maxStems: STUDIO_GUITAR_MAX_STEMS },
  );
}
