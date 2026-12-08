import manifest from "../../internal/guitar-short/manifest.json";
import electricManifest from "../../internal/velvet-guitar/manifest.json";
import guitarLicense from "../../internal/guitar-short/LICENSE.txt?url&no-inline";
import provenance from "../../internal/guitar-short/manifest.json?url&no-inline";
import electricProvenance from "../../internal/velvet-guitar/manifest.json?url&no-inline";
import { validatePack } from "../audio/sample-bank.js";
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
export const guitarNotices = {
  license: guitarLicense,
  provenance,
  source: "https://freepats.zenvoid.org/Guitar/acoustic-guitar.html",
};
export const studioGuitarNotices = {
  ...guitarNotices,
  electricSource: electricManifest.source,
  electricProvenance,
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
  return validatePack({
    ...acoustic,
    id: "studio-guitars",
    stems: [
      ...acoustic.stems,
      ...electricManifest.assets.map((asset) => ({
        ...asset,
        url: electricUrls["../../internal/velvet-guitar/" + asset.assetPath],
      })),
    ],
  });
}
