import { navigationHref } from "../app/routes.js";

export const cublakDemoId = "cublak-cublak-suweng";
export const kendangMasterDemoId = "kendang-master";
export const studioDemos = [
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
