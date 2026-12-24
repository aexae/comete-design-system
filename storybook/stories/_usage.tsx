// Onglet « Utilisation » de DocsTabsPage : l'import puis des exemples d'usage, chacun avec son
// rendu et son code.
//
// Les exemples vivent dans `stories/usage/<Nom>.usage.tsx`, un vrai fichier TypeScript : il est
// compilé, lu par ESLint et rendu ici, donc un exemple qui ne suit plus l'API casse la CI au lieu de
// mentir. La page en affiche le texte brut (import `?raw`) :
//
// - le bloc d'import en tête du fichier devient la section « Import » ;
// - chaque `export function` précédée d'un JSDoc devient un exemple. La première ligne du JSDoc est
//   le titre, la suite la description. Le code affiché est la fonction, sans `export`.
import type { ComponentType, ReactElement, ReactNode } from "react";
import { Source } from "@storybook/addon-docs/blocks";
import { SectionHeading } from "./_guidelines";

interface ParsedExample {
  name: string;
  title: string;
  description: string;
  code: string;
}

const EXAMPLE_RE = /\/\*\*([\s\S]*?)\*\/\s*export function (\w+)/g;

/** Découpe le texte d'un fichier d'usage en bloc d'import et en exemples. */
export function parseUsageSource(source: string): { imports: string; examples: ParsedExample[] } {
  const matches = [...source.matchAll(EXAMPLE_RE)];
  const firstIndex = matches[0]?.index ?? source.length;
  const imports = source
    .slice(0, firstIndex)
    .split("\n")
    .filter((line) => !line.startsWith("//"))
    .join("\n")
    .trim();
  const examples = matches.map((match, i) => {
    const [whole, doc = "", name = ""] = match;
    const start = (match.index ?? 0) + whole.indexOf("export function");
    const end = matches[i + 1]?.index ?? source.length;
    const lines = doc
      .split("\n")
      .map((line) => line.replace(/^\s*\*\s?/, "").trim())
      .filter(Boolean);
    return {
      name,
      title: lines[0] ?? name,
      description: lines.slice(1).join(" "),
      code: source
        .slice(start, end)
        .replace(/^export /, "")
        .trim(),
    };
  });
  return { imports, examples };
}

const panelStyle = {
  maxWidth: 960,
  paddingTop: "var(--space400)",
  display: "flex",
  flexDirection: "column",
  gap: "var(--space500)",
} as const;

const textStyle = {
  margin: "var(--space100) 0 var(--space150)",
  fontFamily: "var(--font-family-primary)",
  fontSize: "var(--font-size-ui-xs)",
  lineHeight: "var(--line-height-ui-s)",
  color: "var(--text-neutral-subtle-default)",
} as const;

const previewStyle = {
  marginTop: "var(--space150)",
  padding: "var(--space300)",
  border: "var(--border-width-default) solid var(--border-neutral-subtlest)",
  borderRadius: "var(--radius100)",
  background: "var(--surface-default)",
} as const;

/** Rend les segments entre accents graves en `<code>`. */
function withInlineCode(text: string): ReactNode[] {
  return text
    .split(/`([^`]+)`/)
    .map((part, i) => (i % 2 === 1 ? <code key={i}>{part}</code> : part));
}

export interface UsageExamplesProps {
  /** Texte brut du fichier d'usage (`import source from "./usage/Nom.usage.tsx?raw"`). */
  source: string;
  /** Module du même fichier (`import * as examples from "./usage/Nom.usage"`). */
  examples: Record<string, unknown>;
}

/** Contenu de l'onglet « Utilisation » : import, puis rendu et code de chaque exemple. */
export function UsageExamples({ source, examples }: UsageExamplesProps): ReactElement {
  const parsed = parseUsageSource(source);
  return (
    <div style={panelStyle}>
      <section>
        <SectionHeading dot="var(--text-comete-primary-bold-default)">Import</SectionHeading>
        <Source code={parsed.imports} language="tsx" dark />
      </section>
      {parsed.examples.map((example) => {
        const Example = examples[example.name] as ComponentType | undefined;
        return (
          <section key={example.name}>
            <SectionHeading dot="var(--text-comete-primary-bold-default)">
              {example.title}
            </SectionHeading>
            {example.description ? (
              <p style={textStyle}>{withInlineCode(example.description)}</p>
            ) : null}
            {Example ? (
              // REASON: sb-unstyled retire les styles de la page de doc (marges des <p>, tailles
              // de police), pour que l'aperçu rende comme dans une application.
              <div className="sb-unstyled" style={previewStyle}>
                <Example />
              </div>
            ) : null}
            <Source code={example.code} language="tsx" dark />
          </section>
        );
      })}
    </div>
  );
}
