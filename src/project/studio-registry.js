import manifest from "../../internal/studio-kits/manifest.json" with { type: "json" };
import v3 from "../../internal/v3-sounds/manifest.json" with { type: "json" };
import baliKit from "../../internal/bali-groove/manifest.json" with { type: "json" };
import jazzKit from "../../internal/jazz-master/manifest.json" with { type: "json" };
import sulingKit from "../../internal/goyang-senja/manifest.json" with { type: "json" };
import roomDrums from "../../internal/dentum-fajar/manifest.json" with { type: "json" };
import hilalSounds from "../../internal/hilal-groove/manifest.json" with { type: "json" };
import rebanaSounds from "../../internal/ngarak-rame/manifest.json" with { type: "json" };
import chennaiSounds from "../../internal/chennai-ceria/manifest.json" with { type: "json" };

const [kick, , hat, , crash] = jazzKit.assets;
const { snare, highTom, floorTom, gangsa, gong } = roomDrums.assets;
export const drumGamelanKit = {
  ...roomDrums,
  assets: [
    { ...kick, directory: "jazz-master", gainTrim: 0.22 },
    snare,
    { ...hat, directory: "jazz-master" },
    { ...crash, id: "open-hat", directory: "jazz-master" },
    highTom,
    floorTom,
    gangsa,
    gong,
  ],
};

const tambourine = sulingKit.assets.find(({ id }) => id === "shaker");
const [dum, tak, ...oudNotes] = hilalSounds.assets;
export const oudDarbukaKit = {
  ...hilalSounds,
  assets: [
    dum,
    tak,
    { ...tambourine, id: "closed-hat", directory: "goyang-senja" },
    ...oudNotes,
  ],
};

const [oudD, oudEb, oudFs, , oudA] = oudNotes;
export const rebanaOudKit = {
  ...rebanaSounds,
  assets: [
    ...rebanaSounds.assets,
    {
      ...tambourine,
      id: "open-hat",
      label: "Kerincing",
      directory: "goyang-senja",
    },
    { ...oudD, id: "clap", gainTrim: 0.145, directory: "hilal-groove" },
    { ...oudEb, id: "tom", directory: "hilal-groove" },
    { ...oudFs, id: "rim", directory: "hilal-groove" },
    { ...oudA, directory: "hilal-groove" },
  ],
};

const [dholakLow, dholakHigh, mridangam, ...sitarNotes] = chennaiSounds.assets;
export const dholakSitarKit = {
  ...chennaiSounds,
  assets: [
    dholakLow,
    dholakHigh,
    mridangam,
    { ...tambourine, id: "open-hat", directory: "goyang-senja" },
    ...sitarNotes,
  ],
};

export { baliKit, jazzKit, sulingKit };
export const compositionRegistry = {
  ...manifest,
  kind: "studio",
  composition: true,
  kits: [
    ...manifest.kits,
    ...v3.kits,
    baliKit,
    jazzKit,
    sulingKit,
    drumGamelanKit,
    oudDarbukaKit,
    rebanaOudKit,
    dholakSitarKit,
  ],
};
