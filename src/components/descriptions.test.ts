/**
 * Garde des descriptions de composants.
 *
 * Règle du 2026-12-13 (Axel), détaillée dans `docs/figma-mcp-rules.md` §3 :
 * - §1, la définition : commence par le nom du composant sans article, suivi d'un verbe au
 *   présent, 140 caractères au plus, sans deux-points ni parenthèse ;
 * - §2, l'orientation, s'il existe un voisin : des phrases « Pour <besoin>, utiliser <Composant>. »,
 *   140 caractères au plus, qui ne citent que des composants du DS ;
 * - `@keywords` : mots-clés de recherche, recopiés dans la description Figma.
 * §1 et §2 ouvrent le JSDoc (après « Nom — Comète Design System ») et la story.
 *
 * Les composants de `LEGACY` suivent encore la règle du 2026-12-05 (une phrase de 240 caractères
 * qui dit ce qu'il est et quoi prendre à la place). La liste ne peut que diminuer.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Lu depuis la racine du repo (cwd de vitest).
const COMPONENTS = "src/components";
const STORIES = "storybook/stories";
const join = (...parts: string[]): string => parts.join("/");
const MAX_PARAGRAPH = 140;
const LEGACY_MAX_LENGTH = 240;

/** Composants pas encore passés à la règle du 2026-12-13. */
const LEGACY = new Set<string>([
  "Accordion",
  "AvatarGroup",
  "Badge",
  "Banner",
  "Blanket",
  "Bleed",
  "BottomNav",
  "Breadcrumbs",
  "Calendar",
  "Card",
  "Cluster",
  "Code",
  "DatePicker",
  "Divider",
  "Drawer",
  "DropIndicator",
  "Field",
  "FocusRing",
  "Grid",
  "Heading",
  "Hero",
  "Icon",
  "IconTile",
  "Illustration",
  "InformativeState",
  "InputContainer",
  "List",
  "Menu",
  "MonthPicker",
  "Page",
  "Popover",
  "Popup",
  "ProgressBar",
  "ProgressIndicator",
  "QuickActionsMenu",
  "Radio",
  "ScrollArea",
  "SearchField",
  "Select",
  "SideNav",
  "Skeleton",
  "Snackbar",
  "Spinner",
  "Spotlight",
  "Stack",
  "Stepper",
  "Table",
  "Tabs",
  "Tag",
  "Text",
  "TextField",
  "Theme",
  "TimePicker",
  "ToggleButtonGroup",
  "WeekPicker",
  "YearPicker",
]);
/** Story dont le nom diffère du composant. */
const STORY_FILE: Record<string, string> = { Theme: "ThemeOnBlock" };

const names: string[] = readdirSync(COMPONENTS, "utf8")
  .filter((n: string) => !n.startsWith("_") && !n.includes("."))
  .filter((n) => existsSync(join(COMPONENTS, n, `${n}.tsx`)));

/** Identifiants exportés par les composants (RadioGroup, Popover…), cités au §2. */
const exported = new Set<string>(
  names.flatMap((n) =>
    [
      ...readFileSync(join(COMPONENTS, n, `${n}.tsx`), "utf-8").matchAll(
        /^export\s+(?:const|function)\s+([A-Z]\w*)/gm
      ),
    ].map((m) => m[1] ?? "")
  )
);

interface Jsdoc {
  paragraphs: string[];
  keywords: string | undefined;
}

/** JSDoc collé à la déclaration exportée du composant, sans la ligne « Nom — Comète Design System ». */
function jsdoc(name: string): Jsdoc | undefined {
  const source = readFileSync(join(COMPONENTS, name, `${name}.tsx`), "utf-8");
  const decl = new RegExp(`^export\\s+(?:const|function)\\s+${name}\\b`, "m").exec(source);
  if (!decl) return undefined;
  const doc = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*$/.exec(source.slice(0, decl.index));
  if (!doc?.[1]) return undefined;
  const lines = doc[1].split("\n").map((l) => l.replace(/^\s*\* ?/, ""));
  const keywords = lines.find((l) => l.startsWith("@keywords "))?.slice("@keywords ".length);
  const firstTag = lines.findIndex((l) => l.startsWith("@"));
  const paragraphs = lines
    .slice(0, firstTag === -1 ? undefined : firstTag)
    .join("\n")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (paragraphs[0] !== `${name} — Comète Design System`) return undefined;
  return { paragraphs: paragraphs.slice(1), keywords };
}

