import { initAnalytics, trackEvent } from "./analytics.js";
import { initNavigation } from "./app/navigation.js";
import { initLocalization } from "./app/localization.js";
import { handoffRecoveryRedirect } from "./app/legacy-recovery-link.js";
import { initTutorialNavigation } from "./tutorials/navigation.js";
import { initTutorialSearch } from "./tutorials/search.js";
import { initDemoCarousel } from "./studio/demo-carousel.js";

const recoveryRedirect = handoffRecoveryRedirect(location.href);
if (recoveryRedirect) location.replace(recoveryRedirect);
else {
  initLocalization();
  initNavigation();
  initTutorialNavigation();
  initTutorialSearch();
  initDemoCarousel();
  document.querySelector("#year").textContent = String(
    new Date().getFullYear(),
  );
  initAnalytics();
  if (document.body.dataset.page === "home") {
    document.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (link?.hasAttribute("data-studio-demo")) trackEvent("home_demo");
      else if (["studio", "beatbox", "pads"].includes(link?.dataset.route))
        trackEvent("home_" + link.dataset.route);
    });
  }
  if (
    document.body.dataset.page === "instruments" ||
    document.body.dataset.page.startsWith("instrument-")
  ) {
    window.addEventListener("pageshow", (event) => {
      if (event.persisted && document.body.dataset.page !== "instruments")
        location.reload();
    });
    import("./instruments/localize.js")
      .then(({ initInstrumentPages }) => initInstrumentPages())
      .catch(() => {
        const status = document.querySelector("#article-pad-status");
        if (status)
          status.textContent =
            document.documentElement.lang === "id"
              ? "Pemutar belum dapat disiapkan. Muat ulang halaman untuk mencoba lagi."
              : "The player could not initialize. Reload the page to try again.";
      });
  }
  if (document.body.dataset.page === "beatbox") {
    import("./beatbox/main.js").then(({ initBeatbox }) => initBeatbox());
  }

  if (document.body.dataset.page === "pads") {
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) location.reload();
    });
    import("./pads/main.js")
      .then(({ initPadStation }) => initPadStation())
      .catch(() => {
        const status = document.querySelector("#ps-status");
        if (status) {
          status.setAttribute("role", "alert");
          status.textContent =
            document.documentElement.lang === "en"
              ? "Could not prepare sounds. Reload the page to try again."
              : "Suara belum dapat disiapkan. Muat ulang halaman untuk mencoba lagi.";
        }
      });
  }
}
