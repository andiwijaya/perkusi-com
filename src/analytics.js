// Public GA4 configuration for the Perkusi.com Web stream.
export const measurementId = "G-G9ETDLX4XP";

const events = new Set([
  "home_studio",
  "home_beatbox",
  "home_pads",
  "home_demo",
  "edited_music_played",
  "practice_eight_hits",
  "wav_render_started",
  "wav_download_started",
  "playground_open",
  "audio_started",
  "first_layer_enabled",
  "three_layers_reached",
  "language_changed",
  "audio_error",
  "project_saved",
  "export_succeeded",
  "export_failed",
  "studio_open",
  "beatbox_to_studio",
  "gamelan_open",
  "gamelan_first_note",
  "gamelan_demo_played",
  "gamelan_to_studio",
  "audio_export_succeeded",
  "audio_export_failed",
]);
const exportFailureCategories = new Set([
  "empty_mix",
  "memory",
  "asset",
  "output",
  "busy",
  "render",
  "other",
]);
export function exportFailureCategory(code) {
  return (
    {
      emptyMix: "empty_mix",
      exportLimit: "memory",
      assetFailed: "asset",
      unsafeOutput: "output",
      exportBusy: "busy",
      exportFailed: "render",
    }[code] || "other"
  );
}
// Narrow payload contract: no arbitrary parameters, patterns, assets or identifiers.
export function createEventTracker(enabled, send) {
  return (name, locale) => {
    if (!enabled || !events.has(name)) return;
    try {
      send(
        "event",
        name,
        name === "language_changed" && ["id", "en"].includes(locale)
          ? { language: locale }
          : ["export_failed", "audio_export_failed"].includes(name)
            ? {
                category: exportFailureCategories.has(locale)
                  ? locale
                  : "other",
              }
            : {},
      );
    } catch {
      /* Analytics must never own application control flow. */
    }
  };
}
// Per page. A visit, an empty transport or simply opening a demo does not
// count as playing an edit. No musical content leaves the owner.
export function createMusicActivity(send) {
  let edited = false,
    played = false,
    hits = 0;
  return {
    edited() {
      edited = true;
    },
    reset() {
      edited = false;
    },
    sounding() {
      if (!edited || played) return;
      played = true;
      send("edited_music_played");
    },
    padPlayed() {
      if (++hits === 8) send("practice_eight_hits");
    },
  };
}
let sendEvent = () => {};
export const trackEvent = (name, locale) => sendEvent(name, locale);

export function initAnalytics() {
  if (
    !import.meta.env.PROD ||
    !["perkusi.com", "www.perkusi.com"].includes(location.hostname) ||
    !measurementId
  )
    return;
  try {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.append(script);
    sendEvent = createEventTracker(true, (...args) => window.gtag(...args));
  } catch {
    sendEvent = () => {};
  }
}