function storyDescription(name: string): string | undefined {
  const file = join(STORIES, `${STORY_FILE[name] ?? name}.stories.tsx`);
  if (!existsSync(file)) return undefined;
  const m = /description:\s*\{\s*component:\s*("(?:[^"\\]|\\.)*")/.exec(
    readFileSync(file, "utf-8")
  );
  return m?.[1] ? (JSON.parse(m[1]) as string) : undefined;
}

const TYPOGRAPHY = /['—;]/;

describe("descriptions des composants", () => {
  it.each(names.filter((n) => !LEGACY.has(n)))("%s : description conforme à la règle", (name) => {
    const doc = jsdoc(name);
    expect(doc, "JSDoc : « Nom — Comète Design System » puis la description").toBeDefined();
    const [definition = "", orientation = ""] = doc?.paragraphs ?? [];

    expect(definition.startsWith(`${name} `), "§1 commence par le nom, sans article").toBe(true);
    expect(definition.length).toBeLessThanOrEqual(MAX_PARAGRAPH);
    expect(definition, "§1 sans deux-points ni parenthèse").not.toMatch(/[:()]/);
    expect(definition, "apostrophe ’, sans tiret cadratin ni point-virgule").not.toMatch(
      TYPOGRAPHY
    );

    // §2 facultatif : sans voisin, le paragraphe suivant est un détail, pas une orientation.
    const hasOrientation = orientation.startsWith("Pour ");
    if (hasOrientation) {
      expect(orientation.length).toBeLessThanOrEqual(MAX_PARAGRAPH);
      expect(orientation).not.toMatch(TYPOGRAPHY);
      for (const sentence of orientation.split(/(?<=\.)\s+/)) {
        expect(sentence, "« Pour <besoin>, utiliser <Composant>. »").toMatch(
          /^Pour [^.]+, utiliser [^.]+\.$/
        );
        const cited = sentence
          .split(", utiliser ")[1]
          ?.match(/\b[A-Z][a-z]+[A-Z]\w*|\b[A-Z][a-z]+\b/g);
        for (const component of cited ?? []) {
          expect(exported, `${component} est un composant du DS`).toContain(component);
        }
      }
    }

    expect(doc?.keywords?.trim(), "@keywords, recopiés dans Figma").toBeTruthy();
    expect(doc?.keywords).not.toMatch(TYPOGRAPHY);

    const expected = hasOrientation ? `${definition}\n\n${orientation}` : definition;
    expect(storyDescription(name)?.startsWith(expected), "la story commence par §1 puis §2").toBe(
      true
    );
  });

  it.each([...LEGACY].filter((n) => names.includes(n)))(
    "%s : description conforme à la règle du 2026-12-05",
    (name) => {
      const text = jsdoc(name)?.paragraphs[0];
      expect(text, "JSDoc : « Nom — Comète Design System » puis la description").toBeDefined();
      expect(text?.length).toBeLessThanOrEqual(LEGACY_MAX_LENGTH);
      expect(text, "dit quoi prendre à la place").toMatch(/\butiliser\b|\bPas pour\b/);
      expect(text).not.toMatch(TYPOGRAPHY);
      expect(storyDescription(name)?.startsWith(text ?? "\0"), "même texte dans la story").toBe(
        true
      );
    }
  );

  it("should only list legacy components that still exist", () => {
    for (const name of LEGACY) expect(names).toContain(name);
  });
});
