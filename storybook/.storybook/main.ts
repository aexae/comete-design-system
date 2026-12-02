// This file has been automatically migrated to valid ESM format by Storybook.
import type { StorybookConfig } from "@storybook/react-vite";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import { welcomeReleases } from "./welcomeReleases.ts";

const config: StorybookConfig = {
  stories: ["../stories/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-designs",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-mcp",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  async viteFinal(config) {
    const { mergeConfig } = await import("vite");
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);

    return mergeConfig(config, {
      plugins: [welcomeReleases()],
      resolve: {
        alias: {
          "@": resolve(__dirname, "../../src"),
          "@aexae/comete-design-system": resolve(__dirname, "../../src"),
        },
        dedupe: ["react", "react-dom"],
      },
      optimizeDeps: {
        exclude: ["@aexae/comete-design-system"],
        include: [
          "react-aria-components",
          // Dépendance directe du DS (exclu de l'optimisation) : sans ce pré-bundle, Vite la
          // découvre en cours de test et recharge la page (VITEST_BROWSER_CONNECTION_CLOSED).
          "@aexae/comete-design-system > react-aria",
          "@aexae/comete-icons",
          "@aexae/comete-logos",
          "@aexae/comete-illustrations",
          "@mdx-js/react",
        ],
      },
      server: {
        watch: {
          useFsEvents: false,
          usePolling: false,
        },
        fs: {
          allow: [resolve(__dirname, "../.."), resolve(__dirname, "..")],
        },
      },
    });
  },
};

export default config;
