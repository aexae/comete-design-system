import { describe, expect, it } from "vitest";
import { hexToRgb, oklchToHex, rgbToHex, rgbToOklch } from "./oklch";
import { brandThemeToCss, generateBrandTheme } from "./generateBrandTheme";
import { readDeprecatedTokens, readTokenValues } from "../../tokens/cssTokens.testUtils";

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
    const deprecated = readDeprecatedTokens();
    const published = [...readTokenValues().keys()]
      .filter((name) => /^--(background|border|icon|text)-(.+-)?brand(-|$)/.test(name))
      .filter((name) => !deprecated.has(name))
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
    // (200) plus clair que bold (600).
    expect(lightnessOf(theme.light["--background-brand-boldest-default"]!)).toBeLessThan(
      lightnessOf(theme.light["--background-brand-bold-default"]!)
    );
    expect(lightnessOf(theme.dark["--background-brand-boldest-default"]!)).toBeGreaterThan(
      lightnessOf(theme.dark["--background-brand-bold-default"]!)
    );
  });

  it("should invert lightness roles between light and dark themes", () => {
    const theme = generateBrandTheme("#1e3661");
    // bold est sombre en clair, clair en sombre.
    expect(lightnessOf(theme.dark["--background-brand-bold-default"]!)).toBeGreaterThan(
      lightnessOf(theme.light["--background-brand-bold-default"]!)
    );
  });

  it("should throw on an invalid seed", () => {
    expect(() => generateBrandTheme("not-a-color")).toThrow();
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

  it("should emit the same brand tokens in every block", () => {
    const css = brandThemeToCss("#1e3661", { scope: ACME });
    const counts = [...css.matchAll(/--background-brand-bold-default:/g)].length;
    expect(counts).toBe(4);
  });
});
