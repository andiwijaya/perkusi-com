import { initStudio } from "./main.js";
import { handoffRecoveryRedirect } from "../app/legacy-recovery-link.js";

// A bfcache-restored document must rebuild its disposed owner from the draft.
if (!handoffRecoveryRedirect(location.href)) {
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) location.reload();
  });
  initStudio();
}
