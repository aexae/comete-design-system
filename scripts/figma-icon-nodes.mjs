/**
 * figma-icon-nodes — relève le nœud Figma de chaque icône du fichier « Comète icons ».
 *
 * L'Icon Explorer (storybook/stories/Icon.stories.tsx) s'en sert pour ouvrir l'icône
 * sélectionnée dans Figma. Le fichier produit, `storybook/stories/_iconFigmaNodes.ts`,
 * est versionné : la relance n'est utile qu'après l'ajout ou le déplacement d'icônes
 * dans Figma. Une icône absente de la table ouvre la page des icônes.
 *
 * Même périmètre que la synchro de comete-icons : les COMPONENT_SET `Icon/<Nom>` du
 * cadre 1:965, en ignorant les calques masqués (icône masquée = non validée).
 *
 * Usage : FIGMA_TOKEN=… pnpm figma:icon-nodes (ou FIGMA_TOKEN dans `.env`).
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE_KEY = "3rYV3P1VzRh0q22HNhgCZv";
const FRAME_NODE_ID = "1:965";
const OUTPUT = join(ROOT, "storybook/stories/_iconFigmaNodes.ts");

function readToken() {
  if (process.env.FIGMA_TOKEN) return process.env.FIGMA_TOKEN;
  const envPath = join(ROOT, ".env");
  if (!existsSync(envPath)) return undefined;
  const line = readFileSync(envPath, "utf8")
    .split("\n")
    .find((l) => l.startsWith("FIGMA_TOKEN="));
  return line?.slice("FIGMA_TOKEN=".length).trim() || undefined;
}

const token = readToken();
if (!token) {
  console.error("FIGMA_TOKEN manquant (variable d'environnement ou .env).");
  process.exit(1);
}

const url = `https://api.figma.com/v1/files/${FILE_KEY}/nodes?ids=${FRAME_NODE_ID}`;
const response = await fetch(url, { headers: { "X-Figma-Token": token } });
if (!response.ok) {
  console.error(`Figma a répondu ${response.status} ${response.statusText}.`);
  process.exit(1);
}
const data = await response.json();
const frame = data.nodes?.[FRAME_NODE_ID]?.document;
if (!frame) {
  console.error(`Cadre ${FRAME_NODE_ID} introuvable dans le fichier ${FILE_KEY}.`);
  process.exit(1);
}

/** @type {Map<string, string>} */
const nodes = new Map();
/** @param {{ name: string, id: string, type: string, visible?: boolean, children?: unknown[] }} node */
function walk(node) {
  if (node.visible === false) return;
  if (
    node.name.startsWith("Icon/") &&
    (node.type === "COMPONENT_SET" || node.type === "COMPONENT")
  ) {
    const name = node.name.slice("Icon/".length);
    if (!nodes.has(name)) nodes.set(name, node.id);
    return;
  }
  for (const child of node.children ?? []) walk(child);
}
walk(frame);

const entries = [...nodes.entries()].sort(([a], [b]) => a.localeCompare(b, "en"));
const body = entries.map(([name, id]) => `  ${name}: "${id}",`).join("\n");
writeFileSync(
  OUTPUT,
  `/* Généré par scripts/figma-icon-nodes.mjs (pnpm figma:icon-nodes), ne pas modifier à la main. */

/** Fichier Figma « Comète icons ». */
export const ICON_FIGMA_FILE = "https://www.figma.com/design/${FILE_KEY}/Com%C3%A8te-icons";

/** Nœud Figma (COMPONENT_SET \`Icon/<Nom>\`) de chaque icône, par nom d'icône. */
export const ICON_FIGMA_NODES: Readonly<Record<string, string>> = {
${body}
};
`
);
// REASON: le fichier est versionné et vérifié par `pnpm format:check` en CI.
execFileSync(join(ROOT, "node_modules/.bin/prettier"), ["--write", OUTPUT], { stdio: "ignore" });
console.log(`${entries.length} icônes écrites dans ${OUTPUT}.`);
