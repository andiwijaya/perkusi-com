import { navigationHref } from "../app/routes.js";

export const cublakDemoId = "cublak-cublak-suweng";
export const kendangMasterDemoId = "kendang-master";
export const baliGrooveDemoId = "bali-groove";
export const jazzMasterDemoId = "jazz-master";
export const studioDemos = [
  jazzMasterDemoId,
  baliGrooveDemoId,
  kendangMasterDemoId,
  cublakDemoId,
  "fusion",
  "malam",
  "bumi",
  "ruang",
  "arus",
];

export function studioDemoHref(id, locale) {
  return `${navigationHref("studio", locale)}?demo=${encodeURIComponent(id)}`;
}
