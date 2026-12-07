// Foundation/Tokens — explorateur des design tokens de @aexae/comete-design-tokens.
//
// Source : l'export plat publié (`tokens.flat.json`) pour la liste des tokens, leur niveau,
// leurs valeurs claire et sombre, leur description et leur dépréciation. Le CSS publié
// (`comete-tokens.css`) ne sert qu'à retrouver l'ordre d'affichage et les alias `var()`, par
// une lecture qui ignore les sélecteurs : leur liste et leur ordre ne sont pas un contrat.
//
// Ce que l'explorateur reprend des références du marché :
// - Atlassian « All tokens » : recherche sur le nom ET la description, filtres par famille,
//   copie du nom au clic, tokens dépréciés masqués par défaut et signalés.
// - GitHub Primer : valeurs claire et sombre côte à côte pour les tokens thématiques.
// - Shopify Polaris : aperçu adapté au type (couleur, espacement, rayon, ombre, typo…).
// - Radix Colors / Tailwind : nuancier des palettes primitives, copie de la valeur.
import tokensRaw from "@aexae/comete-design-tokens/css?raw";
import flat from "@aexae/comete-design-tokens/flat";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import {
  Fragment,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { VisuallyHidden, type Selection } from "react-aria-components";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { BREAKPOINTS } from "@aexae/comete-design-system";
import {
  Button,
  Card,
  Cluster,
  Code,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerProvider,
  Divider,
  Heading,
  Hero,
  Icon,
  InformativeState,
  List,
  ListHead,
  ListItem,
  ListItemButton,
  ListItemSecondaryAction,
  ListItemTrailing,
  ModalDialog,
  SearchField,
  SectionMessage,
  Select,
  Stack,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Tag,
  Text,
  ToggleButton,
  ToggleButtonGroup,
  type SelectItems,
} from "@aexae/comete-design-system/components";
import css from "./Tokens.stories.module.css";

// =======================================================================
// Parsing du CSS
// =======================================================================

type Level = "primitive" | "semantic" | "component";
type Theme = "light" | "dark";

interface RawDecl {
  name: string;
  value: string;
  description: string;
}

/** Déclaration + description JSDoc éventuelle sur la même ligne. */
const DECL_RE = /(--[\w-]+)\s*:\s*([^;]+);[ \t]*(?:\/\*\*([\s\S]*?)\*\/)?/g;

function parseDecls(block: string): RawDecl[] {
  const out: RawDecl[] = [];
  DECL_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = DECL_RE.exec(block)) !== null) {
    out.push({
      name: (m[1] ?? "").trim(),
      value: (m[2] ?? "").trim(),
      description: (m[3] ?? "").replace(/\s+/g, " ").trim(),
    });
  }
  return out;
}

interface ParsedCss {
  decls: (RawDecl & { level: Level })[];
  light: Map<string, string>;
  dark: Map<string, string>;
}

/** Export plat : un enregistrement par variable CSS. */
const FLAT_BY_CSS = new Map(flat.tokens.map((t) => [t.css, t]));

const LEVEL_OF_TIER: Record<string, Level> = {
  base: "primitive",
  theme: "semantic",
  component: "component",
};

/**
 * Assemble les tokens à partir de l'export plat et du CSS.
 *
 * REASON: le CSS est lu d'un bout à l'autre, sans chercher `:root {` ni `[data-theme="dark"]`.
 * Les tokens y sont déclarés sous plusieurs sélecteurs (bloc thémé, repli système) dont la
 * liste change avec le build. Une variable écrite avec une seule valeur dans tout le fichier
 * garde cette écriture, alias `var()` compris. Une variable écrite avec plusieurs valeurs
 * dépend du thème : ses valeurs viennent alors de l'export plat, qui les donne par thème.
 */
function readTokens(source: string): ParsedCss {
  const written = new Map<string, Set<string>>();
  for (const d of parseDecls(source)) {
    const values = written.get(d.name) ?? new Set<string>();
    values.add(d.value);
    written.set(d.name, values);
  }

  const decls: (RawDecl & { level: Level })[] = [];
  const light = new Map<string, string>();
  const dark = new Map<string, string>();
  // L'ordre d'insertion de `written` est celui de la première apparition dans le CSS.
  for (const [name, values] of written) {
    const token = FLAT_BY_CSS.get(name);
    if (!token) continue;
    const single = values.size === 1 ? [...values][0] : undefined;
    light.set(name, single ?? token.light);
    dark.set(name, single ?? token.dark);
    decls.push({
      name,
      value: single ?? token.light,
      description: token.description ?? "",
      level: LEVEL_OF_TIER[token.tier] ?? "primitive",
    });
  }
  return { decls, light, dark };
}

// =======================================================================
// Modèle
// =======================================================================

type Kind =
  | "color"
  | "space"
  | "size"
  | "radius"
  | "shadow"
  | "font-size"
  | "font-weight"
  | "font-family"
  | "font-style"
  | "line-height"
  | "letter-spacing"
  | "duration"
  | "easing"
  | "opacity"
  | "number"
  | "text";

interface Token {
  name: string;
  /** Chemin à points (`background.neutral.subtlest.default`), comme dans Figma et les descriptions. */
  path: string;
  /** Version des tokens qui a introduit ce token sous ce nom. */
  since: string;
  level: Level;
  family: string;
  group: string;
  /** Description sans le préfixe « DEPRECATED : ». */
  description: string;
  deprecated: boolean;
  rawLight: string;
  rawDark: string;
  light: string;
  dark: string;
  /** Valeur différente en thème sombre. */
  themed: boolean;
  kind: Kind;
  /** Nom, description et valeurs normalisés (minuscules, sans accents). */
  search: string;
  /** Nom normalisé, pour classer les correspondances sur le nom en premier. */
  searchName: string;
  order: number;
}

const LEVEL_LABELS: Record<Level, string> = {
  semantic: "Sémantique",
  component: "Composant",
  primitive: "Primitive",
};

interface FamilyDef {
  id: string;
  label: string;
  level: Level;
}

const SEMANTIC_FAMILIES: FamilyDef[] = [
  { id: "background", label: "Fonds", level: "semantic" },
  { id: "surface", label: "Surfaces", level: "semantic" },
  { id: "text", label: "Textes", level: "semantic" },
  { id: "border", label: "Bordures", level: "semantic" },
  { id: "icon", label: "Icônes", level: "semantic" },
  { id: "logo", label: "Logos", level: "semantic" },
];

const PRIMITIVE_FAMILIES: (FamilyDef & { test: RegExp | null })[] = [
  { id: "color", label: "Couleurs", level: "primitive", test: null },
  { id: "space", label: "Espacements", level: "primitive", test: /^--space/ },
  { id: "size", label: "Tailles", level: "primitive", test: /^--size/ },
  { id: "radius", label: "Rayons", level: "primitive", test: /^--radius/ },
  {
    id: "typography",
    label: "Typographie",
    level: "primitive",
    test: /^--(font|line-height|letter-spacing|paragraph)-/,
  },
  { id: "elevation", label: "Élévation", level: "primitive", test: /^--(shadow|elevation)-/ },
  { id: "animation", label: "Animation", level: "primitive", test: /^--(duration|easing)-/ },
  { id: "opacity", label: "Opacité", level: "primitive", test: /^--opacity-/ },
  { id: "z-index", label: "Z-index", level: "primitive", test: /^--z-index-/ },
  { id: "breakpoint", label: "Breakpoints", level: "primitive", test: /^--breakpoint-/ },
  {
    id: "border-width",
    label: "Épaisseurs de bordure",
    level: "primitive",
    test: /^--border-width-/,
  },
  { id: "control", label: "Contrôles", level: "primitive", test: /^--control-/ },
];

/** Composants à nom composé, du plus long au plus court (préfixes ambigus : page, page-bar). */
const COMPOUND_COMPONENTS = [
  "quick-actions-menu",
  "autosave-indicator",
  "avatar-group",
  "page-toolbar",
  "bottom-nav",
  "side-nav",
  "page-bar",
];

const pascal = (kebab: string): string =>
  kebab
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join("");

