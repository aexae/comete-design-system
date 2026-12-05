// Génération de la famille de tokens `brand-*` à partir d'une seule couleur HEX
// (la charte du client). Voir docs/adr/0001-theming-couleur-multi-tenant.md.
//
// Principe : la teinte (H) et la chroma (C) viennent du client ; la luminosité (L)
// de chaque palier est **fixée par le DS** (normalisée par rôle), avec clamp de gamut.
// En clair, le contraste des fonds `bold` (palier 700, texte inversé 5,3:1) avec le texte
// inversé est ainsi garanti par construction. En sombre, `bold` est en 600/500/400 et `boldest`
// en 200/100/50 (tokens 0.52.0) : voir le TODO des tokens pour le contraste du texte sur `bold`
// sombre, encore à arbitrer.

import { hexToRgb, oklchToHex, rgbToOklch } from "./oklch.js";

type Stop = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;

// Cibles de luminosité OKLCH par palier (du plus clair au plus sombre).
const STOP_L: Record<Stop, number> = {
  50: 0.971,
  100: 0.936,
  200: 0.886,
  300: 0.808,
  400: 0.724,
  500: 0.637,
  600: 0.55,
  700: 0.464,
  800: 0.377,
  900: 0.29,
  950: 0.23,
};

/** Construit la rampe tonale complète (teinte/chroma du seed, L imposée par palier). */
function buildScale(seedHex: string): Record<Stop, string> {
  const { c, h } = rgbToOklch(hexToRgb(seedHex));
  const stops = Object.keys(STOP_L).map(Number) as Stop[];
  const scale = {} as Record<Stop, string>;
  for (const stop of stops) {
    scale[stop] = oklchToHex({ l: STOP_L[stop], c, h });
  }
  return scale;
}

// Mapping token → palier, miroir rôle pour rôle de la famille `comete-*` des tokens
// (tokens/theme/light.json et dark.json, 0.55.0) : un composant rendu en `brand` sans
// BrandProvider doit rendre comme en `comete`. Tenir les deux en phase.
// Suffixe de custom property → palier de la rampe.
type Triple = readonly [Stop, Stop, Stop];
const STATES = ["default", "hovered", "pressed"] as const;
const LEVELS = ["subtlest", "subtle", "bold", "boldest"] as const;
type Level = (typeof LEVELS)[number];

/** `prefix-default`, `prefix-hovered`, `prefix-pressed` → paliers. */
const states = (prefix: string, stops: Triple): Record<string, Stop> =>
  Object.fromEntries(STATES.map((state, i) => [`${prefix}-${state}`, stops[i]!]));

/** Grille de texte `text[-surface]-brand-<niveau>-<état>`. */
const textGrid = (prefix: string, grid: Record<Level, Triple>): Record<string, Stop> => {
  const out: Record<string, Stop> = {};
  for (const level of LEVELS) Object.assign(out, states(`${prefix}-${level}`, grid[level]));
  return out;
};

// Paliers des textes de couleur (Figma `semantics`, 2026-12-01).
const TEXT_LIGHT: Record<Level, Triple> = {
  subtlest: [500, 600, 700],
  subtle: [600, 700, 800],
  bold: [700, 800, 900],
  boldest: [800, 900, 950],
};
const TEXT_DARK: Record<Level, Triple> = {
  subtlest: [600, 500, 400],
  subtle: [500, 400, 300],
  bold: [400, 300, 200],
  boldest: [300, 200, 100],
};

// Valeurs fixes dans les deux thèmes : on-dark-surface reprend le sombre, on-light-surface le clair.
const ON_SURFACE: Record<string, Stop> = {
  ...textGrid("text-on-dark-surface-brand", TEXT_DARK),
  ...textGrid("text-on-light-surface-brand", TEXT_LIGHT),
  "icon-on-dark-surface-brand": 200,
  "icon-on-light-surface-brand": 800,
  "border-on-dark-surface-brand": 100,
  "border-on-light-surface-brand": 900,
};

const LIGHT_MAP: Record<string, Stop> = {
  ...states("background-brand-subtlest", [100, 200, 300]),
  ...states("background-brand-subtle", [200, 300, 400]),
  ...states("background-brand-bold", [700, 800, 900]),
  ...states("background-brand-boldest", [800, 900, 950]),
  "border-brand-subtle": 200,
  "border-brand-bold": 900,
  "border-brand-boldest": 950,
  "icon-brand": 800,
  ...textGrid("text-brand", TEXT_LIGHT),
  ...ON_SURFACE,
};

