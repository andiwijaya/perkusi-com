import { studioMessages, studioRoleNames } from "./messages.js";
import { messages } from "../i18n/messages.js";
import { STUDIO_ROLES } from "../project/studio-model.js";
import { navigationHref } from "../app/routes.js";
import { legacyRecoveryHref } from "../app/legacy-recovery-link.js";
import { renderPadGroups } from "./live-pads.js";
import { renderStudioPreload } from "./preload-page.js";
import {
  renderTutorial,
  renderStudioPractice,
  tutorialLink,
  tutorialReturn,
  tutorialNote,
} from "../tutorials/page.js";
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function renderStudio(locale) {
  const c = studioMessages[locale],
    t = (k) => esc(c[k]);
  const copy = (k, tag = "span", attrs = "") =>
    `<${tag} data-st-copy="${k}" ${attrs}>${t(k)}</${tag}>`;
  const button = (id, k, extra = "") =>
    `<button type="button" id="st-${id}" ${extra}>${copy(k)}</button>`;
  const range = (id, k, min, max, step, value) =>
    `<label>${copy(k)}<input id="st-${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"><output for="st-${id}" id="st-${id}-value">${value}</output></label>`;
  const groupFor = (step) => Math.floor(step / 4);
  const stepGroups = `<div class="st-step-groups" role="group" aria-label="${t("stepGroups")}" data-st-label="stepGroups">${Array.from({ length: 4 }, (_, i) => `<button type="button" data-st-select-group="${i}" aria-controls="st-grid" aria-pressed="${i === 0}">${i * 4 + 1}–${i * 4 + 4}</button>`).join("")}</div>`;
  const jump = (id, key) => `<a data-st-jump href="#st-${id}">${copy(key)}</a>`;
  const grid = STUDIO_ROLES.map(
    (role, i) =>
      `<tr><th scope="row"><span data-st-role="${i}">${esc(studioRoleNames[locale][i])}</span></th>${Array.from({ length: 16 }, (_, s) => `<td data-st-group="${groupFor(s)}" class="${s % 4 === 0 ? "st-quarter" : ""}"><button type="button" class="st-step" data-st-step="${role}:${s}" aria-pressed="false" aria-label="${esc(studioRoleNames[locale][i])} ${t("step")} ${s + 1}" ${s ? 'tabindex="-1"' : ""}><span class="st-dot" aria-hidden="true"></span><span class="st-velocity" aria-hidden="true"></span></button></td>`).join("")}</tr>`,
  ).join("");
  const mixer = STUDIO_ROLES.map(
    (role, i) =>
      `<div class="st-mixer-track" data-st-mixer="${role}"><strong data-st-role="${i}">${esc(studioRoleNames[locale][i])}</strong><div class="st-mix-toggles"><button type="button" data-st-mute="${role}" aria-pressed="false">${copy("mute")}</button><button type="button" data-st-solo="${role}" aria-pressed="false">${copy("solo")}</button></div><label>${copy("volume")}<input data-st-volume="${role}" type="range" min="0" max="1" step="0.01" value="0.8"><output data-st-volume-value="${role}">80%</output></label><label>${copy("pan")}<input data-st-pan="${role}" type="range" min="-1" max="1" step="0.05" value="0"><output data-st-pan-value="${role}">0</output></label></div>`,
  ).join("");
  const heading = (key, tag = "h2") => copy(key, tag);
  const title = `<div class="st-session"><h1><span class="st-sr-only">Rhythm Studio · </span><span id="st-opened-title">Ruang 01</span></h1><a href="#tutorial" data-tutorial-jump>${copy("helpShort")}</a></div>`;
  const credits = `<details id="st-cublak-credit" class="st-panel st-help" hidden>${copy("credits", "summary")}<p>${copy("cublakOrigin")} · <a href="https://sdnsudirman.sch.id/upload/upload-website/file/44915347Seni-Musik-BG-KLS-V.pdf#page=158">${copy("cublakScore")}</a> · ${copy("cublakKendhang")} (<a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>)</p></details>
  <details id="st-bali-credit" class="st-panel st-help" hidden>${copy("credits", "summary")}<p>${copy("baliOrigin")} <a href="https://freesound.org/people/cpolcyn/packs/12954/">Bwana Kumala</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></p></details>
  <details id="st-jazz-credit" class="st-panel st-help" hidden>${copy("credits", "summary")}<p>${copy("jazzOrigin")} <a href="https://freesound.org/people/Sajmund/sounds/132403/">Sajmund</a> · <a href="https://freesound.org/people/jannevse/sounds/614386/">Janne Leimola</a> · <a href="https://freesound.org/people/soneproject/packs/25895/">soneproject</a></p></details>
  <details id="st-suling-credit" class="st-panel st-help" hidden>${copy("credits", "summary")}<p>${copy("sulingOrigin")} <a href="https://freesound.org/people/lamuk/sounds/159676/">Seruling Sunda</a> · <a href="https://freesound.org/people/dfeltch/sounds/171658/">Tambourine one shot</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></p></details>
  <details id="st-drum-gamelan-credit" class="st-panel st-help" hidden>${copy("credits", "summary")}<p>${copy("drumGamelanOrigin")} <a href="https://freesound.org/people/soneproject/packs/25895/">soneproject</a> · <a href="https://freesound.org/people/jannevse/sounds/614386/">Janne Leimola</a> · <a href="https://freesound.org/people/cpolcyn/packs/12954/">Bwana Kumala</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></p></details>
  <details id="st-oud-darbuka-credit" class="st-panel st-help" hidden>${copy("credits", "summary")}<p>${copy("oudDarbukaOrigin")} <a href="https://freesound.org/people/hammondman/sounds/172684/">hammondman</a> · <a href="https://freesound.org/people/hollandm/sounds/691748/">hollandm</a> · <a href="https://freesound.org/people/dfeltch/sounds/171658/">dfeltch</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></p></details>
  <details id="st-rebana-oud-credit" class="st-panel st-help" hidden>${copy("credits", "summary")}<p>${copy("rebanaOudOrigin")} <a href="https://freesound.org/people/rivv3t/packs/5754/">rivv3t</a> · <a href="https://freesound.org/people/hammondman/sounds/172684/">hammondman</a> · <a href="https://freesound.org/people/dfeltch/sounds/171658/">dfeltch</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></p></details>
  <details id="st-dholak-sitar-credit" class="st-panel st-help" hidden>${copy("credits", "summary")}<p>${copy("dholakSitarOrigin")} <a href="https://freesound.org/people/curesforbrokenhearts/sounds/536872/">Dholak (bass)</a> · <a href="https://freesound.org/people/curesforbrokenhearts/sounds/536871/">Dholak (treble)</a> · <a href="https://freesound.org/people/ajaysm/sounds/194579/">Mridangam</a> · <a href="https://freesound.org/people/deleted_user_229898/sounds/42192/">Sitar</a> · <a href="https://freesound.org/people/dfeltch/sounds/171658/">dfeltch</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></p></details>`;
  const transport = `<div id="st-controls" class="st-dock" tabindex="-1"><section class="st-transport" aria-label="${t("transport")}" data-st-label="transport">
    <div class="st-buttons">${button("play", "play", 'class="st-primary"')}${button("pause", "pause")}${button("stop", "stopShort", `aria-label="${t("stop")}" data-st-label="stop"`)}</div>
    <label><input id="st-bpm" type="number" min="60" max="180" step="1" value="110" inputmode="numeric" aria-label="${t("tempo")}" data-st-label="tempo"> BPM</label>
    <span id="st-position" aria-hidden="true">1 : 1</span></section>
    <p id="st-status" class="st-sr-only" role="status" aria-live="polite"></p>${renderStudioPreload(locale)}<p id="st-sound-hint" role="status" hidden></p>
    <nav class="st-workspace-nav" aria-label="${t("navigation")}" data-st-label="navigation">${jump("patterns", "pattern")}${jump("chain", "arrange")}${jump("mixer", "mixer")}${jump("project", "project")}<a data-st-jump href="#st-wav">WAV</a></nav></div>`;
  const patterns = `<section id="st-patterns" class="st-panel st-patterns tutorial-destination" tabindex="-1"><div class="st-pattern-toolbar"><label>${copy("pattern")}<select id="st-pattern"><option value="p1">A</option></select></label><div class="st-buttons">${button("undo", "undo")}${jump("sounds", "demoShort")}</div></div>
    ${stepGroups}<div id="st-grid" class="st-grid-scroll" data-st-visible-group="0" tabindex="0" role="region" aria-label="${t("sequencer")}" data-st-label="sequencer"><table class="st-grid"><thead><tr><th scope="col">${copy("instrument")}</th>${Array.from({ length: 16 }, (_, i) => `<th scope="col" data-st-group="${groupFor(i)}" data-st-head="${i}" class="${i % 4 === 0 ? "st-quarter" : ""}">${i + 1}</th>`).join("")}</tr></thead><tbody>${grid}</tbody></table></div>
    <div class="st-pattern-links">${button("redo", "redo")}${jump("instruments", "instrument")}${jump("pads", "padsShort")}</div>
    <details id="st-pattern-actions" class="st-pattern-actions" open>${copy("patternActions", "summary")}<div class="st-pattern-controls"><label>${copy("patternName")}<input id="st-pattern-name" maxlength="80" value="A"></label>${button("rename", "rename")}${button("new", "newPattern")}${button("duplicate", "duplicate")}${button("clear", "clear")}${button("delete-pattern", "delete")}</div></details>
    <div id="st-sounds" class="st-sound-controls tutorial-destination" tabindex="-1"><label>${copy("kit")}<select id="st-kit"><option value="ruang">${t("ruang")}</option><option value="arus">${t("arus")}</option></select></label><label>${copy("demoKind")}<select id="st-demo-kind"><option value="ruang">Ruang</option><option value="arus">Arus</option></select></label>${button("demo", "demo")}<a id="st-demo-share" class="demo-whatsapp" target="_blank" rel="noopener noreferrer" hidden>${esc(messages[locale]["studioDemo.whatsapp"])}</a></div>
    ${renderStudioPractice(locale)}<div class="tutorial-continue">${tutorialLink(locale, "st-controls", "tutorial.controls")}${tutorialLink(locale, "st-chain", "tutorial.studio.afterGrid")}</div></section>`;
  const chain = `<section id="st-chain" class="st-panel st-chain tutorial-destination" tabindex="-1"><div class="st-panel-top">${heading("chain")}<label>${copy("chainMode")}<input id="st-chain-mode" type="checkbox"></label></div>${copy("chainHint", "p", 'class="st-hint"')}<div id="st-chain-list"></div>${button("add-chain", "addChain")}<p>${copy("duration")} <output id="st-duration">2.18 s</output></p><div class="tutorial-continue">${tutorialLink(locale, "st-project", "tutorial.studio.afterChain")}${tutorialReturn(locale, 5)}</div></section>`;
  const padPanel = `<section id="st-pads" class="st-panel st-live-pads tutorial-destination" tabindex="-1">${heading("pads")}${copy("padsHint", "p", 'class="st-hint"')}${renderPadGroups(locale)}<label class="st-quantize"><input id="st-quantize" type="checkbox" checked>${copy("quantize")}</label>${copy("quantizeHint", "p", 'class="st-hint"')}</section>`;
  const projectPanel = `<section id="st-project" class="st-panel st-project tutorial-destination" tabindex="-1">${heading("projects")}${tutorialNote(locale, "tutorial.studio.exportHint")}${tutorialReturn(locale, 6)}${copy("projectHint", "p", 'class="st-hint"')}<div class="st-project-columns"><div id="st-wav" class="tutorial-destination" tabindex="-1">${button("render", "render", 'class="st-primary"')}${button("cancel", "cancel", "hidden")}<progress id="st-progress" max="1" value="0" hidden></progress><p id="st-project-status" role="status" aria-live="polite">${t("idle")}</p><div id="st-result" hidden><p>${copy("readyFile")} <b id="st-filename"></b></p><div class="st-buttons">${button("wav-download", "download")}${button("share", "shareDownload")}</div></div></div><div><label>${copy("titleLabel")}<input id="st-title" maxlength="80" value="Ruang 01"></label><div class="st-buttons">${button("save", "save")}${button("project-download", "downloadProject")}</div><label>${copy("choose")}<select id="st-saved"><option value="">${t("choose")}</option></select></label><div class="st-buttons">${button("load", "load", "disabled")}${button("open-separate", "openSeparate", "disabled")}${button("saved-delete", "remove", "disabled")}${button("import", "importProject")}</div><input id="st-file" type="file" accept=".perkusi.json,application/json" aria-label="${t("file")}" hidden>${copy("fileHint", "p", 'class="st-hint"')}</div></div></section>`;
  const html = `<main id="main" class="studio-page wrap" tabindex="-1">${transport}${title}<div id="st-separate-notice"></div>${tutorialReturn(locale, 4)}<div class="studio-workspace"><div class="st-compose">${patterns}${chain}<section id="st-song" class="st-panel st-song tutorial-destination" tabindex="-1"></section>${padPanel}</div><aside id="st-mixer" class="st-panel st-mixer tutorial-destination" tabindex="-1">${heading("mixer")}<div class="st-mixer-settings">${range("swing", "swing", 0, 0.5, 0.01, 0)}${range("master", "master", 0, 0.75, 0.01, 0.65)}</div><div class="st-mixer-rows">${mixer}</div></aside></div>${projectPanel}${renderTutorial("studio", locale)}${credits}<details class="st-panel st-help"><summary data-st-copy="help">${t("help")}</summary>${copy("helpCopy", "p")}${copy("shortcuts", "p")}</details><div class="st-foot"><a data-route="beatbox" href="${navigationHref("beatbox", locale)}" data-st-copy="back">${t("back")}</a><a data-st-recovery href="${legacyRecoveryHref(locale)}" data-st-copy="canonicalRecovery">${t("canonicalRecovery")}</a><a href="/V3-SOUNDS-LICENSE.txt" data-st-copy="sounds">${t("sounds")}</a></div><noscript>${t("jsRequired")}</noscript></main>`;
  return html
    .replace(/\sdisabled\b/g, "")
    .replace(/<(button|input|select)(?=[\s>])/g, "<$1 disabled");
}
