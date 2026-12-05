// Garde : tout calque flottant du DS passe par une enveloppe thémée ET figure au registre
// joué en navigateur. Un nouveau calque ne peut pas être livré sans couverture.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { listSourceFiles } from "./cssTokens.testUtils";

// REASON: un calque est rendu dans <body>, hors du bloc qui l'ouvre. Il ne reprend le
// thème de ce bloc que s'il passe par une enveloppe (components/Popover ou
// components/_overlay), et rien ne prouve qu'il le fait dans un vrai navigateur s'il n'est
// pas joué par la matrice (storybook/stories/ThemeOverlays.stories.tsx), qui parcourt le
// registre. Ce test relie les trois : code source, enveloppes, registre.

const REGISTRY_PATH = "storybook/stories/_overlayRegistry.tsx";
const MATRIX_PATH = "storybook/stories/ThemeOverlays.stories.tsx";

/** Les seuls fichiers autorisés à créer un portail. */
const ENVELOPES = [
  "src/components/Popover/Popover.tsx",
  "src/components/_overlay/ModalOverlay.tsx",
];

/** Import d'une enveloppe depuis un autre composant. */
const ENVELOPE_IMPORT = /from\s+"\.\.\/(?:Popover|_overlay)(?:\/[^"]*)?"/;

/** Primitives qui créent un portail : interdites hors des enveloppes (doublon du lint). */
const PORTAL_PRIMITIVES: { label: string; pattern: RegExp }[] = [
  {
    label: "Popover, ModalOverlay, Modal ou Tooltip de react-aria-components",
    pattern:
      /import\s*(?:type\s*)?\{[^}]*\b(?:Popover|ModalOverlay|Modal|Tooltip)\b(?!Context|Props)[^}]*\}\s*from\s*"react-aria-components"/,
  },
  { label: "createPortal de react-dom", pattern: /\bcreatePortal\b/ },
];

const sources = listSourceFiles(
  (path) => path.startsWith("src/components/") && path.endsWith(".tsx") && !path.includes(".test.")
);

const componentOf = (path: string): string => path.split("/")[2] ?? "";

/** Composants qui créent un calque : les enveloppes publiques et ceux qui en importent une. */
function overlayOwners(): string[] {
  const owners = new Set<string>(["Popover"]);
  for (const path of sources) {
    if (ENVELOPES.includes(path)) continue;
    if (ENVELOPE_IMPORT.test(readFileSync(path, "utf8"))) owners.add(componentOf(path));
  }
  return [...owners].sort();
}

/** Composants inscrits au registre (champ `component`, écrit en littéral). */
function registeredComponents(): string[] {
  const registry = readFileSync(REGISTRY_PATH, "utf8");
  return Array.from(registry.matchAll(/^\s*component:\s*"([\w-]+)"/gm), (match) => match[1] ?? "");
}

describe("calques flottants — couverture", () => {
  it("should find the envelopes, the registry and the browser matrix", () => {
    for (const path of [...ENVELOPES, REGISTRY_PATH, MATRIX_PATH]) {
      expect(existsSync(path), path).toBe(true);
    }
    expect(overlayOwners().length).toBeGreaterThan(1);
    expect(registeredComponents().length).toBeGreaterThan(1);
  });

  it("should register every component that opens an overlay", () => {
    const registered = new Set(registeredComponents());
    const missing = overlayOwners().filter((component) => !registered.has(component));

    // Échec ici : ajouter une entrée pour ce composant dans storybook/stories/_overlayRegistry.tsx.
    expect(missing).toEqual([]);
  });

  it("should only register existing components, each one once", () => {
    const registered = registeredComponents();

    expect(registered.filter((component) => !existsSync(`src/components/${component}`))).toEqual(
      []
    );
    expect(
      registered.filter((component, index) => registered.indexOf(component) !== index)
    ).toEqual([]);
  });

  it("should play the whole registry in the browser matrix", () => {
    const matrix = readFileSync(MATRIX_PATH, "utf8");

    // La matrice parcourt OVERLAY_CASES : aucune entrée ne peut être sautée à la main.
    expect(matrix).toContain("for (const overlayCase of OVERLAY_CASES)");
    expect(matrix).not.toMatch(/OVERLAY_CASES\s*\.\s*(?:filter|slice|splice)\(/);
  });

  it("should run the matrix in WebKit and Firefox as well as Chromium", () => {
    const script = (
      JSON.parse(readFileSync("storybook/package.json", "utf8")) as {
        scripts: Record<string, string>;
      }
    ).scripts["test:browsers"];
    const browsers = readFileSync("storybook/vitest.browsers.config.ts", "utf8");
    const ci = readFileSync(".github/workflows/ci.yml", "utf8");

    expect(script).toContain("stories/ThemeOverlays.stories.tsx");
    expect(browsers).toContain('browser: "webkit"');
    expect(browsers).toContain('browser: "firefox"');
    expect(ci).toContain("pnpm test:browsers");
  });
});

describe("calques flottants — point de passage unique", () => {
  it("should create portals only in the envelopes", () => {
    const offenders: string[] = [];
    for (const path of sources) {
      if (ENVELOPES.includes(path)) continue;
      const source = readFileSync(path, "utf8");
      for (const { label, pattern } of PORTAL_PRIMITIVES) {
        if (pattern.test(source)) offenders.push(`${path} → ${label}`);
      }
    }

    expect(offenders).toEqual([]);
  });

  it("should read the theme scope in every envelope", () => {
    for (const path of ENVELOPES) {
      expect(readFileSync(path, "utf8"), path).toContain("useThemeScopeProps()");
    }
  });

  it("should detect a portal primitive and ignore contexts and types", () => {
    const [primitive] = PORTAL_PRIMITIVES;

    expect(
      primitive?.pattern.test('import { Button, Popover } from "react-aria-components";')
    ).toBe(true);
    expect(
      primitive?.pattern.test(
        'import { PopoverContext, type PopoverProps } from "react-aria-components";'
      )
    ).toBe(false);
  });

  // Les règles ESLint du thème de bloc ne se désactivent pas au cas par cas : une
  // exception se déclare dans eslint.config.mjs, où elle est visible et relue.
  it("should never disable the theme rules inline", () => {
    const files = listSourceFiles((path) => /\.tsx?$/.test(path) && !path.includes(".test."));
    const offenders = files.filter((path) =>
      /eslint-disable[^\n]*no-restricted-(?:imports|syntax)/.test(readFileSync(path, "utf8"))
    );

    expect(offenders).toEqual([]);
  });
});
