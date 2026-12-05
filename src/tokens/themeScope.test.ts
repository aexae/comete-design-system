// Garde : aucune feuille de style du DS ne décide du thème par sélecteur.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { listSourceFiles, readTokens } from "./cssTokens.testUtils";

// REASON: une règle `[data-theme="dark"] .composant` suit l'ancêtre sombre le plus
// lointain, pas le bloc thémé le plus proche. Dans un bloc clair imbriqué dans une
// page sombre, elle reste sombre : c'est le défaut type des design systems qui
// thèment par ancêtre. La différence de thème se porte par un token, redéclaré
// par @aexae/comete-design-tokens sur chaque bloc `[data-theme]`. Même raison pour
// `prefers-color-scheme` : la préférence du système ne dit rien du thème d'un bloc.
const FORBIDDEN: { label: string; pattern: RegExp }[] = [
  { label: "sélecteur data-theme", pattern: /\[\s*data-theme/ },
  { label: "media prefers-color-scheme", pattern: /prefers-color-scheme/ },
  { label: "light-dark()", pattern: /\blight-dark\(/ },
];

const withoutComments = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, "");

describe("thème de bloc — feuilles de style", () => {
  const cssFiles = listSourceFiles((path) => path.endsWith(".css"));

  it("should find CSS files to check", () => {
    expect(cssFiles.length).toBeGreaterThan(0);
  });

  it("should never decide the theme from a selector, a media query or light-dark()", () => {
    const offenders: string[] = [];
    for (const path of cssFiles) {
      const css = withoutComments(readFileSync(path, "utf8"));
      for (const { label, pattern } of FORBIDDEN) {
        if (pattern.test(css)) offenders.push(`${path} → ${label}`);
      }
    }

    expect(offenders).toEqual([]);
  });

  it("should detect a forbidden selector and ignore comments", () => {
    const css = '/* [data-theme="dark"] */ [data-theme="dark"] .a { color: red; }';

    expect(FORBIDDEN[0]?.pattern.test(withoutComments(css))).toBe(true);
    expect(FORBIDDEN[0]?.pattern.test(withoutComments('/* [data-theme="dark"] */'))).toBe(false);
  });
});

describe("thème de bloc — tokens de mécanique", () => {
  // Les valeurs qui remplaçaient des règles `[data-theme="dark"] .composant`
  // doivent bien différer entre les deux thèmes, sinon la bascule est perdue.
  it.each([
    "--background-skeleton-default",
    "--background-scrollbar-default",
    "--background-scrollbar-hovered",
    "--background-scroll-shadow-default",
  ])("should publish %s with a different value in light and in dark", (name) => {
    const token = readTokens().find((candidate) => candidate.css === name);

    expect(token).toBeDefined();
    expect(token?.light).not.toBe(token?.dark);
  });
});
