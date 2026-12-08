import {
  sectionBars,
  songPosition,
  songEnabled,
} from "../project/studio-song.js";
const labels = {
  id: {
    title: "Mode Lagu",
    enable: "Susun lagu",
    parts: "Bagian lagu",
    name: "Nama bagian",
    patterns: "Pola bagian",
    chain: "Urutan pola editor",
    keep: "Pola bagian saat ini",
    repeat: "Pengulangan",
    add: "Tambah bagian",
    apply: "Simpan bagian",
    up: "Naik",
    down: "Turun",
    remove: "Hapus bagian",
    start: "Putar dari bagian ini",
    loop: "Ulangi seluruh lagu",
    bars: "birama",
    first: "Intro",
  },
  en: {
    title: "Song mode",
    enable: "Arrange a song",
    parts: "Song sections",
    name: "Section name",
    patterns: "Section patterns",
    chain: "Editor pattern chain",
    keep: "Current section patterns",
    repeat: "Repetitions",
    add: "Add section",
    apply: "Save section",
    up: "Move up",
    down: "Move down",
    remove: "Remove section",
    start: "Play from section",
    loop: "Loop the whole song",
    bars: "bars",
    first: "Intro",
  },
};
export function initSongPanel(
  root,
  { current, edit, engine, playSection, locked },
) {
  const host = root.querySelector("#st-song");
  host.innerHTML = `<h2 data-label="title"></h2><label><input type="checkbox" id="st-song-enable"> <span data-label="enable"></span></label>
  <div id="st-song-editor" hidden><label><span data-label="parts"></span><select id="st-song-parts"></select></label>
  <div class="st-song-fields"><label><span data-label="name"></span><input id="st-song-name" maxlength="80"></label>
  <label><span data-label="patterns"></span><select id="st-song-patterns"></select></label>
  <label><span data-label="repeat"></span><input id="st-song-repeat" type="number" min="1" max="256" value="1"></label></div>
  <div class="st-buttons">${["apply", "add", "up", "down", "remove", "start"].map((id) => '<button type="button" data-song="' + id + '" data-label="' + id + '"></button>').join("")}</div>
  <label><input type="checkbox" id="st-song-loop"> <span data-label="loop"></span></label><output id="st-song-position"></output></div>`;
  const el = (id) => host.querySelector("#st-song-" + id);
  let index = 0;
  const copy = () =>
    labels[document.documentElement.lang === "en" ? "en" : "id"];
  function update() {
    const p = current(),
      song = p.song,
      t = copy();
    host
      .querySelectorAll("[data-label]")
      .forEach((e) => (e.textContent = t[e.dataset.label]));
    el("enable").checked = songEnabled(p);
    el("editor").hidden = !songEnabled(p);
    host
      .querySelectorAll("button,input,select")
      .forEach((e) => (e.disabled = locked()));
    if (!songEnabled(p)) return;
    index = Math.max(0, Math.min(index, song.sections.length - 1));
    const s = song.sections[index];
    el("parts").replaceChildren(
      ...song.sections.map(
        (part, i) =>
          new Option(
            `${i + 1}. ${part.name} · ${sectionBars(part)} ${t.bars}`,
            i,
          ),
      ),
    );
    el("parts").selectedIndex = index;
    el("patterns").replaceChildren(
      new Option(t.keep, "keep"),
      new Option(t.chain, "chain"),
      ...p.patterns.map((pat) => new Option(pat.name, "id/" + pat.id)),
    );
    el("name").value = s.name;
    el("repeat").value = s.repeat;
    el("loop").checked = song.loop;
    host.querySelector('[data-song="up"]').disabled ||= index === 0;
    host.querySelector('[data-song="down"]').disabled ||=
      index === song.sections.length - 1;
    host.querySelector('[data-song="remove"]').disabled ||=
      song.sections.length === 1;
  }
  host.addEventListener("change", (e) => {
    if (locked()) return;
    if (e.target === el("enable")) {
      engine.rewind();
      index = 0;
      edit((p) => {
        if (e.target.checked) {
          if (p.song) p.song.enabled = true;
          else
            p.song = {
              version: 1,
              loop: false,
              sections: [
                { name: copy().first, patterns: [...p.chain], repeat: 1 },
              ],
            };
          p.playback = { mode: "chain" };
        } else if (p.song) p.song.enabled = false;
      });
    } else if (e.target === el("parts")) {
      index = e.target.selectedIndex;
      update();
    } else if (e.target === el("loop"))
      edit((p) => {
        p.song.loop = e.target.checked;
      });
  });
  host.addEventListener("click", (e) => {
    const action = e.target.closest("[data-song]")?.dataset.song;
    if (!action || locked()) return;
    const parts = current().song.sections;
    if (action === "start") {
      if (!engine.arrangement)
        edit((p) => {
          p.playback = { mode: "chain" };
        });
      const beat = parts
        .slice(0, index)
        .reduce((n, s) => n + sectionBars(s) * 4, 0);
      void playSection(beat);
      return;
    }
    engine.rewind();
    const previous = index;
    edit((p) => {
      const sections = p.song.sections;
      if (action === "add" || action === "apply") {
        const value = el("patterns").value;
        const patterns =
          value === "keep"
            ? sections[previous].patterns
            : value === "chain"
              ? p.chain
              : [value.slice(3)];
        const part = {
          name: el("name").value.trim(),
          patterns: [...patterns],
          repeat: el("repeat").valueAsNumber,
        };
        index = action === "add" ? previous + 1 : previous;
        sections.splice(index, action === "add" ? 0 : 1, part);
      } else if (action === "remove") {
        sections.splice(index, 1);
        index = Math.max(0, index - 1);
      } else {
        index += action === "up" ? -1 : 1;
        sections.splice(index, 0, ...sections.splice(previous, 1));
      }
    });
    update();
  });
  function position(beat, running) {
    const song = current().song;
    const bar = Math.floor(beat / 4);
    const slot =
      songEnabled(current()) && running && engine.arrangement
        ? songPosition(
            song,
            song.loop ? bar % engine.sequence.chain.length : bar,
          )
        : null;
    const value = slot ? `${slot.name} · ${copy().bars} ${slot.bar + 1}` : "";
    if (el("position").value !== value) el("position").value = value;
  }
  return { update, position };
}