const isColor = (v: string): boolean => /^(#|rgba?\(|hsla?\(|oklch\(|transparent$)/i.test(v);

const normalize = (s: string): string => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function classify(
  name: string,
  level: Level,
  lightValue: string
): { family: string; group: string } {
  const bare = name.slice(2);
  if (level === "semantic") {
    const [family = "other", ...rest] = bare.split("-");
    const tail = rest.join("-");
    const role =
      /^(on-(light|dark)-surface|accent-[a-z]+(-grey)?)/.exec(tail)?.[0] ?? rest[0] ?? "";
    return { family, group: role };
  }
  if (level === "component") {
    const comp = COMPOUND_COMPONENTS.find((c) => bare.startsWith(`${c}-`)) ?? bare.split("-")[0];
    const component = comp ?? "other";
    const group = bare.slice(component.length + 1).split("-")[0] ?? "";
    return { family: `component:${component}`, group };
  }
  if (isColor(lightValue)) {
    return { family: "color", group: bare.replace(/-\d+(-a)?$/, "") };
  }
  const def = PRIMITIVE_FAMILIES.find((f) => f.test?.test(name));
  // Famille inconnue de l'explorateur (nouveau groupe de tokens) : son premier segment plutôt
  // qu'un fourre-tout « other », pour qu'elle reste identifiable dans la barre latérale.
  const family = def?.id ?? bare.split("-")[0] ?? "other";
  const group = ["typography", "elevation", "animation"].includes(family)
    ? bare
        .split("-")
        .slice(0, family === "typography" ? 2 : 1)
        .join("-")
    : "";
  return { family, group };
}

function kindOf(name: string, value: string): Kind {
  if (isColor(value)) return "color";
  if (/elevation|shadow/.test(name)) return "shadow";
  if (/font-size/.test(name)) return "font-size";
  if (/font-weight/.test(name)) return "font-weight";
  if (/font-family/.test(name)) return "font-family";
  if (/font-style/.test(name)) return "font-style";
  if (/line-height/.test(name)) return "line-height";
  if (/letter-spacing/.test(name)) return "letter-spacing";
  if (/duration/.test(name)) return "duration";
  if (/easing/.test(name)) return "easing";
  if (/opacity/.test(name)) return "opacity";
  if (/radius/.test(name)) return "radius";
  if (/^-?[\d.]+px$/.test(value)) {
    return /space|spacing|padding|gap|overlap|offset|indent/.test(name) ? "space" : "size";
  }
  if (/^-?[\d.]+$/.test(value)) return "number";
  return "text";
}

const PARSED = readTokens(tokensRaw);

function lookup(name: string, theme: Theme): string | undefined {
  return theme === "dark"
    ? (PARSED.dark.get(name) ?? PARSED.light.get(name))
    : PARSED.light.get(name);
}

/** Remplace récursivement les `var(--x)` par leur valeur dans le thème donné. */
function resolve(value: string, theme: Theme, depth = 0): string {
  if (depth > 20) return value;
  return value.replace(
    /var\((--[\w-]+)(?:\s*,\s*([^()]*))?\)/g,
    (whole, ref: string, fallback?: string) => {
      const next = lookup(ref, theme);
      if (next === undefined) return fallback ?? whole;
      return resolve(next, theme, depth + 1);
    }
  );
}

/** Chaîne d'alias : `--a` → `--b` → `--c` (s'arrête sur une valeur littérale). */
function aliasChain(name: string, theme: Theme): string[] {
  const chain: string[] = [];
  let current = lookup(name, theme);
  while (current !== undefined && chain.length < 20) {
    const ref = /^var\((--[\w-]+)\)$/.exec(current)?.[1];
    if (!ref) break;
    chain.push(ref);
    current = lookup(ref, theme);
  }
  return chain;
}

const DEPRECATED_RE = /^DEPRECATED\s*:\s*/i;

const TIER_OF_LEVEL: Record<Level, string> = {
  primitive: "base",
  semantic: "theme",
  component: "component",
};

/** Famille documentée (groupe DTCG avec description) la plus précise qui contient le token. */
function flatGroupOf(path: string, level: Level): (typeof flat.groups)[number] | undefined {
  let best: (typeof flat.groups)[number] | undefined;
  for (const g of flat.groups) {
    if (g.tier !== TIER_OF_LEVEL[level] || !path.startsWith(`${g.path}.`)) continue;
    if (!best || g.path.length > best.path.length) best = g;
  }
  return best;
}

/** Compare deux versions `x.y.z`. */
function compareVersions(a: string, b: string): number {
  const [x, y] = [a.split(".").map(Number), b.split(".").map(Number)];
  for (let i = 0; i < 3; i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

const TOKENS: Token[] = PARSED.decls.map((d, order) => {
  const rawLight = PARSED.light.get(d.name) ?? d.value;
  const rawDark = PARSED.dark.get(d.name) ?? d.value;
  const light = resolve(rawLight, "light");
  const dark = resolve(rawDark, "dark");
  const flatToken = FLAT_BY_CSS.get(d.name);
  const deprecated = Boolean(flatToken?.deprecated) || DEPRECATED_RE.test(d.description);
  const description = d.description.replace(DEPRECATED_RE, "");
  const { family, group } = classify(d.name, d.level, light);
  const bare = d.name.slice(2);
  return {
    name: d.name,
    path: flatToken?.path ?? bare.replace(/-/g, "."),
    since: flatToken?.since ?? flat.version,
    level: d.level,
    family,
    group,
    description,
    deprecated,
    rawLight,
    rawDark,
    light,
    dark,
    themed: light !== dark,
    kind: kindOf(d.name, light),
    search: normalize(
      [d.name, bare.replace(/-/g, " "), bare.replace(/-/g, "."), d.description, light, dark].join(
        " | "
      )
    ),
    searchName: normalize(d.name),
    order,
  };
});

const TOKEN_BY_NAME = new Map(TOKENS.map((t) => [t.name, t]));

/** Tokens qui référencent directement chaque token (`var(--x)` dans leur valeur). */
const REFERENCED_BY: Map<string, string[]> = (() => {
  const map = new Map<string, Set<string>>();
  for (const t of TOKENS) {
    for (const raw of new Set([t.rawLight, t.rawDark])) {
      for (const m of raw.matchAll(/var\((--[\w-]+)/g)) {
        const ref = m[1];
        if (!ref) continue;
        const set = map.get(ref) ?? new Set<string>();
        set.add(t.name);
        map.set(ref, set);
      }
    }
  }
  return new Map([...map].map(([k, v]) => [k, [...v]]));
})();

/** Familles présentes dans le CSS, dans l'ordre d'affichage. */
const FAMILIES: FamilyDef[] = (() => {
  const present = new Set(TOKENS.map((t) => t.family));
  const components = [...present]
    .filter((f) => f.startsWith("component:"))
    .sort()
    .map<FamilyDef>((id) => ({ id, label: pascal(id.slice(10)), level: "component" }));
  const extras = [...present]
    .filter(
      (f) =>
        !f.startsWith("component:") &&
        !SEMANTIC_FAMILIES.some((d) => d.id === f) &&
        !PRIMITIVE_FAMILIES.some((d) => d.id === f)
    )
    .map<FamilyDef>((id) => ({
      id,
      label: pascal(id),
      level: TOKENS.find((t) => t.family === id)?.level ?? "primitive",
    }));
  // Ordre alphabétique des libellés dans chaque niveau (barre latérale et résultats).
  const byLabel = (a: FamilyDef, b: FamilyDef) => a.label.localeCompare(b.label, "fr");
  return [
    ...components.sort(byLabel),
    ...SEMANTIC_FAMILIES.filter((f) => present.has(f.id)).sort(byLabel),
    ...PRIMITIVE_FAMILIES.filter((f) => present.has(f.id))
      .map(({ id, label, level }) => ({ id, label, level }))
      .sort(byLabel),
    ...extras.sort(byLabel),
  ];
})();

/** Libellé d'une sous-catégorie (groupe) : `cool-grey` → `Cool-grey`, `font-size` → `Font-size`. */
const groupLabel = (group: string): string => group.charAt(0).toUpperCase() + group.slice(1);

const FAMILY_BY_ID = new Map(FAMILIES.map((f) => [f.id, f]));
const FAMILY_RANK = new Map(FAMILIES.map((f, i) => [f.id, i]));

// Ordre d'affichage : familles (composants, sémantiques, primitives), puis ordre du CSS.
TOKENS.sort(
  (a, b) => (FAMILY_RANK.get(a.family) ?? 0) - (FAMILY_RANK.get(b.family) ?? 0) || a.order - b.order
);
TOKENS.forEach((t, i) => {
  t.order = i;
});
const LEVEL_ORDER: Level[] = ["component", "semantic", "primitive"];
const DEPRECATED_COUNT = TOKENS.filter((t) => t.deprecated).length;

// =======================================================================
// Recherche, mise en évidence, références dans les descriptions
// =======================================================================

function queryTerms(query: string): string[] {
  return normalize(query.replace(/var\(|\)/g, " "))
    .split(/\s+/)
    .filter(Boolean);
}

/** Met en évidence les termes (insensible à la casse et aux accents). */
function highlight(text: string, terms: string[]): ReactNode {
  if (terms.length === 0 || text === "") return text;
  let flat = "";
  const map: number[] = [];
  for (let i = 0; i < text.length; i++) {
    for (const ch of normalize(text.charAt(i))) {
      flat += ch;
      map.push(i);
    }
  }
  const ranges: [number, number][] = [];
  for (const term of terms) {
    let idx = flat.indexOf(term);
    while (idx !== -1) {
      ranges.push([map[idx] ?? 0, (map[idx + term.length - 1] ?? 0) + 1]);
      idx = flat.indexOf(term, idx + term.length);
    }
  }
  if (ranges.length === 0) return text;
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  const out: ReactNode[] = [];
  let cursor = 0;
  merged.forEach(([s, e], i) => {
    if (s > cursor) out.push(text.slice(cursor, s));
    out.push(
      <mark key={i} className={css["mark"]}>
        {text.slice(s, e)}
      </mark>
    );
    cursor = e;
  });
  if (cursor < text.length) out.push(text.slice(cursor));
  return out;
}

/** Références de tokens dans une description : `text.neutral.boldest.default` ou `--x`. */
const REF_RE = /--[a-z0-9][a-z0-9-]*|\b[a-z][a-z0-9-]*(?:\.[a-z0-9-]+)+/g;

function refToToken(ref: string): string | null {
  const name = ref.startsWith("--") ? ref : `--${ref.replace(/\./g, "-")}`;
  if (TOKEN_BY_NAME.has(name)) return name;
  if (TOKEN_BY_NAME.has(`${name}-default`)) return `${name}-default`;
  return null;
}

// =======================================================================
// Couleurs : formats d'affichage et de copie
// =======================================================================

type ColorFormat = "hex" | "rgb" | "omnisint";

/** Parse une couleur (#hex 3/6/8, rgb(), rgba()) en [r, g, b, a], ou null. */
function parseRgb(v: string): [number, number, number, number] | null {
  const s = v.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(s)?.[1];
  if (hex) {
    const h =
      hex.length === 3
        ? hex
            .split("")
            .map((c) => c + c)
            .join("")
        : hex;
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
      a,
    ];
  }
  const body = /^rgba?\(([^)]+)\)$/i.exec(s)?.[1];
  if (body) {
    const [r, g, b, a = 1] = body
      .split(/[,\s/]+/)
      .filter(Boolean)
      .map(Number);
    if ([r, g, b, a].every((n) => n !== undefined && Number.isFinite(n))) {
      return [r ?? 0, g ?? 0, b ?? 0, a];
    }
  }
  return null;
}

/**
 * Reformate une couleur. Les valeurs non couleur sont renvoyées telles quelles.
 * `omnisint` : entier couleur d'Omnis Studio, `r + g*256 + b*65536` (alpha ignoré).
 */
function formatValue(value: string, format: ColorFormat): string {
  if (!isColor(value) || (format === "hex" && value.startsWith("#"))) return value;
  const rgb = parseRgb(value);
  if (!rgb) return value;
  const [r, g, b, a] = rgb;
  if (format === "omnisint") return String(r + g * 256 + b * 65536);
  if (format === "rgb") return a < 1 ? `rgba(${r}, ${g}, ${b}, ${a})` : `rgb(${r}, ${g}, ${b})`;
  const h = (n: number) => Math.round(n).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}${a < 1 ? h(a * 255) : ""}`;
}

// =======================================================================
// Hooks
// =======================================================================

type LayoutMode = "narrow" | "medium" | "wide";

/** Mode de mise en page selon la largeur du conteneur (BREAKPOINTS.tablet / laptop). */
function useLayoutMode(ref: React.RefObject<HTMLElement | null>): LayoutMode {
  const [mode, setMode] = useState<LayoutMode>("narrow");
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      if (w <= 0) return;
      setMode(w >= BREAKPOINTS.laptop ? "wide" : w >= BREAKPOINTS.tablet ? "medium" : "narrow");
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return mode;
}

interface CopyState {
  copiedId: string | null;
  announcement: string;
  copy: (id: string, text: string) => void;
}

function useCopy(): CopyState {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    []
  );
  const copy = useCallback((id: string, text: string) => {
    try {
      void navigator.clipboard.writeText(text).catch(() => undefined);
    } catch {
      // Presse-papiers indisponible (iframe sans permission) : le retour visuel reste affiché.
    }
    setCopiedId(id);
    setAnnouncement(`${text} copié dans le presse-papiers`);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopiedId(null), 1500);
  }, []);
  return { copiedId, announcement, copy };
}

// =======================================================================
// Aperçus
// =======================================================================

/** Surface sur laquelle afficher un token couleur, selon le thème et le contexte du token. */
function frameBackground(token: Token, theme: Theme): string {
  const n = token.name;
  if (/on-dark-surface/.test(n)) return resolve("var(--surface-comete)", theme);
  if (/on-light-surface/.test(n)) return resolve("var(--surface-default)", "light");
  if (/inverted/.test(n) && token.family !== "surface") {
    return resolve("var(--surface-inverted)", theme);
  }
  return resolve("var(--surface-default)", theme);
}

function ColorSample({ token, theme }: { token: Token; theme: Theme }): ReactElement {
  const color = theme === "dark" ? token.dark : token.light;
  const frameStyle: CSSProperties = { backgroundColor: frameBackground(token, theme) };
  let inner: ReactElement;
  if (token.family === "text" || /-text(-|$)/.test(token.name)) {
    inner = (
      <span className={css["glyph"]} style={{ color }}>
        Aa
      </span>
    );
  } else if (token.family === "border" || /-border(-|$)/.test(token.name)) {
    inner = <span className={css["borderSample"]} style={{ borderColor: color }} />;
  } else {
    inner = <span className={css["swatch"]} style={{ backgroundColor: color }} />;
  }
  return (
    <span
      className={css["frame"]}
      style={frameStyle}
      title={theme === "dark" ? "Thème sombre" : "Thème clair"}
    >
      {inner}
    </span>
  );
}

function EasingCurve({ value }: { value: string }): ReactElement | null {
  const nums = /cubic-bezier\(([^)]+)\)/.exec(value)?.[1]?.split(",").map(Number) ?? [0, 0, 1, 1];
  const [x1 = 0, y1 = 0, x2 = 1, y2 = 1] = nums;
  // Marge autour du carré unité : les courbes qui dépassent (emphasized) restent visibles.
  // Le trait est en pixels écran (non-scaling-stroke), pas en unités du viewBox.
  return (
    <svg className={css["curve"]} viewBox="-0.1 -0.2 1.2 1.4" aria-hidden="true">
      <path
        d="M0,1 L1,0"
        fill="none"
        className={css["curveGuide"]}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={`M0,1 C${x1},${1 - y1} ${x2},${1 - y2} 1,0`}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Aperçu adapté au type du token. `themes` : thèmes à montrer pour une couleur. */
function Preview({ token, large = false }: { token: Token; large?: boolean }): ReactElement {
  const v = `var(${token.name})`;
  const className = [css["preview"], large ? css["previewLarge"] : undefined]
    .filter(Boolean)
    .join(" ");
  let content: ReactNode;
  switch (token.kind) {
    case "color":
      content = (
        <>
          <ColorSample token={token} theme="light" />
          {(token.themed || token.level !== "primitive") && (
            <ColorSample token={token} theme="dark" />
          )}
        </>
      );
      break;
    case "space":
    case "size":
      content = /^-/.test(token.light) ? (
        <span className={css["valueText"]}>{token.light}</span>
      ) : (
        <span className={css["bar"]} style={{ width: v }} />
      );
      break;
    case "radius":
      content = <span className={css["radiusSample"]} style={{ borderRadius: v }} />;
      break;
    case "shadow":
      content = (
        <span className={css["neutralBox"]}>
          <span className={css["shadowSample"]} style={{ boxShadow: v }} />
        </span>
      );
      break;
    case "font-size":
    case "font-weight":
    case "font-family":
    case "font-style":
    case "letter-spacing": {
      const prop = {
        "font-size": "fontSize",
        "font-weight": "fontWeight",
        "font-family": "fontFamily",
        "font-style": "fontStyle",
        "letter-spacing": "letterSpacing",
      }[token.kind];
      content = (
        <span className={css["neutralBox"]}>
          <span style={{ [prop]: v }}>Aa</span>
        </span>
      );
      break;
    }
    case "opacity":
      content = <span className={css["opacitySample"]} style={{ opacity: v }} />;
      break;
    case "easing":
      content = (
        <span className={css["neutralBox"]}>
          <EasingCurve value={token.light} />
        </span>
      );
      break;
    default:
      content = (
        <span className={css["neutralBox"]}>
          <span className={css["valueText"]}>{token.light}</span>
        </span>
      );
  }
  return (
    <span className={className} aria-hidden="true">
      {content}
    </span>
  );
}

// =======================================================================
// Briques d'interface
// =======================================================================

function CopyButton({
  id,
  text,
  label,
  copyState,
  iconOnly = false,
  isFullWidth = false,
}: {
  id: string;
  text: string;
  label?: string;
  copyState: CopyState;
  iconOnly?: boolean;
  isFullWidth?: boolean;
}): ReactElement {
  const copied = copyState.copiedId === id;
  return (
    <Button
      appearance={iconOnly ? "subtle" : "outlined"}
      density="compact"
      isFullWidth={isFullWidth}
      iconBefore={copied ? "Check" : "ContentCopy"}
      aria-label={iconOnly ? (copied ? `${text} copié` : `Copier ${text}`) : undefined}
      onPress={() => copyState.copy(id, text)}
    >
      {iconOnly ? undefined : copied ? "Copié" : (label ?? "Copier")}
    </Button>
  );
}

function TokenTags({ token, withFamily = false }: { token: Token; withFamily?: boolean }) {
  return (
    <Cluster gap="050" align="center">
      {token.deprecated && <Tag label="Déprécié" color="warning" appearance="subtle" />}
      {withFamily && (
        <Tag
          label={FAMILY_BY_ID.get(token.family)?.label ?? token.family}
          color="neutral"
          appearance="outlined"
        />
      )}
      <Tag label={LEVEL_LABELS[token.level]} color="neutral" appearance="subtle" />
      {token.kind === "color" && token.themed && (
        <Tag label="Clair / sombre" color="information" appearance="subtle" />
      )}
    </Cluster>
  );
}

/** Description avec les tokens cités cliquables. */
function RichDescription({
  text,
  onNavigate,
  color = "subtle",
}: {
  text: string;
  onNavigate: (name: string) => void;
  color?: "default" | "subtle";
}): ReactElement {
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const m of text.matchAll(REF_RE)) {
    const target = refToToken(m[0]);
    if (!target || m.index === undefined) continue;
    if (m.index > cursor) parts.push(text.slice(cursor, m.index));
    parts.push(
      <Button
        key={m.index}
        appearance="link"
        isInline
        onPress={() => onNavigate(target)}
        aria-label={`Voir le token ${target}`}
      >
        <span className={css["refText"]}>{m[0]}</span>
      </Button>
    );
    cursor = m.index + m[0].length;
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return (
    <Text size="small" color={color}>
      {parts}
    </Text>
  );
}

// =======================================================================
// Détail d'un token
// =======================================================================

/** Colonne de valeur du détail (maquette Figma 21627:3662) : thème, carte, copie. */
function ValueBlock({
  token,
  theme,
  colorFormat,
  copyState,
}: {
  token: Token;
  theme: Theme;
  colorFormat: ColorFormat;
  copyState: CopyState;
}): ReactElement {
  const value = formatValue(theme === "dark" ? token.dark : token.light, colorFormat);
  return (
    <Stack gap="100">
      <Text size="medium">
        {theme === "dark" ? "Thème sombre" : token.themed ? "Thème clair" : "Valeur"}
      </Text>
      {token.kind === "color" ? (
        <ValueCard token={token} theme={theme} colorFormat={colorFormat} showValue />
      ) : (
        <span className={[css["valueCard"], css["valueCardFull"]].join(" ")}>
          <Preview token={token} large />
          <span className={css["valueLabel"]}>{value}</span>
        </span>
      )}
      <CopyButton
        id={`${token.name}:${theme}`}
        text={value}
        label="Copier la valeur"
        copyState={copyState}
        isFullWidth
      />
    </Stack>
  );
}

function TokenLink({
  name,
  onNavigate,
}: {
  name: string;
  onNavigate: (name: string) => void;
}): ReactElement {
  return (
    <Button appearance="link" isInline onPress={() => onNavigate(name)}>
      <span className={css["refText"]}>{TOKEN_BY_NAME.get(name)?.path ?? name}</span>
    </Button>
  );
}

/** Phrase de paire dans une description : « Texte en text.x.y. » */
const PAIR_SENTENCE_RE = /^Texte en /;

/**
 * Canal Teams des signalements (« Design system, icônes, logos et tokens »). Un lien de canal
 * ne prérempli pas de message : le texte est copié, puis collé dans le canal.
 */
const REPORT_CHANNEL =
  "https://teams.microsoft.com/l/channel/19%3AbwBkcsbMjS0jsvobGrAgNuH3sIfMfXj3Wm2y_zOEztc1%40thread.tacv2/Design%20system%2C%20ic%C3%B4nes%2C%20logos%20et%20tokens?groupId=48d91ecf-f8d1-4494-9932-74e7016f6dd3&tenantId=a557c269-4546-4d0d-8c71-c648b78e708b&ngc=true&allowXTenantAccess=true";

/**
 * Signalement d'un problème sur un token : la référence du token est copiée dans le
 * presse-papiers et le canal Teams s'ouvre. Le message et les captures se rédigent dans Teams.
 */
function ReportButton({ token }: { token: Token }): ReactElement {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const reference = `Problème sur le token ${token.path} (var(${token.name})), tokens ${flat.version} :`;
  useEffect(() => setStatus("idle"), [token.name]);

  const report = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
    window.open(REPORT_CHANNEL, "_blank", "noopener,noreferrer");
  };

  return (
    <Stack gap="100">
      <div>
        <Button appearance="subtle" color="comete" onPress={() => void report()}>
          J’ai un problème avec ce token
        </Button>
      </div>
      <span role="status">
        {status === "copied" && (
          <Text size="small" color="subtle">
            Référence du token copiée : collez-la dans le canal Teams « Design system, icônes, logos
            et tokens », décrivez le problème et joignez vos captures.
          </Text>
        )}
        {status === "manual" && (
          <Text size="small" color="subtle">
            Copiez cette référence dans le canal Teams :{" "}
            <span className={css["inlineCode"]}>{reference}</span>
          </Text>
        )}
      </span>
    </Stack>
  );
}

function TokenDetail({
  token,
  colorFormat,
  copyState,
  onNavigate,
  onBack,
  backLabel,
  showTitle = true,
}: {
  token: Token;
  colorFormat: ColorFormat;
  copyState: CopyState;
  onNavigate: (name: string) => void;
  onBack?: () => void;
  backLabel?: string;
  showTitle?: boolean;
}): ReactElement {
  const lightChain = aliasChain(token.name, "light");
  const darkChain = aliasChain(token.name, "dark");
  const sameChain = lightChain.join() === darkChain.join();
  const usedBy = REFERENCED_BY.get(token.name) ?? [];
  const palette =
    token.family === "color"
      ? TOKENS.filter((t) => t.family === "color" && t.group === token.group)
      : [];

  // La description se lit en deux temps : l'usage, puis les paires (« Texte en … »).
  const sentences = token.description.split(/(?<=\.)\s+/).filter(Boolean);
  const usage = sentences.filter((x) => !PAIR_SENTENCE_RE.test(x)).join(" ");
  const pairs = sentences.filter((x) => PAIR_SENTENCE_RE.test(x));

  return (
    <Stack gap="200">
      {onBack && (
        <div>
          <Button appearance="subtle" density="compact" iconBefore="ArrowBack" onPress={onBack}>
            {backLabel ?? "Retour"}
          </Button>
        </div>
      )}
      <Stack gap="100">
        {showTitle && (
          <Heading size="xxsmall" as="h2">
            {token.path}
          </Heading>
        )}
        <TokenTags token={token} withFamily />
        <Text size="small" color="subtle">
          Introduit dans la version {token.since}
        </Text>
      </Stack>

      {token.deprecated ? (
        <SectionMessage appearance="warning" title="Token déprécié">
          <RichDescription text={token.description} onNavigate={onNavigate} />
        </SectionMessage>
      ) : token.description ? (
        <>
          {usage && (
            <div className={css["detailLine"]}>
              <span className={css["detailIcon"]} aria-hidden="true">
                <Icon icon="Notes" size={16} spacing="none" />
              </span>
              <RichDescription text={usage} onNavigate={onNavigate} color="default" />
            </div>
          )}
          {pairs.map((pair) => (
            <div key={pair} className={[css["detailLine"], css["detailLinePair"]].join(" ")}>
              <span className={css["pairGlyph"]} aria-hidden="true">
                Aa
              </span>
              <RichDescription text={pair} onNavigate={onNavigate} color="default" />
            </div>
          ))}
        </>
      ) : (
        <Text size="small" color="subtlest">
          Pas de description.
        </Text>
      )}

      <div>
        <CopyButton
          id={`${token.name}:var`}
          text={`var(${token.name})`}
          label="Copier la variable CSS"
          copyState={copyState}
        />
      </div>

      <Divider />

      <div
        className={[css["valueGrid"], token.themed ? css["valueGridThemed"] : undefined]
          .filter(Boolean)
          .join(" ")}
      >
        <ValueBlock token={token} theme="light" colorFormat={colorFormat} copyState={copyState} />
        {token.themed && (
          <ValueBlock token={token} theme="dark" colorFormat={colorFormat} copyState={copyState} />
        )}
      </div>

      {lightChain.length > 0 && (
        <>
          <Divider />
          <Stack gap="075">
            <Heading size="xxsmall" as="h3">
              Alias
            </Heading>
            {[
              { label: sameChain ? null : "Clair", chain: lightChain },
              ...(sameChain ? [] : [{ label: "Sombre", chain: darkChain }]),
            ].map(({ label, chain }) => (
              <Text key={label ?? "all"} size="small" as="div">
                {label && <strong>{label} : </strong>}
                {chain.map((ref, i) => (
                  <Fragment key={ref}>
                    {i > 0 && " → "}
                    <TokenLink name={ref} onNavigate={onNavigate} />
                  </Fragment>
                ))}
              </Text>
            ))}
          </Stack>
        </>
      )}

      {palette.length > 1 && (
        <>
          <Divider />
          <Stack gap="075">
            <Heading size="xxsmall" as="h3">
              Palette {token.group}
            </Heading>
            <Cluster gap="050">
              {palette.map((t) => (
                <Button
                  key={t.name}
                  appearance={t.name === token.name ? "contained" : "outlined"}
                  density="compact"
                  onPress={() => onNavigate(t.name)}
                  aria-label={`Voir ${t.name}`}
                >
                  {t.name.slice(token.group.length + 3)}
                </Button>
              ))}
            </Cluster>
          </Stack>
        </>
      )}

      {usedBy.length > 0 && (
        <>
          <Divider />
          <Stack gap="075">
            <Heading size="xxsmall" as="h3">
              Utilisé par {usedBy.length} token{usedBy.length > 1 ? "s" : ""}
            </Heading>
            <Stack gap="050">
              {usedBy.slice(0, 12).map((n) => (
                <div key={n}>
                  <TokenLink name={n} onNavigate={onNavigate} />
                </div>
              ))}
              {usedBy.length > 12 && (
                <Text size="xsmall" color="subtlest">
                  et {usedBy.length - 12} autres (rechercher {token.name} pour tous les voir)
                </Text>
              )}
            </Stack>
          </Stack>
        </>
      )}

      <Divider />

      <ReportButton token={token} />
    </Stack>
  );
}

// =======================================================================
// Liste de résultats
// =======================================================================

const PAGE_SIZE = 120;

/** Couleur sombre (luminance relative sous 0,5) : choisit l'encre lisible sur un cadre. */
function isDarkColor(color: string): boolean {
  const c = parseRgb(color);
  if (!c) return false;
  const [r, g, b] = c;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.5;
}

const FLAT_BY_PATH = new Map(flat.tokens.map((t) => [t.path, t]));

/** Primitives couleur par valeur (hex minuscule), dans l'ordre du CSS. */
const PRIMITIVES_BY_VALUE: Map<string, string[]> = (() => {
  const map = new Map<string, string[]>();
  for (const t of TOKENS) {
    if (t.level !== "primitive" || t.kind !== "color" || t.deprecated) continue;
    const key = formatValue(t.light, "hex").toLowerCase();
    map.set(key, [...(map.get(key) ?? []), t.path]);
  }
  return map;
})();

/** Primitive au bout de la chaîne d'alias de l'export plat (thème clair). */
function basePrimitive(path: string): string | undefined {
  let current = FLAT_BY_PATH.get(path);
  for (let i = 0; current?.alias && i < 20; i++) {
    const next = FLAT_BY_PATH.get(current.alias);
    if (!next) break;
    current = next;
  }
  return current && current.tier === "base" && current.path !== path ? current.path : undefined;
}

/**
 * Nom affiché d'une valeur : la primitive qui porte cette valeur dans le thème (chemin à
 * points), sinon la valeur formatée. Le CSS sémantique est résolu (pas de `var()`) : la
 * primitive se retrouve par sa valeur, celle de l'alias clair d'abord, puis sa palette.
 */
function valueLabel(token: Token, theme: Theme, format: ColorFormat): string {
  const value = theme === "dark" ? token.dark : token.light;
  if (token.level === "primitive") return formatValue(value, format);
  const candidates = PRIMITIVES_BY_VALUE.get(formatValue(value, "hex").toLowerCase()) ?? [];
  const aliased = basePrimitive(token.path);
  if (aliased && candidates.includes(aliased)) return aliased;
  const palette = aliased?.split(".")[0];
  return (
    candidates.find((c) => palette && c.startsWith(`${palette}.`)) ??
    candidates[0] ??
    formatValue(value, format)
  );
}

/**
 * Carte de valeur d'un thème (maquette Figma 21625:3631) : cadre de la surface du thème,
 * barre de la couleur, nom de la primitive aliasée.
 */
function ValueCard({
  token,
  theme,
  colorFormat,
  showValue = false,
}: {
  token: Token;
  theme: Theme;
  colorFormat: ColorFormat;
  /** Détail : pleine largeur, valeur formatée au lieu de la primitive. */
  showValue?: boolean;
}): ReactElement {
  const frame = frameBackground(token, theme);
  const ink: Theme = isDarkColor(frame) ? "dark" : "light";
  const border = resolve("var(--border-neutral-subtlest)", ink);
  const color = theme === "dark" ? token.dark : token.light;
  const themeLabel = theme === "dark" ? "Sombre" : "Clair";
  return (
    <span
      className={[css["valueCard"], showValue ? css["valueCardFull"] : undefined]
        .filter(Boolean)
        .join(" ")}
      style={{
        backgroundColor: frame,
        borderColor: border,
        color: resolve("var(--text-neutral-boldest-default)", ink),
      }}
      title={`${themeLabel} : ${formatValue(color, colorFormat)}`}
    >
      <span className={css["valueBar"]} style={{ backgroundColor: color, borderColor: border }} />
      <span className={css["valueLabel"]}>
        {showValue
          ? formatValue(theme === "dark" ? token.dark : token.light, colorFormat)
          : valueLabel(token, theme, colorFormat)}
      </span>
    </span>
  );
}

function TokenRow({
  token,
  terms,
  isSelected,
  isCard,
  showDescription,
  colorFormat,
  copyState,
  onSelect,
}: {
  token: Token;
  terms: string[];
  isSelected: boolean;
  isCard: boolean;
  /** Description du token dans la ligne : en recherche, sans pied de famille. */
  showDescription: boolean;
  colorFormat: ColorFormat;
  copyState: CopyState;
  onSelect: (name: string) => void;
}): ReactElement {
  const values =
    token.kind === "color" ? (
      <>
        <ValueCard token={token} theme="light" colorFormat={colorFormat} />
        {(token.themed || token.level !== "primitive") && (
          <ValueCard token={token} theme="dark" colorFormat={colorFormat} />
        )}
      </>
    ) : (
      <span
        className={[
          css["valueCard"],
          token.kind === "shadow" || token.kind === "easing" ? css["valueCardWide"] : undefined,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <Preview token={token} />
        <span className={css["valueLabel"]}>{highlight(token.light, terms)}</span>
      </span>
    );
  return (
    <ListItemButton
      isSelected={isSelected}
      onPress={() => onSelect(token.name)}
      className={[
        css["row"],
        isCard ? css["rowCard"] : undefined,
        token.deprecated && css["deprecated"],
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className={css["rowMain"]}>
        <span className={css["nameTag"]}>{highlight(token.path, terms)}</span>
        {showDescription && token.description && (
          <span className={css["description"]}>{highlight(token.description, terms)}</span>
        )}
        {token.deprecated && (
          <span>
            <Tag label="Déprécié" color="warning" appearance="subtle" />
          </span>
        )}
      </span>
      <ListItemTrailing align={isCard ? "start" : "end"}>
        <span className={css["values"]}>{values}</span>
      </ListItemTrailing>
      <ListItemSecondaryAction>
        <CopyButton
          id={`${token.name}:row`}
          text={`var(${token.name})`}
          copyState={copyState}
          iconOnly
        />
      </ListItemSecondaryAction>
    </ListItemButton>
  );
}

/** Hauteur de ligne assortie à une taille de texte (`--font-size-ui-xl` → `--line-height-ui-xl`). */
function pairedVar(name: string, from: string, to: string): string | undefined {
  const paired = name.replace(from, to);
  return paired !== name && PARSED.light.has(paired) ? `var(${paired})` : undefined;
}

/** Échelle (ui, hero) et cran (xl, s) d'un token typographique : `font-size.hero.xl` → `Hero XL`. */
function scaleLabel(path: string): string {
  const parts = path.split(".").slice(1);
  return parts
    .map((p, i) =>
      p === "ui" || (i === parts.length - 1 && p.length <= 4) ? p.toUpperCase() : groupLabel(p)
    )
    .join(" ");
}

/** Aperçu typographique à la manière d'Atlassian : un texte composé avec le token. */
function TypographySample({ token }: { token: Token }): ReactElement {
  const v = `var(${token.name})`;
  const label = scaleLabel(token.path);
  switch (token.kind) {
    case "font-size":
      return (
        <span
          className={css["typeSample"]}
          style={{
            fontSize: v,
            lineHeight: pairedVar(token.name, "--font-size-", "--line-height-"),
            fontWeight: "var(--font-weight-semibold)",
          }}
        >
          {/* Les tailles hero (jusqu'à 120 px) ne tiennent pas en toutes lettres dans la colonne. */}
          {token.path.includes(".hero.") ? "Ag" : label}
        </span>
      );
    case "line-height":
      return (
        <span
          className={[css["typeSample"], css["typeSampleLines"]].join(" ")}
          style={{
            lineHeight: v,
            fontSize: pairedVar(token.name, "--line-height-", "--font-size-"),
          }}
        >
          Ag
          <br />
          Ag
        </span>
      );
    case "font-weight":
      return (
        <span className={css["typeSample"]} style={{ fontWeight: v }}>
          Graisse {label}
        </span>
      );
    case "font-family":
      return (
        <span className={css["typeSample"]} style={{ fontFamily: v }}>
          Portez ce vieux whisky
        </span>
      );
    case "font-style":
      return (
        <span className={css["typeSample"]} style={{ fontStyle: v }}>
          Style {label}
        </span>
      );
    case "letter-spacing":
      return (
        <span className={css["typeSample"]} style={{ letterSpacing: v }}>
          Interlettrage {label}
        </span>
      );
    default:
      return <span className={css["valueLabel"]}>{token.light}</span>;
  }
}

/**
 * Ligne typographique (modèle Atlassian « Font ») : nom, description et version à gauche,
 * texte composé avec le token à droite.
 */
function TypographyRow({
  token,
  isSelected,
  copyState,
  onSelect,
}: {
  token: Token;
  isSelected: boolean;
  copyState: CopyState;
  onSelect: (name: string) => void;
}): ReactElement {
  return (
    <ListItemButton
      isSelected={isSelected}
      onPress={() => onSelect(token.name)}
      className={[css["row"], css["typeRow"], token.deprecated && css["deprecated"]]
        .filter(Boolean)
        .join(" ")}
    >
      <span className={css["rowMain"]}>
        <span className={css["nameTag"]}>{token.path}</span>
        {token.description && <span className={css["typeDescription"]}>{token.description}</span>}
        <span className={css["groupSince"]}>Introduit dans la version {token.since}</span>
      </span>
      <span className={css["typePreview"]} aria-hidden="true">
        <TypographySample token={token} />
        <span className={css["valueLabel"]}>{token.light}</span>
      </span>
      <ListItemSecondaryAction>
        <CopyButton
          id={`${token.name}:row`}
          text={`var(${token.name})`}
          copyState={copyState}
          iconOnly
        />
      </ListItemSecondaryAction>
    </ListItemButton>
  );
}

/** Familles en vue dense (maquette Figma 21650:12982) : valeur et repère sur une ligne. */
const DENSE_FAMILIES = new Set([
  "space",
  "size",
  "opacity",
  "z-index",
  "breakpoint",
  "control",
  "border-width",
]);
const isDense = (t: Token): boolean => DENSE_FAMILIES.has(t.family) || t.kind === "duration";

/** Largeur de la zone de repère : au-delà, la barre s'estompe (Size12800). */
const DENSE_BAR_MAX = 64;

/** Repère visuel d'une ligne dense : barre (dimension), pastille (opacité, rayon) ou rien. */
function DenseMark({ token }: { token: Token }): ReactElement | null {
  const v = `var(${token.name})`;
  const px = /^(-?[\d.]+)px$/.exec(token.light)?.[1];
  if (token.kind === "opacity") {
    return <span className={css["denseDot"]} style={{ opacity: v }} />;
  }
  if (token.kind === "radius") {
    return <span className={css["denseRadius"]} style={{ borderRadius: v }} />;
  }
  if (token.family === "border-width") {
    return <span className={css["denseBorder"]} style={{ borderTopWidth: v }} />;
  }
  if ((token.kind === "space" || token.kind === "size") && px !== undefined && Number(px) > 0) {
    const isClipped = Number(px) > DENSE_BAR_MAX;
    return (
      <span className={css["denseBarArea"]}>
        <span
          className={[css["denseBar"], isClipped ? css["denseBarClipped"] : undefined]
            .filter(Boolean)
            .join(" ")}
          style={{ width: isClipped ? "100%" : v }}
        />
      </span>
    );
  }
  return null;
}

/**
 * Ligne dense (maquette Figma 21650:12982) : nom, cadre avec la valeur et son repère, copie.
 * Sans doctrine commune à la famille (contrôles, z-index), la description suit le nom.
 */
function DenseRow({
  token,
  isSelected,
  showDescription,
  copyState,
  onSelect,
}: {
  token: Token;
  isSelected: boolean;
  showDescription: boolean;
  copyState: CopyState;
  onSelect: (name: string) => void;
}): ReactElement {
  return (
    <ListItemButton
      isSelected={isSelected}
      onPress={() => onSelect(token.name)}
      className={[css["row"], css["radiusRow"], token.deprecated && css["deprecated"]]
        .filter(Boolean)
        .join(" ")}
    >
      <span className={css["denseMain"]}>
        <span className={css["radiusName"]}>{token.path}</span>
        {showDescription && token.description && (
          <span className={css["description"]}>{token.description}</span>
        )}
      </span>
      <span className={css["denseCard"]} aria-hidden="true">
        <span className={css["denseValue"]}>{token.light}</span>
        <DenseMark token={token} />
      </span>
      <ListItemSecondaryAction>
        <CopyButton
          id={`${token.name}:row`}
          text={`var(${token.name})`}
          copyState={copyState}
          iconOnly
        />
      </ListItemSecondaryAction>
    </ListItemButton>
  );
}

/** Ligne de rayon, dense (maquette Figma 21650:12983) : nom, cadre arrondi et valeur, copie. */
function RadiusRow({
  token,
  isSelected,
  copyState,
  onSelect,
}: {
  token: Token;
  isSelected: boolean;
  copyState: CopyState;
  onSelect: (name: string) => void;
}): ReactElement {
  return (
    <ListItemButton
      isSelected={isSelected}
      onPress={() => onSelect(token.name)}
      className={[css["row"], css["radiusRow"], token.deprecated && css["deprecated"]]
        .filter(Boolean)
        .join(" ")}
    >
      <span className={css["radiusName"]}>{token.path}</span>
      <span className={css["radiusValue"]} aria-hidden="true">
        <span className={css["radiusFrame"]} style={{ borderRadius: `var(${token.name})` }} />
        <span className={css["radiusLabel"]}>{token.light}</span>
      </span>
      <ListItemSecondaryAction>
        <CopyButton
          id={`${token.name}:row`}
          text={`var(${token.name})`}
          copyState={copyState}
          iconOnly
        />
      </ListItemSecondaryAction>
    </ListItemButton>
  );
}

/**
 * Pied d'un token et de ses états (default, hovered, pressed), à la manière d'Atlassian :
 * une seule description d'usage, celle de l'état par défaut, et la version d'introduction.
 */
function StateGroupFooter({
  description,
  since,
}: {
  description: string;
  since: string;
}): ReactElement {
  return (
    <ListItem className={css["groupFooter"]}>
      {description && <span className={css["groupDescription"]}>{description}</span>}
      <span className={css["groupSince"]}>Introduit dans la version {since}</span>
    </ListItem>
  );
}

/**
 * Documentation d'une famille : groupe DTCG le plus précis (Button, red, font-size), sinon la
 * description commune à tous ses tokens (échelles space, size, radius).
 */
function familyDoc(token: Token): { key: string; description: string; since: string } | undefined {
  const group = flatGroupOf(token.path, token.level);
  if (group?.description) {
    return { key: group.path, description: group.description, since: group.since ?? token.since };
  }
  const siblings = TOKENS.filter(
    (t) => t.family === token.family && t.group === token.group && !t.deprecated
  );
  const shared = siblings[0]?.description;
  if (!shared || siblings.some((t) => t.description !== shared)) return undefined;
  return {
    key: `${token.family}:${token.group}`,
    description: shared,
    since: siblings.map((t) => t.since).sort(compareVersions)[0] ?? token.since,
  };
}

/** Tête de section : doctrine de la famille (groupe DTCG) et intitulés des colonnes. */
function SectionIntro({
  description,
  since,
  columns,
  isPlain = false,
  isWideColumn = false,
}: {
  description: string | undefined;
  /** Version d'introduction de la famille (composants et primitives). */
  since?: string;
  columns: string[] | null;
  /** Sans filet : composants et primitives n'ont pas de séparateur entre tokens. */
  isPlain?: boolean;
  /** Colonne de valeur large (aperçus typographiques). */
  isWideColumn?: boolean;
}): ReactElement {
  return (
    <ListItem
      className={[css["sectionIntro"], isPlain ? css["sectionIntroPlain"] : undefined]
        .filter(Boolean)
        .join(" ")}
    >
      {description && <span className={css["sectionDescription"]}>{description}</span>}
      {since && <span className={css["groupSince"]}>Introduit dans la version {since}</span>}
      {columns && (
        <span className={css["columns"]} aria-hidden="true">
          <span className={css["columnMain"]}>Token et description</span>
          {columns.map((c) => (
            <span
              key={c}
              className={[css["columnValue"], isWideColumn ? css["columnValueWide"] : undefined]
                .filter(Boolean)
                .join(" ")}
            >
              {c}
            </span>
          ))}
        </span>
      )}
    </ListItem>
  );
}

/** Clé d'un token sans son état : regroupe default, hovered et pressed. */
const STATE_RE = /\.(default|hovered|pressed)$/;
const stateKey = (t: Token): string => `${t.level}:${t.path.replace(STATE_RE, "")}`;

/** Nuancier des palettes primitives (à la Radix / Tailwind). */
function PaletteView({
  tokens,
  colorFormat,
  selected,
  onSelect,
}: {
  tokens: Token[];
  colorFormat: ColorFormat;
  /** Token ouvert dans le détail, marqué dans la palette. */
  selected: string | null;
  onSelect: (name: string) => void;
}): ReactElement {
  const groups = useMemo(() => {
    const map = new Map<string, Token[]>();
    for (const t of tokens) map.set(t.group, [...(map.get(t.group) ?? []), t]);
    return [...map];
  }, [tokens]);
  return (
    <Stack gap="300">
      {groups.map(([group, list]) => (
        <Stack key={group} gap="100">
          <Heading size="xxsmall" as="h3">
            {group}
          </Heading>
          {list[0] && familyDoc(list[0]) && (
            <Text size="small" color="subtle">
              {familyDoc(list[0])?.description}
            </Text>
          )}
          <div className={css["palette"]}>
            {list.map((t) => (
              <Card
                key={t.name}
                appearance="outlined"
                className={t.name === selected ? css["tileSelected"] : undefined}
                onPress={() => onSelect(t.name)}
                aria-label={`${t.name}, ${formatValue(t.light, colorFormat)}`}
              >
                <span className={css["tile"]}>
                  <span className={css["tileSwatch"]} style={{ backgroundColor: t.light }} />
                  <span className={css["tileLabel"]}>
                    {t.name.slice(group.length + 3) || t.name}
                  </span>
                  <span className={css["tileLabel"]}>{formatValue(t.light, colorFormat)}</span>
                </span>
              </Card>
            ))}
          </div>
        </Stack>
      ))}
    </Stack>
  );
}

// =======================================================================
// Token picker : questions successives jusqu'au token (à la manière d'Atlassian)
// =======================================================================

/** Tokens proposés : couleurs sémantiques et élévations, hors dépréciés. */
const PICKER_TOKENS = TOKENS.filter(
  (t) => !t.deprecated && (t.level === "semantic" || t.path.startsWith("elevation."))
);
const PICKER_BY_PATH = new Map(PICKER_TOKENS.map((t) => [t.path, t]));
/** Réponse « ce token » quand un chemin est à la fois un token et un parent (icon.on-dark-surface). */
const SELF = "=";

const PICKER_LABELS: Record<string, string> = {
  background: "Fond d’un élément",
  surface: "Surface (conteneur)",
  text: "Texte",
  border: "Bordure",
  icon: "Icône",
  logo: "Logo",
  elevation: "Ombre (élévation)",
  neutral: "Neutre",
  default: "Par défaut",
  comete: "Comète (interactif)",
  brand: "Charte du client",
  selected: "Sélection",
  success: "Succès",
  warning: "Avertissement",
  critical: "Critique",
  information: "Information",
  accent: "Accent",
  inverted: "Inversé",
  field: "Champ de saisie",
  cycle: "Jour et nuit",
  focused: "Focus",
  "on-dark-surface": "Sur une surface sombre fixe",
  "on-light-surface": "Sur une surface claire fixe",
  invisible: "Invisible",
  sunken: "En creux",
  raise: "Surélevée",
  overlay: "Couche modale",
  mask: "Voile",
  placeholder: "Logo de démo",
  subtlest: "Très discret (subtlest)",
  subtle: "Discret (subtle)",
  bold: "Marqué (bold)",
  boldest: "Très marqué (boldest)",
  hovered: "Survolé",
  pressed: "Pressé",
  primary: "Principal (primary)",
  secondary: "Secondaire (secondary)",
  [SELF]: "Sans variante",
};

const PICKER_STATES = new Set(["default", "hovered", "pressed"]);
const PICKER_LEVELS = new Set(["subtlest", "subtle", "bold", "boldest"]);

/** Segments possibles après un préfixe, dans l'ordre des tokens. */
function pickerOptions(prefix: string[]): string[] {
  if (prefix[prefix.length - 1] === SELF) return [];
  const base = prefix.join(".");
  const segments: string[] = [];
  for (const t of PICKER_TOKENS) {
    if (base && !t.path.startsWith(`${base}.`)) continue;
    const seg = t.path.split(".")[prefix.length];
    if (seg !== undefined && !segments.includes(seg)) segments.push(seg);
  }
  if (segments.length > 0 && PICKER_BY_PATH.has(base)) segments.unshift(SELF);
  return segments;
}

function pickerQuestion(prefix: string[], options: string[]): { title: string; short: string } {
  if (prefix.length === 0) return { title: "À quoi sert la couleur ?", short: "Élément" };
  if (options.every((o) => PICKER_STATES.has(o)))
    return { title: "Dans quel état ?", short: "État" };
  if (options.every((o) => PICKER_LEVELS.has(o) || o === SELF)) {
    return { title: "Quelle intensité ?", short: "Intensité" };
  }
  if (prefix[0] === "elevation") return { title: "Quelle hauteur ?", short: "Hauteur" };
  if (prefix.length === 1) {
    return prefix[0] === "surface"
      ? { title: "Quelle profondeur ?", short: "Profondeur" }
      : { title: "Quel rôle porte la couleur ?", short: "Rôle" };
  }
  return { title: "Laquelle ?", short: "Variante" };
}

/** Première phrase de la doctrine du groupe, sinon du token (ou de son état par défaut). */
function pickerHint(path: string): string {
  const group = flat.groups.find(
    (g) => g.path === path && (g.tier === "theme" || path.startsWith("elevation"))
  );
  const text =
    group?.description ??
    PICKER_BY_PATH.get(path)?.description ??
    PICKER_BY_PATH.get(`${path}.default`)?.description ??
    "";
  return text.split(/(?<=\.)\s+/)[0] ?? "";
}

interface PickerStep {
  depth: number;
  options: string[];
  choice?: string;
}

/** Étapes déduites des réponses ; une question à une seule réponse se répond seule. */
function pickerSteps(answers: string[]): { steps: PickerStep[]; path: string[] } {
  const path = [...answers];
  const steps: PickerStep[] = [];
  for (let depth = 0; depth < 12; depth++) {
    const options = pickerOptions(path.slice(0, depth));
    if (options.length === 0) break;
    if (depth === path.length) {
      const only = options.length === 1 ? options[0] : undefined;
      if (only === undefined) {
        steps.push({ depth, options });
        break;
      }
      path.push(only);
    }
    steps.push({ depth, options, choice: path[depth] });
  }
  return { steps, path };
}

function TokenPicker({
  isOpen,
  onOpenChange,
  colorFormat,
  copyState,
  onShow,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  colorFormat: ColorFormat;
  copyState: CopyState;
  onShow: (name: string) => void;
}): ReactElement {
  const [answers, setAnswers] = useState<string[]>([]);
  const { steps, path } = pickerSteps(answers);
  const current = steps.find((s) => s.choice === undefined);
  const result = current ? undefined : PICKER_BY_PATH.get(path.filter((s) => s !== SELF).join("."));
  const label = (seg: string) => PICKER_LABELS[seg] ?? seg;
  const answered = steps.filter((s) => s.choice !== undefined);

  return (
    <ModalDialog
      title="Token picker"
      width="xlarge"
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onClose={() => onOpenChange(false)}
    >
      <div className={css["picker"]}>
        <Stack gap="150">
          {answered.length > 0 && (
            <List aria-label="Vos réponses" isBordered hasDividers>
              {answered.map((s) => (
                <ListItemButton
                  key={s.depth}
                  className={css["pickerAnswer"]}
                  isDisabled={s.options.length === 1}
                  onPress={() => setAnswers(path.slice(0, s.depth))}
                  aria-label={`Modifier : ${pickerQuestion(path.slice(0, s.depth), s.options).short}, ${label(s.choice ?? "")}`}
                >
                  <Text size="small" weight="medium" as="span" grow>
                    {pickerQuestion(path.slice(0, s.depth), s.options).short}
                  </Text>
                  <Text size="small" as="span" color="subtle">
                    {label(s.choice ?? "")}
                  </Text>
                  {s.options.length > 1 && <Icon icon="ChevronRight" size={16} spacing="none" />}
                </ListItemButton>
              ))}
            </List>
          )}
          {current && (
            <div className={css["pickerQuestion"]}>
              <Heading size="xsmall" as="h3" color="inverted">
                {pickerQuestion(path.slice(0, current.depth), current.options).title}
              </Heading>
            </div>
          )}
        </Stack>

        <div className={css["pickerPanel"]}>
          {current ? (
            <Stack gap="100">
              <Text size="small" color="subtle">
                Choisissez une réponse
              </Text>
              <List aria-label="Réponses" isBordered hasDividers>
                {current.options.map((seg) => {
                  const hint = pickerHint(
                    seg === SELF
                      ? path.slice(0, current.depth).join(".")
                      : [...path.slice(0, current.depth), seg].join(".")
                  );
                  return (
                    <ListItemButton
                      key={seg}
                      onPress={() => setAnswers([...path.slice(0, current.depth), seg])}
                    >
                      <span className={css["pickerOption"]}>
                        <Text size="medium" weight="medium" as="span">
                          {label(seg)}
                        </Text>
                        {hint && (
                          <Text size="small" color="subtle" as="span">
                            {hint}
                          </Text>
                        )}
                      </span>
                    </ListItemButton>
                  );
                })}
              </List>
            </Stack>
          ) : result ? (
            <Stack gap="200">
              <Cluster gap="100" align="center">
                <Heading size="small" as="h3" grow>
                  Votre token
                </Heading>
                <Button appearance="subtle" density="compact" onPress={() => setAnswers([])}>
                  Recommencer
                </Button>
              </Cluster>
              <span className={css["nameTag"]}>{result.path}</span>
              <span className={css["values"]}>
                {result.kind === "color" ? (
                  <>
                    <ValueCard token={result} theme="light" colorFormat={colorFormat} showValue />
                    <ValueCard token={result} theme="dark" colorFormat={colorFormat} showValue />
                  </>
                ) : (
                  <span className={[css["valueCard"], css["valueCardFull"]].join(" ")}>
                    <Preview token={result} />
                  </span>
                )}
              </span>
              {result.description && (
                <Stack gap="050">
                  <Heading size="xxsmall" as="h4">
                    Description
                  </Heading>
                  <Text size="small">{result.description}</Text>
                </Stack>
              )}
              <Cluster gap="100">
                <CopyButton
                  id={`${result.name}:picker`}
                  text={`var(${result.name})`}
                  label="Copier la variable CSS"
                  copyState={copyState}
                />
                <Button
                  appearance="outlined"
                  density="compact"
                  onPress={() => {
                    onShow(result.name);
                    onOpenChange(false);
                  }}
                >
                  Voir le détail
                </Button>
              </Cluster>
            </Stack>
          ) : null}
        </div>
      </div>
    </ModalDialog>
  );
}

// =======================================================================
// Explorateur
// =======================================================================

type LevelFilter = Level | "all";

/** Ordre de la maquette : composants (par défaut), sémantiques, primitives, puis tous. */
const LEVEL_FILTERS: { id: LevelFilter; label: string }[] = [
  { id: "component", label: "Composants" },
  { id: "semantic", label: "Sémantiques" },
  { id: "primitive", label: "Primitives" },
  { id: "all", label: "Tous" },
];

/** Titre de la colonne centrale selon le niveau (maquette Figma 21653:9756). */
const LEVEL_TITLES: Record<LevelFilter, string> = {
  component: "Tokens de composants",
  semantic: "Tokens sémantiques",
  primitive: "Tokens primitifs",
  all: "Tous les tokens",
};

const COLOR_FORMATS: { id: ColorFormat; label: string }[] = [
  { id: "hex", label: "HEX" },
  { id: "rgb", label: "RGB" },
  { id: "omnisint", label: "Omnis" },
];

/** Valeur d'un ToggleButtonGroup à sélection simple. */
function singleKey(keys: Selection): string | null {
  if (keys === "all") return null;
  const [first] = [...keys];
  return first === undefined ? null : String(first);
}

function TokenExplorer(): ReactElement {
  const rootRef = useRef<HTMLDivElement>(null);
  const mode = useLayoutMode(rootRef);
  const isWide = mode === "wide";
  const isNarrow = mode === "narrow";

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [level, setLevel] = useState<LevelFilter>("component");
  const [family, setFamilyState] = useState<string>("all");
  /** Sous-catégorie de la famille choisie (groupe : color, neutral, cool-grey…), ou null. */
  const [group, setGroup] = useState<string | null>(null);
  const [tab, setTab] = useState<string>("all");
  const [showDeprecated, setShowDeprecated] = useState(false);
  const [colorFormat, setColorFormat] = useState<ColorFormat>("hex");
  const [selected, setSelected] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  /** Token à amener à l'écran dans la liste (« Voir le détail » du picker). */
  const [reveal, setReveal] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const copyState = useCopy();

  const setFamily = useCallback((next: string) => {
    setFamilyState(next);
    setGroup(null);
  }, []);

  const terms = useMemo(() => queryTerms(deferredQuery), [deferredQuery]);

  // Tokens qui passent la recherche, le niveau et le filtre « dépréciés » (avant la famille).
  const matching = useMemo(() => {
    const list = TOKENS.filter(
      (t) =>
        (showDeprecated || !t.deprecated) &&
        (level === "all" || t.level === level) &&
        terms.every((term) => t.search.includes(term))
    );
    if (terms.length === 0) return list;
    // Les correspondances sur le nom passent devant celles sur la description.
    const score = (t: Token) => (terms.every((term) => t.searchName.includes(term)) ? 0 : 1);
    return list.sort((a, b) => score(a) - score(b) || a.order - b.order);
  }, [terms, level, showDeprecated]);

  const familyCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of matching) counts.set(t.family, (counts.get(t.family) ?? 0) + 1);
    return counts;
  }, [matching]);

  const visibleFamilies = useMemo(
    () => FAMILIES.filter((f) => level === "all" || f.level === level),
    [level]
  );

  /** Sous-catégories de chaque famille, triées, avec leur nombre de tokens. */
  const groupCounts = useMemo(() => {
    const counts = new Map<string, Map<string, number>>();
    for (const t of matching) {
      if (!t.group) continue;
      const fam = counts.get(t.family) ?? new Map<string, number>();
      fam.set(t.group, (fam.get(t.group) ?? 0) + 1);
      counts.set(t.family, fam);
    }
    return counts;
  }, [matching]);

  const results = useMemo(
    () =>
      family === "all"
        ? matching
        : matching.filter((t) => t.family === family && (group === null || t.group === group)),
    [matching, family, group]
  );

  // Pagination : remise à zéro dès qu'un filtre change.
  const filterKey = `${deferredQuery}|${level}|${family}|${group}|${showDeprecated}`;
  const [page, setPage] = useState({ key: filterKey, limit: PAGE_SIZE });
  const limit = page.key === filterKey ? page.limit : PAGE_SIZE;
  const shown = results.slice(0, limit);

  // Amène le token révélé à l'écran : ouvre assez de pages pour l'afficher, puis le fait
  // défiler au centre une fois rendu. Attend que les filtres posés par `showToken` (recherche
  // différée comprise) soient appliqués.
  useEffect(() => {
    if (!reveal || deferredQuery !== query) return;
    const index = results.findIndex((t) => t.name === reveal);
    if (index < 0) return;
    if (index >= limit) {
      setPage({ key: filterKey, limit: Math.ceil((index + 1) / PAGE_SIZE) * PAGE_SIZE });
      return;
    }
    const target = resultsRef.current?.querySelector<HTMLElement>(
      `[aria-current="true"], .${CSS.escape(css["tileSelected"] ?? "")}`
    );
    if (!target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    setReveal(null);
  }, [reveal, results, limit, filterKey, query, deferredQuery, tab]);

  const selectedToken = selected ? (TOKEN_BY_NAME.get(selected) ?? null) : null;

  const select = useCallback((name: string) => {
    setSelected(name);
    setHistory([]);
    setDrawerOpen(true);
  }, []);

  const navigate = useCallback(
    (name: string) => {
      if (selected) setHistory((h) => [...h, selected]);
      setSelected(name);
      setDrawerOpen(true);
    },
    [selected]
  );

  const back = useCallback(() => {
    setHistory((h) => {
      const prev = h[h.length - 1];
      if (prev) setSelected(prev);
      return h.slice(0, -1);
    });
  }, []);

  const changeLevel = (next: LevelFilter) => {
    setLevel(next);
    const fam = FAMILY_BY_ID.get(family);
    if (fam && next !== "all" && fam.level !== next) setFamily("all");
  };

  const reset = () => {
    setQuery("");
    setLevel("all");
    setFamily("all");
  };

  const showPalette = family === "color" && terms.length === 0;

  /** Affiche un token dans la liste (niveau et famille) et ouvre son détail. */
  const showToken = (name: string) => {
    const token = TOKEN_BY_NAME.get(name);
    if (token) {
      setQuery("");
      setLevel(token.level);
      setFamily(token.family);
    }
    setTab("all");
    select(name);
    setReveal(name);
  };

  const familyLabel = FAMILY_BY_ID.get(family)?.label;
  const title = familyLabel
    ? group
      ? `${familyLabel} / ${groupLabel(group)}`
      : familyLabel
    : LEVEL_TITLES[level];
  const prevName = history[history.length - 1];

  const detail = selectedToken ? (
    <TokenDetail
      token={selectedToken}
      colorFormat={colorFormat}
      copyState={copyState}
      onNavigate={navigate}
      onBack={prevName ? back : undefined}
      backLabel={prevName ? `Retour à ${prevName}` : undefined}
      showTitle={isWide}
    />
  ) : null;

  // ---- Filtres ----------------------------------------------------------

  const levelToggle = (
    <ToggleButtonGroup
      aria-label="Niveau de token"
      size="small"
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[level]}
      onSelectionChange={(keys) => {
        const k = singleKey(keys);
        if (k) changeLevel(k as LevelFilter);
      }}
    >
      {LEVEL_FILTERS.map((l) => (
        <ToggleButton key={l.id} id={l.id}>
          {l.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );

  const formatToggle = (
    <ToggleButtonGroup
      aria-label="Format des couleurs (affichage et copie)"
      size="small"
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[colorFormat]}
      onSelectionChange={(keys) => {
        const k = singleKey(keys);
        if (k) setColorFormat(k as ColorFormat);
      }}
    >
      {COLOR_FORMATS.map((f) => (
        <ToggleButton key={f.id} id={f.id}>
          {f.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );

  const deprecatedSwitch = (
    <Switch isChecked={showDeprecated} onChange={setShowDeprecated}>
      Afficher les dépréciés ({DEPRECATED_COUNT})
    </Switch>
  );

  const familySelectItems: SelectItems = [
    { value: "all", label: `Tous (${matching.length})` },
    ...LEVEL_ORDER.filter((l) => level === "all" || l === level).map((l) => ({
      label: `${LEVEL_LABELS[l]}s`,
      options: visibleFamilies
        .filter((f) => f.level === l)
        .map((f) => ({
          value: f.id,
          label: `${f.label} (${familyCounts.get(f.id) ?? 0})`,
        })),
    })),
  ];

  const familyNav = (
    <nav aria-label="Familles de tokens">
      <List isDense aria-label="Familles">
        <ListItemButton isSelected={family === "all"} onPress={() => setFamily("all")}>
          <Text size="small" as="span" grow>
            Tous
          </Text>
          <Text size="xsmall" as="span" color="subtlest">
            {matching.length}
          </Text>
        </ListItemButton>
        {LEVEL_ORDER.filter((l) => level === "all" || l === level).map((l) => (
          <Fragment key={l}>
            <ListHead>{`${LEVEL_LABELS[l]}s`}</ListHead>
            {visibleFamilies
              .filter((f) => f.level === l)
              .map((f) => {
                const count = familyCounts.get(f.id) ?? 0;
                // Sous-catégories (comme Color > Background chez Atlassian) : famille ouverte.
                const subs =
                  family === f.id
                    ? [...(groupCounts.get(f.id) ?? [])].sort(([a], [b]) =>
                        a.localeCompare(b, "fr")
                      )
                    : [];
                return (
                  <Fragment key={f.id}>
                    <ListItemButton
                      isSelected={family === f.id && group === null}
                      onPress={() => setFamily(f.id)}
                    >
                      <Text
                        size="small"
                        as="span"
                        grow
                        color={count === 0 ? "subtlest" : "default"}
                      >
                        {f.label}
                      </Text>
                      <Text size="xsmall" as="span" color="subtlest">
                        {count}
                      </Text>
                    </ListItemButton>
                    {subs.length > 1 &&
                      subs.map(([g, n]) => (
                        <ListItemButton
                          key={`${f.id}:${g}`}
                          className={css["subItem"]}
                          isSelected={group === g}
                          onPress={() => setGroup(g)}
                        >
                          <Text size="small" as="span" grow color="subtle">
                            {groupLabel(g)}
                          </Text>
                          <Text size="xsmall" as="span" color="subtlest">
                            {n}
                          </Text>
                        </ListItemButton>
                      ))}
                  </Fragment>
                );
              })}
          </Fragment>
        ))}
      </List>
    </nav>
  );

  // ---- Résultats --------------------------------------------------------

  // Sections : en-tête de famille, lignes, puis pied (description de la famille, version).
  const sections: { header: string; tokens: Token[] }[] = [];
  for (const t of shown) {
    const famLabel = FAMILY_BY_ID.get(t.family)?.label ?? t.family;
    const header = terms.length > 0 ? "" : t.group ? `${famLabel} / ${t.group}` : famLabel;
    const current = sections[sections.length - 1];
    if (current && current.header === header) current.tokens.push(t);
    else sections.push({ header, tokens: [t] });
  }
  const groupedRows: ReactNode[] = [];
  const describedGroups = new Set<string>();
  sections.forEach(({ header, tokens }, index) => {
    const row = (t: Token) => (
      <TokenRow
        key={t.name}
        token={t}
        terms={terms}
        isSelected={t.name === selected}
        isCard={isNarrow}
        showDescription={!header}
        colorFormat={colorFormat}
        copyState={copyState}
        onSelect={select}
      />
    );
    if (!header) {
      groupedRows.push(...tokens.map(row));
      return;
    }
    groupedRows.push(<ListHead key={`h:${index}`}>{header}</ListHead>);
    const first = tokens[0];
    const family = first ? familyDoc(first) : undefined;
    const isNew = family !== undefined && !describedGroups.has(family.key);
    if (family) describedGroups.add(family.key);
    const hasDark = tokens.some((t) => t.kind === "color" && (t.themed || t.level !== "primitive"));
    const columns =
      isNarrow || first?.family === "radius" || (first !== undefined && isDense(first))
        ? null
        : first?.family === "typography"
          ? ["Aperçu"]
          : hasDark
            ? ["Clair", "Sombre"]
            : ["Valeur"];
    // Composants et primitives : une description par famille (Button, red), sans pied par token.
    const perFamily = first?.level !== "semantic";
    const introSince =
      isNew && perFamily && first?.family !== "typography" ? family?.since : undefined;
    const introDescription = isNew ? family?.description : undefined;
    // Rien à dire (rayons sans doctrine commune, famille déjà décrite) : pas de tête vide.
    if (introDescription || introSince || columns)
      groupedRows.push(
        <SectionIntro
          key={`i:${index}`}
          description={introDescription}
          since={introSince}
          columns={columns}
          isPlain={perFamily}
          isWideColumn={
            first?.family === "typography" || first?.kind === "shadow" || first?.kind === "easing"
          }
        />
      );
    if (first?.family === "typography") {
      // Modèle Atlassian « Font » : description et version par token, aperçu composé.
      groupedRows.push(
        ...tokens.map((t) => (
          <TypographyRow
            key={t.name}
            token={t}
            isSelected={t.name === selected}
            copyState={copyState}
            onSelect={select}
          />
        ))
      );
      return;
    }
    if (first && isDense(first)) {
      groupedRows.push(
        ...tokens.map((t) => (
          <DenseRow
            key={t.name}
            token={t}
            isSelected={t.name === selected}
            showDescription={!family?.description}
            copyState={copyState}
            onSelect={select}
          />
        ))
      );
      return;
    }
    if (first?.family === "radius") {
      groupedRows.push(
        ...tokens.map((t) => (
          <RadiusRow
            key={t.name}
            token={t}
            isSelected={t.name === selected}
            copyState={copyState}
            onSelect={select}
          />
        ))
      );
      return;
    }
    if (perFamily) {
      groupedRows.push(...tokens.map(row));
      return;
    }
    // Sémantiques : un token et ses états, puis une seule description et la version d'introduction.
    let i = 0;
    while (i < tokens.length) {
      const key = stateKey(tokens[i]);
      const states: Token[] = [];
      while (i < tokens.length && stateKey(tokens[i]) === key) {
        states.push(tokens[i]);
        i++;
      }
      groupedRows.push(...states.map(row));
      const main = states.find((t) => t.path.endsWith(".default")) ?? states[0];
      const since = states.map((t) => t.since).sort(compareVersions)[0] ?? flat.version;
      groupedRows.push(
        <StateGroupFooter
          key={`f:${main?.name ?? i}`}
          description={main?.description ?? ""}
          since={since}
        />
      );
    }
  });

  const resultsSummary = `${results.length} token${results.length > 1 ? "s" : ""}${
    deferredQuery ? ` pour « ${deferredQuery} »` : ""
  }`;

  const resultList =
    results.length === 0 ? (
      <InformativeState
        title="Aucun token"
        description={
          showDeprecated
            ? "Essayez un autre terme, par exemple un composant (Banner) ou un usage (focus, placeholder)."
            : "Essayez un autre terme ou affichez les tokens dépréciés."
        }
        actions={
          <Button appearance="outlined" onPress={reset}>
            Réinitialiser les filtres
          </Button>
        }
      />
    ) : showPalette ? (
      <PaletteView
        tokens={results}
        colorFormat={colorFormat}
        selected={selected}
        onSelect={select}
      />
    ) : (
      <Stack gap="200">
        <List
          aria-label="Tokens"
          hasDividers={!isNarrow && terms.length > 0}
          gap={isNarrow ? "100" : undefined}
          isBordered={!isNarrow}
        >
          {groupedRows}
        </List>
        {results.length > limit && (
          <Cluster gap="150" align="center">
            <Button
              appearance="outlined"
              onPress={() => setPage({ key: filterKey, limit: limit + PAGE_SIZE })}
            >
              Afficher {Math.min(PAGE_SIZE, results.length - limit)} de plus
            </Button>
            <Text size="small" color="subtle">
              {shown.length} sur {results.length}
            </Text>
          </Cluster>
        )}
      </Stack>
    );

  return (
    <DrawerProvider>
      <div ref={rootRef} className={css["explorer"]}>
        <header className={[css["header"], isWide ? css["headerWide"] : undefined].join(" ")}>
          <Stack gap="200">
            <Hero size="xxsmall" as="h1">
              Tokens
            </Hero>
            <Text size="large" color="subtle">
              {TOKENS.length} tokens de @aexae/comete-design-tokens. Cherchez par nom ou par usage
              (« carte », « focus », « Banner »), cliquez sur une ligne pour le détail, sur l’icône
              pour copier <Code>var(--nom)</Code>.
            </Text>
          </Stack>
        </header>

        <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
          <div className={[css["tabBar"], isWide ? css["tabBarWide"] : undefined].join(" ")}>
            <TabList aria-label="Pages des tokens">
              <Tab id="all">Tous les tokens</Tab>
              <Tab id="javascript">Javascript</Tab>
              <Tab id="omnis">Omnis</Tab>
              <Tab id="history">Historique des changements</Tab>
            </TabList>
          </div>

          <TabPanel id="all">
            <div className={[css["layout"], isWide ? css["layoutWide"] : undefined].join(" ")}>
              {isWide && (
                <aside className={[css["aside"], css["navAside"]].join(" ")}>{familyNav}</aside>
              )}

              <main className={css["main"]}>
                <Stack gap="200">
                  {levelToggle}
                  <div className={css["titleRow"]}>
                    <Heading size="xxlarge" as="h2">
                      {title}
                    </Heading>
                    <Cluster gap="200" align="center">
                      {deprecatedSwitch}
                      <Button
                        appearance="outlined"
                        iconBefore="Lightbulb"
                        onPress={() => setPickerOpen(true)}
                      >
                        Token picker
                      </Button>
                    </Cluster>
                  </div>
                </Stack>
                <div className={css["toolbar"]}>
                  <Cluster gap="150" align="center">
                    <div className={css["search"]}>
                      <SearchField
                        aria-label="Rechercher un token par nom, usage ou valeur"
                        placeholder="Rechercher un token, un usage, une valeur…"
                        value={query}
                        onChange={setQuery}
                      />
                    </div>
                    {formatToggle}
                  </Cluster>
                </div>
                <div className={css["filters"]}>
                  <Stack gap="150">
                    {!isWide && (
                      <Select
                        label="Famille"
                        items={familySelectItems}
                        value={family}
                        onChange={(v) => setFamily(v ?? "all")}
                        density="compact"
                      />
                    )}
                    <Text size="small" color="subtle" as="div">
                      <span role="status">{resultsSummary}</span>
                    </Text>
                  </Stack>
                </div>
                <div ref={resultsRef}>{resultList}</div>
              </main>

              {isWide && (
                <aside
                  className={[css["aside"], css["detailAside"]].join(" ")}
                  aria-label="Détail du token"
                >
                  {detail ?? (
                    <InformativeState
                      title="Aucun token sélectionné"
                      description="Cliquez sur une ligne pour voir sa description complète, ses valeurs claire et sombre, ses alias et les tokens qui l’utilisent."
                    />
                  )}
                </aside>
              )}
            </div>
          </TabPanel>

          <TabPanel id="javascript">
            <UsagePage />
          </TabPanel>
          <TabPanel id="omnis">
            <OmnisPage />
          </TabPanel>
          <TabPanel id="history">
            <HistoryPage onSelect={showToken} />
          </TabPanel>
        </Tabs>

        {!isWide && selectedToken && (
          <Drawer
            isOpen={drawerOpen}
            onOpenChange={setDrawerOpen}
            placement={isNarrow ? "bottom" : "right"}
            size={isNarrow ? "full" : "medium"}
            aria-label={`Détail de ${selectedToken.name}`}
          >
            <DrawerHeader onClose={() => setDrawerOpen(false)}>
              <span className={css["detailName"]}>{selectedToken.path}</span>
            </DrawerHeader>
            <DrawerBody>{detail}</DrawerBody>
          </Drawer>
        )}

        <TokenPicker
          isOpen={pickerOpen}
          onOpenChange={setPickerOpen}
          colorFormat={colorFormat}
          copyState={copyState}
          onShow={showToken}
        />

        <VisuallyHidden>
          <span aria-live="polite">{copyState.announcement}</span>
        </VisuallyHidden>
      </div>
    </DrawerProvider>
  );
}

// =======================================================================
// Page « Utilisation »
// =======================================================================

function Snippet({ children }: { children: string }): ReactElement {
  return (
    <pre className={css["pre"]}>
      <code>{children}</code>
    </pre>
  );
}

function UsageSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack gap="150">
      <Heading size="small" as="h2">
        {title}
      </Heading>
      {children}
    </Stack>
  );
}

function UsagePage(): ReactElement {
  return (
    <div className={css["usage"]}>
      <Stack gap="400">
        <Heading size="xxlarge" as="h2">
          Javascript et CSS
        </Heading>
        <UsageSection title="Installation">
          <Snippet>{`pnpm add @aexae/comete-design-tokens`}</Snippet>
          <Text size="medium" color="subtle">
            Les tokens sont des CSS custom properties. Importez le fichier une fois, à la racine de
            l’application.
          </Text>
          <Snippet>{`import "@aexae/comete-design-tokens/css";`}</Snippet>
        </UsageSection>
        <UsageSection title="Dans un CSS Module">
          <Snippet>{`.panel {
  background-color: var(--surface-raise-default);
  border: 1px solid var(--border-neutral-subtle);
  border-radius: var(--radius100);
  color: var(--text-neutral-boldest-default);
  padding: var(--space200);
  box-shadow: var(--elevation-small);
}`}</Snippet>
        </UsageSection>
        <UsageSection title="Choisir le bon niveau">
          <Text size="medium" color="subtle">
            Token de composant (<Code>--button-*</Code>, <Code>--card-*</Code>…), sinon token
            sémantique (<Code>--background-*</Code>, <Code>--text-*</Code>, <Code>--border-*</Code>
            …), et une primitive seulement quand aucun des deux ne couvre le besoin. Les primitives
            ne changent pas avec le thème. Un token déprécié ne doit plus être utilisé : sa
            description indique le remplaçant.
          </Text>
        </UsageSection>
        <UsageSection title="Thème clair et sombre">
          <Text size="medium" color="subtle">
            Les tokens sémantiques et de composant basculent selon l’attribut{" "}
            <Code>data-theme</Code> posé sur <Code>&lt;html&gt;</Code> par le{" "}
            <Code>ThemeProvider</Code>. Ne jamais écrire de couleur propre à un thème.
          </Text>
          <Snippet>{`import { ThemeProvider } from "@aexae/comete-design-system/providers";

<ThemeProvider mode="dark">
  <App />
</ThemeProvider>`}</Snippet>
        </UsageSection>
        <UsageSection title="Nommage">
          <Snippet>{`--{famille}-{rôle}-{intensité}-{état}

--background-neutral-subtle-default
--text-neutral-boldest-default
--border-focused
--space200         (primitive : 16 px)
--radius050        (primitive : 4 px)`}</Snippet>
        </UsageSection>
        <UsageSection title="Lire les tokens en JavaScript">
          <Text size="medium" color="subtle">
            L’export plat donne, pour chaque token, son chemin, sa variable CSS, ses valeurs claire
            et sombre, sa description et sa version d’introduction. Il alimente cet explorateur.
          </Text>
          <Snippet>{`import flat from "@aexae/comete-design-tokens/flat";

const token = flat.tokens.find((t) => t.path === "background.neutral.subtle.default");
token?.css; // "--background-neutral-subtle-default"`}</Snippet>
          <Text size="medium" color="subtle">
            Pour une valeur calculée à l’exécution (canvas, graphique), lire la variable CSS plutôt
            que recopier la valeur : elle suit le thème.
          </Text>
          <Snippet>{`getComputedStyle(document.documentElement)
  .getPropertyValue("--text-neutral-boldest-default");`}</Snippet>
        </UsageSection>
      </Stack>
    </div>
  );
}

