// Divider — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Divider } from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Divider",
  component: Divider,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Divider sépare deux groupes de contenu par un trait horizontal ou vertical.\n\nPour encadrer un bloc, utiliser Card. Pour espacer des éléments sans trait, utiliser Stack.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "`subtle` (par défaut) entre les éléments d’une liste, d’un menu, d’un panneau.",
                "`bold` entre deux grandes sections d’une page.",
                "`horizontal` entre des blocs empilés, `vertical` entre des éléments d’une même ligne, comme une barre d’outils.",
              ]}
              avoid={[
                "Encadrer un bloc → Card.",
                "Espacer des éléments sans trait → Stack ou Cluster, avec leur `gap`.",
                "Structurer une page en parties → Heading.",
              ]}
              best={[
                "Préférer l’espacement quand il suffit : trop de traits alourdissent l’interface.",
                "Orienter le trait comme le contenu voisin.",
                "Ne pas empiler deux Divider : pour plus d’espace, augmenter le `gap` du conteneur.",
              ]}
              accessibility={[
                'Le Divider porte role="separator" : les lecteurs d’écran l’annoncent comme un séparateur.',
                "`aria-orientation` suit la prop `orientation`, posé tout seul pour un Divider vertical.",
                "Il ne remplace pas les titres : la structure d’une page passe par Heading.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("442:3941") },
  },
  argTypes: {
    orientation: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
      description: "Orientation du trait.",
      table: { defaultValue: { summary: "horizontal" } },
    },
    appearance: {
      control: "inline-radio",
      options: ["subtle", "bold"],
      description: "`subtle` entre éléments d’un même groupe, `bold` entre grandes sections.",
      table: { defaultValue: { summary: "subtle" } },
    },
    className: { control: "text" },
  },
  args: {
    orientation: "horizontal",
    appearance: "subtle",
  },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof Divider>;

// -----------------------------------------------------------------------
// Stories

/** Séparateur horizontal (par défaut). */
export const Horizontal: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("102:2324") } },
  render: (args) => (
    <div style={{ inlineSize: "240px" }}>
      <Divider {...args} />
    </div>
  ),
};

/** Séparateur vertical, placé dans un conteneur flex ou grid qui lui donne sa hauteur. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
  parameters: { design: { type: "figma", url: figmaUrl("197:962") } },
  render: (args) => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        blockSize: "60px",
      }}
    >
      <Divider {...args} />
    </div>
  ),
};

/** Apparence bold, pour une séparation plus marquée. */
export const Bold: Story = {
  args: { appearance: "bold" },
  parameters: { design: { type: "figma", url: figmaUrl("22859:809") } },
  render: (args) => (
    <div style={{ inlineSize: "240px" }}>
      <Divider {...args} />
    </div>
  ),
};

/** Exemple : séparation entre deux blocs de contenu. */
export const BetweenContent: Story = {
  name: "Between content",
  render: () => (
    <div
      style={{
        inlineSize: "240px",
        fontFamily: "var(--font-family-primary)",
        fontSize: "var(--font-size-ui-s)",
        color: "var(--text-neutral-boldest-default)",
      }}
    >
      <p style={{ margin: 0 }}>Première section</p>
      <Divider />
      <p style={{ margin: 0 }}>Seconde section</p>
    </div>
  ),
};

/** Exemple : séparation entre deux éléments alignés horizontalement. */
export const BetweenInline: Story = {
  name: "Between inline items",
  render: () => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        blockSize: "24px",
        fontFamily: "var(--font-family-primary)",
        fontSize: "var(--font-size-ui-s)",
        color: "var(--text-neutral-boldest-default)",
      }}
    >
      <span>Élément A</span>
      <Divider orientation="vertical" />
      <span>Élément B</span>
      <Divider orientation="vertical" />
      <span>Élément C</span>
    </div>
  ),
};
