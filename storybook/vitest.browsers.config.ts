// Matrice multi-navigateurs du thème de bloc — distincte de vitest.config.ts (Chromium, toutes
// les stories). Rejoue les stories de `Theme` dans WebKit et Firefox.
//
// REASON: un bloc thémé repose sur la redéclaration des custom properties, sur `color-scheme`
// et sur des calques rendus en portail. Chromium seul ne dit rien de Safari ni de la WebView
// iOS de Capacitor (moteur WebKit), ni de Firefox. Les autres stories restent sur Chromium :
// les jouer trois fois triplerait la durée de la CI sans couvrir un risque propre au moteur.
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { defineConfig } from "vitest/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
  plugins: [
    storybookTest({
      configDir: join(__dirname, ".storybook"),
    }),
  ],
  test: {
    name: "storybook-browsers",
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "webkit" }, { browser: "firefox" }],
    },
    setupFiles: ["./.storybook/vitest.setup.ts"],
    coverage: {
      enabled: false,
    },
  },
});
