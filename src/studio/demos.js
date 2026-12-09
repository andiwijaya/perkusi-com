import { navigationHref, siteOrigin } from "../app/routes.js";
import { messages } from "../i18n/messages.js";

export const cublakDemoId = "cublak-cublak-suweng";
export const kendangMasterDemoId = "kendang-master";
export const baliGrooveDemoId = "bali-groove";
export const jazzMasterDemoId = "jazz-master";
export const pepperJuiceDemoId = "pepper-juice";
export const goyangSenjaDemoId = "goyang-senja";
export const dentumFajarDemoId = "dentum-fajar";
export const hilalGrooveDemoId = "hilal-groove";
export const velvetVoltageDemoId = "velvet-voltage";
export const magicStringDemoId = "magic-string";
export const ngarakRameDemoId = "ngarak-rame";
export const chennaiCeriaDemoId = "chennai-ceria";
export const studioDemos = [
  chennaiCeriaDemoId,
  ngarakRameDemoId,
  magicStringDemoId,
  velvetVoltageDemoId,
  hilalGrooveDemoId,
  dentumFajarDemoId,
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

export function studioDemoWhatsAppHref(id, locale) {
  const copy = messages[locale];
  const title = copy[`studioDemo.${id}.title`];
  const text = copy["studioDemo.whatsappMessage"].replace("{title}", title);
  const link = siteOrigin + studioDemoHref(id, locale);
  return `https://wa.me/?text=${encodeURIComponent(`${text}\n${link}`)}`;
}
