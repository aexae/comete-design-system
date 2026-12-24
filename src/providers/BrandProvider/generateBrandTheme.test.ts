import { describe, expect, it } from "vitest";
import { hexToRgb, oklchToHex, rgbToHex, rgbToOklch } from "./oklch";
import {
  BRAND_FOREGROUND_CANDIDATES,
  BRAND_FOREGROUND_TOKEN,
  BRAND_STOPS,
  brandForeground,
  brandThemeToCss,
  contrastRatio,
  generateBrandTheme,
} from "./generateBrandTheme";
import { readTokens, readTokenValues } from "../../tokens/cssTokens.testUtils";

const HEX = /^#[0-9a-f]{6}$/;
const lightnessOf = (hex: string): number => rgbToOklch(hexToRgb(hex)).l;

describe("oklch", () => {
  it("should round-trip hex → rgb → hex", () => {
    expect(rgbToHex(hexToRgb("#1e3661"))).toBe("#1e3661");
  });

  it("should expand 3-digit hex", () => {
    expect(rgbToHex(hexToRgb("#abc"))).toBe("#aabbcc");
  });

  it("should throw on invalid hex", () => {
    expect(() => hexToRgb("nope")).toThrow();
    expect(() => hexToRgb("#12")).toThrow();
  });

  it("should round-trip a color through oklch within tolerance", () => {
    const back = oklchToHex(rgbToOklch(hexToRgb("#429aef")));
    expect(back).toBe("#429aef");
  });
});

describe("generateBrandTheme", () => {
  it("should cover exactly the non-deprecated brand color tokens, in light and dark", () => {
    // Miroir de la famille brand publiée par comete-design-tokens : un token brand
    // oublié resterait bleu Comète sous BrandProvider, un token déprécié serait un
    // nouvel usage interdit.
    // Tokens de thème seulement : un token de composant comme --icon-tile-color-brand-icon
    // aliase un token brand et suit donc seul.
    const published = readTokens()
      .filter((token) => token.tier === "theme" && token.deprecated === null)
      .map((token) => token.css)
      .filter((name) => /^--(background|border|icon|text)-(.+-)?brand(-|$)/.test(name))
      .sort();
    const theme = generateBrandTheme("#1e3661");
    expect(published.length).toBeGreaterThan(0);
    expect(Object.keys(theme.light).sort()).toEqual(published);
    expect(Object.keys(theme.dark).sort()).toEqual(published);
  });

  it("should emit only valid 6-digit hex values", () => {
    const theme = generateBrandTheme("#ff6a00");
    for (const v of [...Object.values(theme.light), ...Object.values(theme.dark)]) {
      expect(v).toMatch(HEX);
    }
  });

  it("should keep bold darker than subtlest in light theme", () => {
    const { light } = generateBrandTheme("#429aef");
    expect(lightnessOf(light["--background-brand-bold-default"]!)).toBeLessThan(
      lightnessOf(light["--background-brand-subtlest-default"]!)
    );
  });

  it("should darken bold for a light seed so inverted text keeps contrast (École A)", () => {
    // Un jaune très clair doit tout de même donner un fond bold assez sombre en thème
    // clair (palier 700, texte inversé ≥ 4,5:1) et un boldest plus sombre encore
    // (palier 800, tokens 0.52.0).
    const { light } = generateBrandTheme("#ffd400");
    expect(lightnessOf(light["--background-brand-bold-default"]!)).toBeLessThan(0.5);
    expect(lightnessOf(light["--background-brand-boldest-default"]!)).toBeLessThan(0.4);
  });

  it("should push boldest further from the surface than bold in both themes", () => {
    const theme = generateBrandTheme("#1e3661");
    // Clair : boldest (800) plus sombre que bold (700). Sombre (tokens 0.52.0) : boldest
    // (200) plus clair que bold (700).
    expect(lightnessOf(theme.light["--background-brand-boldest-default"]!)).toBeLessThan(
      lightnessOf(theme.light["--background-brand-bold-default"]!)
    );
    expect(lightnessOf(theme.dark["--background-brand-boldest-default"]!)).toBeGreaterThan(
      lightnessOf(theme.dark["--background-brand-bold-default"]!)
    );
  });

  it("should invert lightness roles between light and dark themes", () => {
    const theme = generateBrandTheme("#1e3661");
    // bold part du même palier (700) dans les deux thèmes, puis fonce en clair au survol et
    // à l'appui (800, 900) et s'éclaircit en sombre (600, 500).
    expect(lightnessOf(theme.dark["--background-brand-bold-pressed"]!)).toBeGreaterThan(
      lightnessOf(theme.light["--background-brand-bold-pressed"]!)
    );
  });

  it("should throw on an invalid seed", () => {
    expect(() => generateBrandTheme("not-a-color")).toThrow();
  });

  // REASON: un composant rendu en `brand` sans BrandProvider doit rendre comme en `comete`,
  // et la marque générée doit suivre les mêmes paliers. Les tokens brand valent par défaut le
  // bleu Comète : chaque token doit valoir le palier comete-blue que le générateur lui donne.
  it.each(["light", "dark"] as const)(
    "should map each brand token to the comete-blue stop of the tokens (%s)",
    (mode) => {
      const values = readTokenValues(mode);
      const drift = Object.entries(BRAND_STOPS[mode])
        .filter(([name, stop]) => values.get(`--${name}`) !== values.get(`--comete-blue-${stop}`))
        .map(([name, stop]) => `--${name}: générateur ${stop}, tokens ${values.get(`--${name}`)}`);
      expect(drift).toEqual([]);
    }
  );
});