const DARK_MAP: Record<string, Stop> = {
  ...states("background-brand-subtlest", [900, 800, 700]),
  ...states("background-brand-subtle", [800, 700, 600]),
  ...states("background-brand-bold", [600, 500, 400]),
  ...states("background-brand-boldest", [200, 100, 50]),
  "border-brand-subtle": 800,
  "border-brand-bold": 100,
  "border-brand-boldest": 50,
  "icon-brand": 200,
  ...textGrid("text-brand", TEXT_DARK),
  ...ON_SURFACE,
};

export interface BrandTheme {
  /** { "--background-brand-bold-default": "#…", … } pour le thème clair. */
  light: Record<string, string>;
  /** idem pour le thème sombre. */
  dark: Record<string, string>;
}

/**
 * Génère l'ensemble des tokens `brand-*` (clair + sombre) à partir d'une couleur HEX.
 * Fonction pure — mémoïsable par `seedHex`.
 *
 * @param seedHex couleur de marque du client, ex. `"#FF6A00"`.
 */
export function generateBrandTheme(seedHex: string): BrandTheme {
  const scale = buildScale(seedHex);
  const apply = (map: Record<string, Stop>): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const [name, stop] of Object.entries(map)) {
      out[`--${name}`] = scale[stop];
    }
    return out;
  };
  return { light: apply(LIGHT_MAP), dark: apply(DARK_MAP) };
}

const block = (selector: string, vars: Record<string, string>): string => {
  const body = Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join("\n");
  return `${selector} {\n${body}\n}`;
};

/** Repli quand aucun thème n'est posé : la préférence du système décide. */
const media = (rule: string): string =>
  `@media (prefers-color-scheme: dark) {\n${rule
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n")}\n}`;

export interface BrandThemeCssOptions {
  /** Sélecteur cible. Défaut `:root` (mono-tenant). Ex. `[data-brand="acme"]`. */
  scope?: string;
}

/**
 * Produit le CSS d'override de la famille `brand-*`, pour les thèmes clair et sombre.
 *
 * Les tokens redéclarent tout le sémantique sur chaque bloc `[data-theme]` : l'override vise
 * donc les mêmes éléments, sinon un bloc thémé retomberait sur la marque par défaut.
 *
 * Règle suivie : **le thème d'un élément se lit sur son propre attribut**, jamais sur un
 * ancêtre lointain. Un sélecteur `[data-theme="dark"] .x` suit l'ancêtre sombre le plus
 * éloigné, et se trompe dans un bloc clair imbriqué dans une page sombre.
 *
 * - Mono-tenant (`:root`) : mêmes sélecteurs que les tokens, repli système compris.
 * - Multi-tenant (`[data-brand]`) : l'élément de marque sans `data-theme` suit la page,
 *   celui qui en porte un (posé par `BrandProvider` dans un `Theme`, ou par un calque
 *   flottant) et ses descendants thémés suivent leur propre attribut.
 */
export function brandThemeToCss(seedHex: string, options: BrandThemeCssOptions = {}): string {
  const scope = options.scope ?? ":root";
  const { light, dark } = generateBrandTheme(seedHex);

  if (scope === ":root") {
    return [
      // `:root` reste en dernier dans la liste, comme dans le CSS des tokens.
      block('[data-theme="light"], :root', light),
      block('[data-theme="dark"]', dark),
      media(block(':root:not([data-theme="light"])', dark)),
    ].join("\n");
  }

  // L'élément de marque sans thème propre : il suit la page.
  const unthemed = `${scope}:not([data-theme])`;
  return [
    // `scope` seul reste en dernier : le sélecteur se lit toujours `[data-brand="…"] {`.
    block(`${scope}[data-theme="light"], ${scope} [data-theme="light"], ${scope}`, light),
    block(`[data-theme="dark"] ${unthemed}`, dark),
    block(`${scope}[data-theme="dark"], ${scope} [data-theme="dark"]`, dark),
    media(block(`:root:not([data-theme]) ${unthemed}`, dark)),
  ].join("\n");
}
