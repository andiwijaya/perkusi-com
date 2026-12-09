import {
  electricGuitarPitches,
  extendedNylonPitches,
  bansuriPitches,
  guitarPitchesForCredits,
  studioPitches,
  harmonyCredits,
  notePitches,
  withBansuriCredits,
} from "../project/studio-harmony.js";
const copy = {
  id: {
    title: "Gitar nylon",
    electricTitle: "Gitar nylon & elektrik",
    bansuriTitle: "Suling bansuri & gitar",
    bansuriGroup: "Suling bansuri",
    extraPitch: "Nada tambahan",
    nylonGroup: "Gitar nylon",
    electricGroup: "Gitar elektrik",
    choosePitch: "Pilih nada",
    scope:
      "Pilih nada lalu ketuk langkah pada pola {pattern}. Aktifkan Akor untuk menambah atau melepas nada satu per satu. Durasi dihitung dalam langkah hingga sampel berakhir. Nada tambahan memakai transposisi sampel FreePats.",
    bansuriScope:
      "Pilih nada suling atau gitar, lalu ketuk langkah pada pola {pattern}. Durasi dihitung dalam langkah.",
    length: "Durasi (langkah)",
    natural: "Alami",
    chord: "Akor",
    velocity: "Kekuatan nada",
    step: "Langkah",
    mix: "Mix gitar — seluruh proyek",
    bansuriMix: "Mix suling & gitar",
    volume: "Volume",
    pan: "Pan",
    mute: "Bisukan",
    solo: "Solo",
    credits: "Sumber & lisensi gitar",
    bansuriCredits: "Sumber & lisensi suling dan gitar",
    license: "Lisensi CC0",
    provenance: "Asal, perubahan & hash sampel",
    source: "Sumber FreePats — Nylon Guitar",
    electricSource: "Sumber FreePats — FSBS Electric Guitar",
    electricProvenance: "Asal, perubahan & hash sampel elektrik",
    classicalProvenance: "Asal, perubahan & hash nada nylon tambahan",
    bansuriSource: "Sampel bansuri — Ninad_P (CC0)",
  },
  en: {
    title: "Nylon guitar",
    electricTitle: "Nylon & electric guitar",
    bansuriTitle: "Bansuri flute & guitar",
    bansuriGroup: "Bansuri flute",
    extraPitch: "Additional pitches",
    nylonGroup: "Nylon guitar",
    electricGroup: "Electric guitar",
    choosePitch: "Choose a pitch",
    scope:
      "Choose a pitch and tap a step in pattern {pattern}. Enable Chords to add or remove individual pitches. Duration is in steps, up to the end of the sample. Additional pitches transpose the FreePats recordings.",
    bansuriScope:
      "Choose a flute or guitar pitch, then tap a step in pattern {pattern}. Duration is measured in steps.",
    length: "Duration (steps)",
    natural: "Natural",
    chord: "Chords",
    velocity: "Note strength",
    step: "Step",
    mix: "Guitar mix — whole project",
    bansuriMix: "Flute & guitar mix",
    volume: "Volume",
    pan: "Pan",
    mute: "Mute",
    solo: "Solo",
    credits: "Guitar sources & license",
    bansuriCredits: "Flute and guitar sources & licenses",
    license: "CC0 license",
    provenance: "Source, changes & sample hashes",
    source: "FreePats source — Nylon Guitar",
    electricSource: "FreePats source — FSBS Electric Guitar",
    electricProvenance: "Electric sample sources, edits & hashes",
    classicalProvenance: "Additional nylon sample sources, edits & hashes",
    bansuriSource: "Bansuri sample — Ninad_P (CC0)",
  },
};
function pitchLabel(id) {
  return id
    .replace(/^(nylon|bansuri)-/, "")
    .replace(/^[a-g]/, (letter) => letter.toUpperCase())
    .replace("-bend", " Bend")
    .replace("#", "♯");
}
export function initGuitarPanel({
  after,
  current,
  edit,
  engine,
  locked,
  notices,
}) {
  const section = document.createElement("section"),
    life = new AbortController();
  let pitch = "b2";
  section.className = "guitar-section kendhang-section";
  section.innerHTML = `<h3 data-g-title></h3><p data-g-scope></p><div class="v3-note-picks" data-g-picks></div><label><span data-g-copy="extraPitch"></span><select data-g-extra-pitch><option value="" data-g-copy="choosePitch" disabled></option><optgroup data-g-nylon></optgroup><optgroup data-g-electric></optgroup><optgroup data-g-bansuri></optgroup></select></label><label><span data-g-copy="velocity"></span><input data-g-velocity type="range" min="0.1" max="1" step="0.1" value="0.7"></label><label><span data-g-copy="length"></span><select data-g-duration><option value="0" data-g-copy="natural"></option>${[1, 2, 4, 8, 16].map((n) => "<option>" + n + "</option>").join("")}</select></label><label><input type="checkbox" data-g-chord><span data-g-copy="chord"></span></label><div class="v3-note-grid" data-g-grid role="group"></div><p data-g-copy="mix"></p><div class="v3-mix" data-g-mix></div><details><summary data-g-copy="credits"></summary><p data-g-credits></p><ul data-g-links></ul></details>`;
  after.after(section);
  const on = (el, event, fn) =>
    el.addEventListener(event, fn, { signal: life.signal });
  const extraPicker = section.querySelector("[data-g-extra-pitch]");
  const nylonGroup = extraPicker.querySelector("[data-g-nylon]");
  const electricGroup = extraPicker.querySelector("[data-g-electric]");
  const bansuriGroup = extraPicker.querySelector("[data-g-bansuri]");
  nylonGroup.append(
    ...extendedNylonPitches.map((id) => new Option(pitchLabel(id), id)),
  );
  electricGroup.append(
    ...electricGuitarPitches.map((id) => new Option(pitchLabel(id), id)),
  );
  bansuriGroup.append(
    ...bansuriPitches.map((id) => new Option(pitchLabel(id), id)),
  );
  function choosePitch(id) {
    if (locked()) return;
    pitch = id;
    void engine.composition.pad(id, "guitar").catch(() => {
      engine.error = "audio-start";
    });
    update();
  }
  on(extraPicker, "change", () => choosePitch(extraPicker.value));
  for (const id of studioPitches("guitar")) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.guitarPitch = id;
    b.textContent = id.toUpperCase();
    on(b, "click", () => choosePitch(id));
    section.querySelector("[data-g-picks]").append(b);
  }
  for (let i = 0; i < 16; i++) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.guitarStep = i;
    on(b, "click", () => {
      if (locked()) return;
      edit((p) => {
        const a = p.patterns.find((a) => a.id === p.activePattern);
        const duration = Number(
          section.querySelector("[data-g-duration]").value,
        );
        const velocity = Number(
          section.querySelector("[data-g-velocity]").value,
        );
        const length = duration ? { duration } : {};
        const previous = a.guitarNotes[i];
        const previousPitches = notePitches(previous);
        if (section.querySelector("[data-g-chord]").checked) {
          const pitches = previousPitches.includes(pitch)
            ? previousPitches.filter((id) => id !== pitch)
            : [...previousPitches, pitch];
          a.guitarNotes[i] = pitches.length
            ? { pitches, velocity, ...length }
            : null;
        } else {
          a.guitarNotes[i] =
            previous?.pitch === pitch && (previous.duration ?? 0) === duration
              ? null
              : { pitch, velocity, ...length };
        }
        const used = new Set(
          p.patterns.flatMap((bar) => bar.guitarNotes.flatMap(notePitches)),
        );
        const electric = electricGuitarPitches.some((id) => used.has(id));
        const classical = extendedNylonPitches.some((id) => used.has(id));
        if (electric && classical)
          p.guitar.credits = harmonyCredits.expandedGuitar;
        else if (electric) p.guitar.credits = harmonyCredits.electricGuitar;
        else if (classical) p.guitar.credits = harmonyCredits.classicalGuitar;
        else p.guitar.credits = harmonyCredits.guitar;
        if (bansuriPitches.some((id) => used.has(id)))
          p.guitar.credits = withBansuriCredits(p.guitar.credits);
      });
      update();
    });
    section.querySelector("[data-g-grid]").append(b);
  }
  for (const field of ["volume", "pan", "mute", "solo"]) {
    const label = document.createElement("label"),
      span = document.createElement("span"),
      input = document.createElement("input");
    span.dataset.gCopy = field;
    input.dataset.gField = field;
    input.type = ["volume", "pan"].includes(field) ? "range" : "checkbox";
    if (input.type === "range") {
      input.min = field === "pan" ? "-1" : "0";
      input.max = "1";
      input.step = ".05";
    }
    on(input, input.type === "range" ? "input" : "change", () => {
      if (!locked())
        edit((p) => {
          p.guitar[field] =
            input.type === "checkbox" ? input.checked : Number(input.value);
        });
      update();
    });
    label.append(span, input);
    section.querySelector("[data-g-mix]").append(label);
  }
  for (const [key, url] of Object.entries(notices)) {
    const li = document.createElement("li"),
      a = document.createElement("a");
    a.href = url;
    a.dataset.gCopy = key;
    li.append(a);
    section.querySelector("[data-g-links]").append(li);
  }
  function update() {
    const p = current(),
      a = p.patterns.find((a) => a.id === p.activePattern),
      c = copy[document.documentElement.lang === "en" ? "en" : "id"];
    const selectingElectric = electricGuitarPitches.includes(pitch);
    const selectingNylon = extendedNylonPitches.includes(pitch);
    const selectingBansuri = bansuriPitches.includes(pitch);
    const sourcePitches = guitarPitchesForCredits(p.guitar.credits) ?? [];
    const showElectric =
      selectingElectric ||
      electricGuitarPitches.some((id) => sourcePitches.includes(id));
    const showExtendedNylon =
      selectingNylon ||
      extendedNylonPitches.some((id) => sourcePitches.includes(id));
    const showBansuri =
      selectingBansuri ||
      bansuriPitches.some((id) => sourcePitches.includes(id));
    const title = showBansuri
      ? c.bansuriTitle
      : showElectric
        ? c.electricTitle
        : c.title;
    section.querySelector("[data-g-title]").textContent = title;
    let credits = harmonyCredits.guitar;
    if (showElectric && showExtendedNylon)
      credits = harmonyCredits.expandedGuitar;
    else if (showElectric) credits = harmonyCredits.electricGuitar;
    else if (showExtendedNylon) credits = harmonyCredits.classicalGuitar;
    section.querySelector("[data-g-credits]").textContent = showBansuri
      ? withBansuriCredits(credits)
      : credits;
    extraPicker.value =
      selectingElectric || selectingNylon || selectingBansuri ? pitch : "";
    extraPicker.disabled = locked();
    nylonGroup.label = c.nylonGroup;
    electricGroup.label = c.electricGroup;
    bansuriGroup.label = c.bansuriGroup;
    section
      .querySelectorAll("[data-g-copy]")
      .forEach((el) => (el.textContent = c[el.dataset.gCopy]));
    section.querySelector('[data-g-copy="mix"]').textContent = showBansuri
      ? c.bansuriMix
      : c.mix;
    section.querySelector('[data-g-copy="credits"]').textContent = showBansuri
      ? c.bansuriCredits
      : c.credits;
    section.querySelector("[data-g-scope]").textContent = (
      showBansuri ? c.bansuriScope : c.scope
    ).replace("{pattern}", a.name);
    section
      .querySelector("[data-g-grid]")
      .setAttribute("aria-label", title + " " + a.name);
    for (const b of section.querySelectorAll("[data-guitar-pitch]")) {
      b.setAttribute("aria-pressed", String(b.dataset.guitarPitch === pitch));
      b.disabled = locked();
    }
    for (const b of section.querySelectorAll("[data-guitar-step]")) {
      const i = Number(b.dataset.guitarStep),
        n = a.guitarNotes[i],
        pitches = notePitches(n);
      const description = pitches
        .map((id) =>
          bansuriPitches.includes(id)
            ? `Bansuri ${pitchLabel(id)}`
            : pitchLabel(id),
        )
        .join(" + ");
      b.textContent = n ? pitches.map(pitchLabel).join(" + ") : i + 1;
      b.title = description;
      b.setAttribute("aria-pressed", String(!!n));
      b.setAttribute(
        "aria-label",
        `${showBansuri ? title : "Guitar"} ${c.step} ${i + 1} ${description || "-"}`,
      );
      b.disabled = locked();
    }
    for (const input of section.querySelectorAll("[data-g-field]")) {
      const field = input.dataset.gField;
      input.type === "checkbox"
        ? (input.checked = p.guitar[field])
        : (input.value = p.guitar[field]);
      input.setAttribute(
        "aria-label",
        `${showBansuri ? title : "Guitar"} ${c[field]}`,
      );
      input.disabled = locked();
    }
    section.querySelector("[data-g-velocity]").disabled = locked();
    section.querySelector("[data-g-duration]").disabled = locked();
    section.querySelector("[data-g-chord]").disabled = locked();
  }
  return {
    update,
    dispose() {
      life.abort();
      section.remove();
    },
  };
}