describe("brandForeground", () => {
  it.each(["light", "dark"] as const)(
    "should keep the candidate values in sync with the tokens (%s)",
    (mode) => {
      const values = readTokenValues(mode);
      for (const candidate of BRAND_FOREGROUND_CANDIDATES) {
        expect(values.get(candidate.token)).toBe(candidate.value);
      }
      expect(values.has(BRAND_FOREGROUND_TOKEN)).toBe(true);
    }
  );

  const minContrast = (fg: string, colors: Record<string, string>): number =>
    Math.min(
      ...["default", "hovered", "pressed"].map((state) =>
        contrastRatio(fg, colors[`--background-brand-bold-${state}`]!)
      )
    );
  const valueOf = (ref: string): string =>
    BRAND_FOREGROUND_CANDIDATES.find((c) => `var(${c.token})` === ref)!.value;

  it.each(["#1e3661", "#ff6a00", "#ffd400", "#00a86b", "#c0392b", "#7b2cbf", "#9ad1ff"])(
    "should pick the light text when it reaches 4.5:1, else the most readable one (%s)",
    (seed) => {
      const theme = generateBrandTheme(seed);
      const fg = brandForeground(theme);
      for (const mode of ["light", "dark"] as const) {
        const chosen = valueOf(fg[mode][BRAND_FOREGROUND_TOKEN]!);
        const [light, dark] = BRAND_FOREGROUND_CANDIDATES.map((c) =>
          minContrast(c.value, theme[mode])
        );
        if (light! >= 4.5) expect(chosen).toBe(BRAND_FOREGROUND_CANDIDATES[0].value);
        else expect(minContrast(chosen, theme[mode])).toBe(Math.max(light!, dark!));
      }
    }
  );

  it("should switch to the dark text on a light brand background", () => {
    // Fonds posés à la main : le choix lit le fond reçu, quelle que soit sa génération.
    const bold = (hexes: [string, string, string]): Record<string, string> => ({
      "--background-brand-bold-default": hexes[0],
      "--background-brand-bold-hovered": hexes[1],
      "--background-brand-bold-pressed": hexes[2],
    });
    const fg = brandForeground({
      light: bold(["#1e3661", "#172a4b", "#101e36"]),
      dark: bold(["#ffe066", "#ffd84a", "#ffcf2e"]),
    });
    expect(fg.light[BRAND_FOREGROUND_TOKEN]).toBe(
      "var(--text-on-dark-surface-neutral-boldest-default)"
    );
    expect(fg.dark[BRAND_FOREGROUND_TOKEN]).toBe(
      "var(--text-on-light-surface-neutral-boldest-default)"
    );
  });

  it("should compute the WCAG ratio", () => {
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777777", "#777777")).toBeCloseTo(1, 5);
  });
});

describe("brandThemeToCss", () => {
  const ACME = '[data-brand="acme"]';

  it("should target :root and [data-theme=dark] by default", () => {
    const css = brandThemeToCss("#1e3661");
    expect(css).toContain(":root {");
    expect(css).toContain('[data-theme="dark"] {');
    expect(css).toContain("--background-brand-bold-default:");
  });

  it("should also target themed blocks so a nested theme keeps the brand", () => {
    const css = brandThemeToCss("#1e3661");
    expect(css).toContain('[data-theme="light"], :root {');
  });

  it("should follow the system preference when no theme is set, like the tokens", () => {
    const css = brandThemeToCss("#1e3661");
    expect(css).toContain(
      '@media (prefers-color-scheme: dark) {\n  :root:not([data-theme="light"]) {'
    );
  });

  it("should scope the light theme to the brand element and its light blocks", () => {
    const css = brandThemeToCss("#1e3661", { scope: ACME });
    expect(css).toContain(`${ACME}[data-theme="light"], ${ACME} [data-theme="light"], ${ACME} {`);
  });

  it("should read the dark theme on the brand element itself or on its own blocks", () => {
    const css = brandThemeToCss("#1e3661", { scope: ACME });
    expect(css).toContain(`${ACME}[data-theme="dark"], ${ACME} [data-theme="dark"] {`);
  });

  // REASON: `[data-theme="dark"] [data-brand]` suit l'ancêtre sombre le plus lointain. Un
  // élément de marque qui porte son propre thème clair (BrandProvider dans un Theme, calque
  // flottant) serait peint en sombre dans une page sombre.
  it("should let a dark ancestor decide only for a brand element without its own theme", () => {
    const css = brandThemeToCss("#1e3661", { scope: ACME });
    expect(css).toContain(`[data-theme="dark"] ${ACME}:not([data-theme]) {`);
    expect(css).not.toMatch(/\[data-theme="dark"\] \[data-brand="acme"\](?!:not)/);
  });

  it("should follow the system preference for a brand element when no theme is set", () => {
    const css = brandThemeToCss("#1e3661", { scope: ACME });
    expect(css).toContain(
      `@media (prefers-color-scheme: dark) {\n  :root:not([data-theme]) ${ACME}:not([data-theme]) {`
    );
  });

  it("should emit the contained brand button text in every block", () => {
    const css = brandThemeToCss("#1e3661", { scope: ACME });
    const counts = [
      ...css.matchAll(/--button-color-contained-brand-text-default: var\(--text-on-/g),
    ];
    expect(counts.length).toBe(4);
  });

  it("should emit the same brand tokens in every block", () => {
    const css = brandThemeToCss("#1e3661", { scope: ACME });
    const counts = [...css.matchAll(/--background-brand-bold-default:/g)].length;
    expect(counts).toBe(4);
  });
});