/** Onglet Omnis : le JSON plat et résolu lu par Comète SQL. */
function OmnisPage(): ReactElement {
  const base = `https://raw.githubusercontent.com/aexae/comete-design-tokens/v${flat.version}/build/omnis`;
  return (
    <div className={css["usage"]}>
      <Stack gap="400">
        <Heading size="xxlarge" as="h2">
          Omnis
        </Heading>
        <UsageSection title="Fichiers">
          <Text size="medium" color="subtle">
            Comète SQL (Omnis Studio) ne lit ni le CSS ni le paquet npm : elle charge un fichier
            JSON plat et résolu par thème, servi par une URL épinglée sur la version des tokens.
          </Text>
          <Snippet>{`${base}/comete-tokens.light.omnis.json
${base}/comete-tokens.dark.omnis.json`}</Snippet>
        </UsageSection>
        <UsageSection title="Clés">
          <Text size="medium" color="subtle">
            Chaque clé est le chemin du token en camelCase, utilisable comme nom de colonne Omnis.
          </Text>
          <Snippet>{`cool-grey.100                    → coolGrey100
text.neutral.boldest.default     → textNeutralBoldestDefault
Control.Height.Compact           → controlHeightCompact`}</Snippet>
        </UsageSection>
        <UsageSection title="Couleurs">
          <Text size="medium" color="subtle">
            Une couleur est l’entier <Code>rgb()</Code> d’Omnis. Omnis 6 n’ayant pas de
            transparence, une couleur translucide est aplatie sur la surface par défaut du thème (
            <Code>backdrop</Code>). Le format « Omnis » de l’explorateur affiche et copie cette
            valeur.
          </Text>
          <Snippet>{`entier = r + g × 256 + b × 65536`}</Snippet>
        </UsageSection>
        <UsageSection title="Contrat">
          <Text size="medium" color="subtle">
            Les clés lues par Comète sont listées dans <Code>consumers/omnis.json</Code> du dépôt
            des tokens. La CI échoue si l’une d’elles disparaît : renommer un token consommé impose
            un alias ou une coordination avec Comète.
          </Text>
        </UsageSection>
      </Stack>
    </div>
  );
}

