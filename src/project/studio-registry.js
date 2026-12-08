import manifest from "../../internal/studio-kits/manifest.json" with { type: "json" };
import v3 from "../../internal/v3-sounds/manifest.json" with { type: "json" };
import baliKit from "../../internal/bali-groove/manifest.json" with { type: "json" };
import jazzKit from "../../internal/jazz-master/manifest.json" with { type: "json" };
import sulingKit from "../../internal/goyang-senja/manifest.json" with { type: "json" };
export { baliKit, jazzKit, sulingKit };
export const compositionRegistry = {
  ...manifest,
  kind: "studio",
  composition: true,
  kits: [...manifest.kits, ...v3.kits, baliKit, jazzKit, sulingKit],
};
