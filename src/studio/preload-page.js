export const preloadCopy = {
  id: {
    error: "Audio gagal dimuat. Periksa koneksi dan coba lagi.",
    paused: "Audio terputus. Ketuk Coba lagi untuk menyiapkan audio.",
    retry: "Coba lagi",
    label: "Masalah audio Rhythm Studio",
  },
  en: {
    error: "Audio could not load. Check your connection and try again.",
    paused: "Audio was disconnected. Tap Try again to prepare audio.",
    retry: "Try again",
    label: "Rhythm Studio audio issue",
  },
};

export function renderStudioPreload(locale) {
  const t = preloadCopy[locale];
  return `<section class="st-preload" id="st-preload" data-state="waiting" aria-label="${t.label}" hidden><p id="st-preload-status" role="alert" aria-atomic="true"></p><button type="button" id="st-preload-retry">${t.retry}</button></section>`;
}
