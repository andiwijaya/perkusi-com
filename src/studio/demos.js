import { navigationHref } from "../app/routes.js";

export const cublakDemoId = "cublak-cublak-suweng";
export const kendangMasterDemoId = "kendang-master";
export const baliGrooveDemoId = "bali-groove";
export const jazzMasterDemoId = "jazz-master";
export const pepperJuiceDemoId = "pepper-juice";
export const goyangSenjaDemoId = "goyang-senja";
export const studioDemos = [
  goyangSenjaDemoId,
  pepperJuiceDemoId,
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