/** Nombre de tokens listés par version avant « et N autres ». */
const HISTORY_LIMIT = 48;

/** Onglet Historique : tokens introduits à chaque version, de la plus récente à la plus ancienne. */
function HistoryPage({ onSelect }: { onSelect: (name: string) => void }): ReactElement {
  const versions = useMemo(() => {
    const map = new Map<string, Token[]>();
    for (const t of TOKENS) map.set(t.since, [...(map.get(t.since) ?? []), t]);
    return [...map].sort(([a], [b]) => compareVersions(b, a));
  }, []);
  return (
    <div className={css["usage"]}>
      <Stack gap="400">
        <Stack gap="100">
          <Heading size="xxlarge" as="h2">
            Historique des changements
          </Heading>
          <Text size="medium" color="subtle">
            Tokens introduits à chaque version de @aexae/comete-design-tokens, sous leur nom actuel.
            Un renommage compte comme une introduction.
          </Text>
        </Stack>
        {versions.map(([version, list]) => (
          <Stack key={version} gap="150">
            <Cluster gap="100" align="center">
              <Heading size="small" as="h3">
                {version}
              </Heading>
              <Text size="small" color="subtle">
                {list.length} token{list.length > 1 ? "s" : ""}
              </Text>
            </Cluster>
            <Cluster gap="100">
              {list.slice(0, HISTORY_LIMIT).map((t) => (
                <Button
                  key={t.name}
                  appearance="subtle"
                  density="compact"
                  className={css["historyToken"]}
                  onPress={() => onSelect(t.name)}
                >
                  {t.deprecated ? `${t.path} (déprécié)` : t.path}
                </Button>
              ))}
              {list.length > HISTORY_LIMIT && (
                <Text size="small" color="subtle">
                  et {list.length - HISTORY_LIMIT} autres
                </Text>
              )}
            </Cluster>
          </Stack>
        ))}
      </Stack>
    </div>
  );
}

