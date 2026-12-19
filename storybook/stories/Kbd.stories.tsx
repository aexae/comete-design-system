// Kbd — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Kbd, Text } from "@aexae/comete-design-system/components";
import { expect } from "storybook/test";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/Kbd.usage";
import usageSource from "./usage/Kbd.usage.tsx?raw";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Kbd",
  component: Kbd,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Kbd affiche une touche ou un raccourci clavier dans une phrase, comme Ctrl + S.\n\nPour une valeur ou un identifiant, utiliser Code.",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <GuidelinesFlat
              compare={{
                intro: "Kbd montre une touche à presser, Code une valeur à lire ou à saisir.",
                components: ["Kbd", "Code"],
                rows: [
                  { label: "Rôle", cells: ["Touche à presser", "Valeur ou identifiant"] },
                  { label: "Aspect", cells: ["Touche en relief", "Fond plein, sans contour"] },
                  { label: "Exemple", cells: ["Ctrl + S", "Jours de congé payés"] },
                ],
              }}
              doExample={{
                example: (
                  <Text size="medium">
                    Appuyez sur <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd> pour enregistrer.
                  </Text>
                ),
                caption: "Une touche par Kbd, le + en texte entre deux touches.",
              }}
              dontExample={{
                example: (
                  <Text size="medium">
                    Appuyez sur <Kbd>Ctrl + S</Kbd> pour enregistrer.
                  </Text>
                ),
                caption: "Ne pas réunir tout le raccourci dans une seule touche.",
              }}
              when={[
                "Indiquer une touche ou un raccourci clavier dans un texte d’aide, une infobulle ou un menu.",
              ]}
              avoid={[
                "Une valeur ou un identifiant → Code.",
                "Déclencher l’action → Button.",
                "Lister tous les raccourcis → Table.",
              ]}
              best={[
                "Une touche par Kbd, le + en texte entre deux touches.",
                "Le nom inscrit sur le clavier de l’utilisateur : Ctrl sous Windows, ⌘ sur Mac.",
                "Le raccourci en complément, jamais seul : l’action reste possible à la souris et au toucher.",
                "Noms français, comme sur les claviers français : Maj, Échap, Entrée, Suppr.",
                "Taille un cran sous le texte voisin : `s` dans un texte de 12 px, `m` dans 14 px, `l` dans 16 px.",
              ]}
              accessibility={[
                "Kbd est un élément `kbd`, lu comme le texte de la phrase.",
                "Symbole seul : écrire le nom de la touche, ou ajouter un `aria-label` à ⌘ ou ⇧.",
                "Texte à 4,5:1 au moins dans les deux thèmes.",
                "Kbd n’est pas cliquable.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("22859:692") },
  },
  argTypes: {
    children: { control: "text" },
    size: { control: "inline-radio", options: ["s", "m", "l"] },
    className: { control: "text" },
  },
  args: {
    children: "Ctrl",
    size: "m",
  },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof Kbd>;

// -----------------------------------------------------------------------
// Stories

/** Une touche seule. */
export const Default: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("22859:686") } },
};

/** Raccourcis dans une phrase : une touche par Kbd, le + en texte. */
export const InlineWithText: Story = {
  name: "Inline with text",
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space100)" }}>
      <Text size="medium">
        Appuyez sur <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd> pour enregistrer.
      </Text>
      <Text size="medium">
        <Kbd>Échap</Kbd> pour fermer la fenêtre.
      </Text>
      <Text size="medium">
        <Kbd>Maj</Kbd> + <Kbd>Tab</Kbd> pour revenir au champ précédent.
      </Text>
    </div>
  ),
};

/** Taille un cran sous le texte voisin : s dans 12 px, m dans 14 px, l dans 16 px. */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space150)" }}>
      <Text size="small">
        Texte small avec <Kbd size="s">Ctrl</Kbd> + <Kbd size="s">S</Kbd>
      </Text>
      <Text size="medium">
        Texte medium avec <Kbd size="m">Ctrl</Kbd> + <Kbd size="m">S</Kbd>
      </Text>
      <Text size="large">
        Texte large avec <Kbd size="l">Ctrl</Kbd> + <Kbd size="l">S</Kbd>
      </Text>
    </div>
  ),
};

/** Symbole seul : un nom accessible dit la touche. */
export const SymbolOnly: Story = {
  name: "Symbol only",
  args: { children: "⌘", "aria-label": "Commande" },
};

// -----------------------------------------------------------------------
// Play functions — vérifications

/** Vérifie l’élément rendu et le relief du bas. Jouée par Vitest seulement. */
export const RenderTest: Story = {
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const kbd = canvasElement.querySelector("kbd");
    await expect(kbd).not.toBeNull();
    const cs = getComputedStyle(kbd as Element);
    await expect(parseFloat(cs.borderBottomWidth)).toBeGreaterThan(parseFloat(cs.borderTopWidth));
  },
};
