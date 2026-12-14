export const preloadCopy = {
  id: {
    error: "Audio gagal dimuat. Periksa koneksi dan coba lagi.",
    paused: "Audio terputus. Ketuk Coba lagi untuk menyiapkan audio.",
    retry: "Coba lagi",
    label: "Audio Rhythm Studio",
    loading: "Menyiapkan audio",
    ready: "Audio siap",
    empty: "Pola kosong. Ketuk langkah 1 pada baris pertama, lalu tekan Putar.",
  },
  en: {
    error: "Audio could not load. Check your connection and try again.",
    paused: "Audio was disconnected. Tap Try again to prepare audio.",
    retry: "Try again",
    label: "Rhythm Studio audio",
    loading: "Preparing audio",
    ready: "Audio ready",
    empty: "Empty pattern. Tap step 1 in the first row, then press Play.",
  },
};

export function renderStudioPreload(locale) {
  const t = preloadCopy[locale];
  return `<section class="st-preload" id="st-preload" data-state="waiting" aria-label="${t.label}" hidden><p id="st-preload-status" role="status" aria-atomic="true"></p><button type="button" id="st-preload-retry" hidden>${t.retry}</button></section>`;
}