// =======================================================================
// Stories
// =======================================================================

const meta = {
  title: "Foundation/Tokens",
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Explorateur des design tokens de @aexae/comete-design-tokens. Recherche sur le nom, la description et la valeur, filtres par niveau et par famille, aperçu adapté au type, valeurs claire et sombre, alias, copie de var(--nom) en un clic. Préférez un token de composant, sinon sémantique, et une primitive en dernier recours.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const AllTokens: Story = {
  name: "Token Explorer",
  render: () => <TokenExplorer />,
};

/** Recherche, puis « Voir le détail » du Token picker qui sélectionne le token dans la liste. */
export const AllTokensTest: Story = {
  ...AllTokens,
  name: "Token Explorer (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({
    canvasElement,
    step,
  }: {
    canvasElement: HTMLElement;
    step: (label: string, play: () => Promise<void>) => void | Promise<void>;
  }) => {
    const canvas = within(canvasElement);
    const page = within(document.body);

    await step("la recherche filtre sur la description", async () => {
      const search = await canvas.findByRole("searchbox");
      await userEvent.type(search, "placeholder");
      await expect(await canvas.findByText(/tokens? pour « placeholder »/)).toBeInTheDocument();
      await expect(canvas.queryByText("Aucun token")).not.toBeInTheDocument();
      await userEvent.clear(search);
    });

    await step("« Voir le détail » sélectionne le token dans la liste", async () => {
      // Ligne ou tuile sélectionnée parmi les résultats (le menu des familles est hors de main).
      const selectedResult = () =>
        canvasElement.querySelector('main [aria-current="true"], main [class*="tileSelected"]');
      await expect(selectedResult()).toBeNull();
      await userEvent.click(canvas.getByRole("button", { name: "Token picker" }));
      const dialog = within(await page.findByRole("dialog", { name: "Token picker" }));
      // Première réponse à chaque question, jusqu'au token.
      while (!dialog.queryByRole("button", { name: "Voir le détail" })) {
        const answers = dialog.getByRole("list", { name: "Réponses" });
        const first = within(answers).getAllByRole("button")[0];
        if (!first) throw new Error("Aucune réponse proposée par le picker");
        await userEvent.click(first);
      }
      await userEvent.click(dialog.getByRole("button", { name: "Voir le détail" }));
      await waitFor(() =>
        expect(page.queryByRole("dialog", { name: "Token picker" })).not.toBeInTheDocument()
      );
      await waitFor(() => expect(selectedResult()).not.toBeNull());
    });
  },
};
