import v3 from "../../internal/v3-sounds/manifest.json";
import manifest from "../../internal/studio-kits/manifest.json";
import { validatePack } from "../audio/sample-bank.js";
import { validateStudioCatalog } from "../audio/studio-catalog.js";
import {
  baliKit,
  compositionRegistry,
  dholakSitarKit,
  drumGamelanKit,
  jazzKit,
  oudDarbukaKit,
  rebanaOudKit,
  sulingKit,
} from "../project/studio-registry.js";
validateStudioCatalog(manifest);
export const studioCatalog = compositionRegistry;
const assets = import.meta.glob(
  [
    "../../internal/studio-kits/audio/*.wav",
    "../../internal/v3-sounds/audio/*.wav",
    "../../internal/bali-groove/audio/*.wav",
    "../../internal/jazz-master/audio/*.wav",
    "../../internal/goyang-senja/audio/*.wav",
    "../../internal/dentum-fajar/audio/*.wav",
    "../../internal/hilal-groove/audio/*.wav",
    "../../internal/ngarak-rame/audio/*.wav",
    "../../internal/chennai-ceria/audio/*.wav",
  ],
  { eager: true, query: "?url", import: "default" },
);
const kitDirectories = {
  fusion: "v3-sounds",
  [baliKit.id]: "bali-groove",
  [jazzKit.id]: "jazz-master",
  [sulingKit.id]: "goyang-senja",
  [drumGamelanKit.id]: "dentum-fajar",
  [oudDarbukaKit.id]: "hilal-groove",
  [rebanaOudKit.id]: "ngarak-rame",
  [dholakSitarKit.id]: "chennai-ceria",
};
export function instrumentPack() {
  return validatePack({
    schemaVersion: 1,
    id: "bilah",
    kind: "one-shot",
    version: "1.0.0",
    bpm: 120,
    beatsPerBar: 4,
    bars: 1,
    key: null,
    stems: v3.instrument.assets.map((a) => ({
      ...a,
      url: assets["../../internal/v3-sounds/" + a.assetPath],
    })),
  });
}
export function studioPack(variant = 1) {
  const kit = studioCatalog.kits[variant - 1];
  if (!kit) throw new Error("Unknown studio kit");
  const directory = kitDirectories[kit.id] ?? "studio-kits";
  return validatePack({
    schemaVersion: 1,
    id: "studio-kits",
    kind: "one-shot",
    version: manifest.version,
    bpm: 120,
    beatsPerBar: 4,
    bars: 1,
    key: null,
    stems: kit.assets.map((a) => ({
      ...a,
      id: a.id,
      variant,
      url: assets[`../../internal/${a.directory ?? directory}/${a.assetPath}`],
    })),
  });
}
