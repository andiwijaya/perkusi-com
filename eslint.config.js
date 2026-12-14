import js from "@eslint/js";
import globals from "globals";

export default [
  {
    ignores: [
      "dist/**",
      "node_modules/**",
      "qa-artifacts/**",
      ".local-candidates/**",
      "internal/media-library/**",
    ],
  },
  js.configs.recommended,
  {
    files: ["src/**/*.js", "internal/**/*.js"],
    languageOptions: { globals: globals.browser },
  },
  {
    files: [
      "*.config.js",
      "tests/**/*.js",
      "scripts/**/*.mjs",
      "deliverables/**/*.mjs",
    ],
    languageOptions: { globals: globals.node },
  },
  {
    files: [
      "scripts/test-daily.mjs",
      "scripts/test-browser.mjs",
      "scripts/test-beginner-tutorials.mjs",
      "scripts/test-desktop-tutorials.mjs",
      "scripts/test-wav-parity.mjs",
      "scripts/test-studio-song.mjs",
      "scripts/test-project-roundtrip.mjs",
      "scripts/test-mode-transfer.mjs",
      "scripts/test-project-reset.mjs",
      "scripts/test-studio-history.mjs",
      "scripts/test-draft-autosave.mjs",
      "scripts/test-instrument-articles.mjs",
      "scripts/test-beatbox.mjs",
      "scripts/test-beatbox-repair.mjs",
      "scripts/test-v1-release.mjs",
    ],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
];
