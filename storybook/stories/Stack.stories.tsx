// Stack — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stack, Card } from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { withBlockPadding } from "./_stage";

// -----------------------------------------------------------------------
// Meta

const meta = {
  decorators: [withBlockPadding],
  title: "Layout/Stack",
  component: Stack,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Empile des éléments dans une seule direction avec un espacement régulier : contenu d’une carte, champs d’un formulaire, sections. Pas pour des éléments qui passent à la ligne (Cluster) ni une grille (Grid).",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Empiler des éléments dans une seule direction (colonne ou ligne) avec un espacement régulier (gap).",
                "Structurer un contenu vertical simple (formulaire, sections d'une carte).",
                "Structurer les contenus de Card, les groupes de champs dans un formulaire, les sections de page.",
              ]}
              avoid={[
                "Un enroulement multi-lignes d'éléments de tailles variées → Cluster.",
                "Une grille en 2 dimensions (colonnes + lignes) → Grid.",
              ]}
              best={[
                "Choisir direction + gap parmi l'échelle de tokens ; aligner via align/justify plutôt qu'avec des marges.",
                "Composer les Stack pour les hiérarchies (Stack de Stacks) au lieu d'espacements ad hoc.",
                "Utiliser un `gap` issu des tokens d'espacement (`space100`, `space200`…) pour la cohérence.",
              ]}
              accessibility={[
                "Layout sans sémantique : l'ordre visuel doit suivre l'ordre du DOM.",
                "Ne pas véhiculer de sens par le seul espacement.",
              ]}
            />
          }
        />
      ),
    },
    layout: "fullscreen",
  },
  argTypes: {
    direction: {
      control: "inline-radio",
      options: ["column", "row"],
    },
    gap: {
      control: "select",
      options: ["0", "050", "100", "150", "200", "300", "400", "600", "800"],
    },
    align: {
      control: "select",
      options: ["start", "center", "end", "stretch", "baseline"],
    },
    justify: {
      control: "select",
      options: ["start", "center", "end", "between", "around", "evenly"],
    },
    wrap: { control: "boolean" },
  },
  args: {
    direction: "column",
    gap: "200",
    align: "stretch",
    justify: "start",
    wrap: false,
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof Stack>;

// -----------------------------------------------------------------------
// Helpers

function Item({ children }: { children: React.ReactNode }) {
  return <Card appearance="subtle">{children}</Card>;
}

// -----------------------------------------------------------------------
// Stories

/** Empilement vertical par défaut. */
export const Default: Story = {
  render: (args) => (
    <Stack {...args}>
      <Item>Item 1</Item>
      <Item>Item 2</Item>
      <Item>Item 3</Item>
    </Stack>
  ),
};

/** Ligne horizontale avec alignement center et justification between. */
export const Horizontal: Story = {
  args: {
    direction: "row",
    gap: "100",
    align: "center",
    justify: "between",
  },
  render: (args) => (
    <Stack {...args}>
      <Item>Gauche</Item>
      <Item>Centre</Item>
      <Item>Droite</Item>
    </Stack>
  ),
};

/** Empilement vertical avec gap large entre blocs. */
export const LargeGap: Story = {
  name: "Large gap",
  args: { direction: "column", gap: "600" },
  render: (args) => (
    <Stack {...args}>
      <Item>Section A</Item>
      <Item>Section B</Item>
      <Item>Section C</Item>
    </Stack>
  ),
};

/** Ligne horizontale avec wrap activé — utile quand les enfants dépassent. */
export const HorizontalWrap: Story = {
  name: "Horizontal with wrap",
  args: { direction: "row", gap: "100", wrap: true },
  render: (args) => (
    <Stack {...args}>
      {Array.from({ length: 12 }, (_, i) => (
        <Item key={i}>Item {i + 1}</Item>
      ))}
    </Stack>
  ),
};

/** Stacks imbriqués : row dans column pour construire un header de page. */
export const Nested: Story = {
  name: "Nested (page header)",
  render: () => (
    <Stack gap="300">
      <Stack direction="row" align="center" justify="between">
        <Item>Page title</Item>
        <Stack direction="row" gap="100">
          <Item>Action 1</Item>
          <Item>Action 2</Item>
        </Stack>
      </Stack>
      <Stack direction="row" gap="100">
        <Item>Search</Item>
        <Item>Filter</Item>
      </Stack>
    </Stack>
  ),
};
