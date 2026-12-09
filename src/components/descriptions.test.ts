/**
 * Garde des descriptions de composants (règle validée par Axel le 2026-12-05).
 *
 * Chaque composant porte, en tête de son JSDoc (après « Nom — Comète Design System »), une
 * description qui dit ce qu'il est, quand l'utiliser et quoi prendre à la place. Le même texte
 * ouvre `parameters.docs.description.component` de sa story et la description du composant
 * `❖` dans Figma (non vérifiable ici).
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Lu depuis la racine du repo (cwd de vitest).
const COMPONENTS = "src/components";
const STORIES = "storybook/stories";
const join = (...parts: string[]): string => parts.join("/");
const MAX_LENGTH = 240;

/** Composants en cours de refonte ailleurs : la liste ne peut que diminuer. */
const PENDING = new Set<string>([]);
/** Story dont le nom diffère du composant. */
const STORY_FILE: Record<string, string> = { Theme: "ThemeOnBlock" };

const names: string[] = readdirSync(COMPONENTS, "utf8")
  .filter((n: string) => !n.startsWith("_") && !n.includes("."))
  .filter((n) => existsSync(join(COMPONENTS, n, `${n}.tsx`)));

/** Premier paragraphe du JSDoc collé à la déclaration exportée du composant. */
function jsdocDescription(name: string): string | undefined {
  const source = readFileSync(join(COMPONENTS, name, `${name}.tsx`), "utf-8");
  const decl = new RegExp(`^export\\s+(?:const|function)\\s+${name}\\b`, "m").exec(source);
  if (!decl) return undefined;
  const doc = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*$/.exec(source.slice(0, decl.index));
  if (!doc?.[1]) return undefined;
  const lines = doc[1].split("\n").map((l) => l.replace(/^\s*\* ?/, ""));
  const paragraphs = lines
    .join("\n")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (paragraphs[0] !== `${name} — Comète Design System`) return undefined;
  return paragraphs[1];
}

function storyDescription(name: string): string | undefined {
  const file = join(STORIES, `${STORY_FILE[name] ?? name}.stories.tsx`);
  if (!existsSync(file)) return undefined;
  const m = /description:\s*\{\s*component:\s*("(?:[^"\\]|\\.)*")/.exec(
    readFileSync(file, "utf-8")
  );
  return m?.[1] ? (JSON.parse(m[1]) as string) : undefined;
}

describe("descriptions des composants", () => {
  it.each(names.filter((n) => !PENDING.has(n)))("%s : description conforme à la règle", (name) => {
    const desc = jsdocDescription(name);
    expect(desc, "JSDoc : « Nom — Comète Design System » puis la description").toBeDefined();
    const text = desc ?? "";
    expect(text.length).toBeLessThanOrEqual(MAX_LENGTH);
    expect(text, "dit quoi prendre à la place").toMatch(/\butiliser\b|\bPas pour\b/);
    expect(text, "apostrophe typographique, sans tiret cadratin ni point-virgule").not.toMatch(
      /['—;]/
    );
    expect(storyDescription(name)?.startsWith(text), "la story commence par le même texte").toBe(
      true
    );
  });

  it("should only list pending components that still exist", () => {
    for (const name of PENDING) expect(names).toContain(name);
  });
});
