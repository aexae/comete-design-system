// DropIndicator — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  DropIndicator,
  type DropIndicatorOrientation,
  type DropIndicatorAppearance,
  type DropIndicatorSide,
} from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { Labeled } from "./_labeled";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/DropIndicator",
  component: DropIndicator,
  tags: ["autodocs"],
  argTypes: {
    orientation: {
      control: "select",
      options: ["horizontal", "vertical"] satisfies DropIndicatorOrientation[],
    },
    appearance: {
      control: "select",
      options: ["round", "angle"] satisfies DropIndicatorAppearance[],
    },
    side: {
      control: "select",
      options: ["start", "end", "both"] satisfies DropIndicatorSide[],
    },
  },
  args: {
    orientation: "horizontal",
    appearance: "round",
    side: "both",
  },
  parameters: {
    docs: {
      description: {
        component:
          "DropIndicator montre où l’élément sera déposé pendant un glisser-déposer. Il n’apparaît que pendant le geste.\n\nPour séparer deux groupes de contenu au repos, utiliser Divider.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Montrer la position d’insertion pendant un glisser-déposer : lignes d’une liste ou d’une Table, colonnes, cartes.",
                "orientation suit le sens de la liste : horizontal entre deux lignes, vertical entre deux colonnes.",
                "appearance angle quand des pastilles gêneraient la lecture, side pour un trait collé à un bord.",
              ]}
              avoid={[
                "Séparer deux groupes de contenu au repos : utiliser Divider.",
                "Signaler un survol ou une sélection : c’est l’état de l’élément, pas un DropIndicator.",
              ]}
              best={[
                "Ne l’afficher que pendant le geste, à l’endroit exact où l’élément sera inséré.",
                "Un seul DropIndicator à la fois, sur toute la largeur (ou hauteur) de la cible.",
              ]}
              accessibility={[
                "Le glisser-déposer a une alternative au clavier, portée par la liste (déplacer vers le haut ou le bas).",
                "Le trait est masqué aux lecteurs d’écran. La liste annonce elle-même le déplacement, comme « Élément déplacé en position 3 ».",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("6290:1351") },
  },
} satisfies Meta<typeof DropIndicator>;

export default meta;
type Story = StoryObj<typeof DropIndicator>;

// -----------------------------------------------------------------------
// Stories

/** Indicateur horizontal avec cercles (par défaut). */
export const Default: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("6284:1095") } },
  render: (args) => (
    <div style={{ width: 120 }}>
      <DropIndicator {...args} />
    </div>
  ),
};

/** Indicateur avec triangles rentrants. */
export const Angle: Story = {
  args: { appearance: "angle" },
  parameters: { design: { type: "figma", url: figmaUrl("23055:924") } },
  render: (args) => (
    <div style={{ width: 120 }}>
      <DropIndicator {...args} />
    </div>
  ),
};

/** Triangle uniquement côté start. */
export const AngleStart: Story = {
  name: "Angle — start only",
  args: { appearance: "angle", side: "start" },
  parameters: { design: { type: "figma", url: figmaUrl("23055:928") } },
  render: (args) => (
    <div style={{ width: 120 }}>
      <DropIndicator {...args} />
    </div>
  ),
};

/** Cercle uniquement côté end. */
export const RoundEnd: Story = {
  name: "Round — end only",
  args: { side: "end" },
  parameters: { design: { type: "figma", url: figmaUrl("23055:921") } },
  render: (args) => (
    <div style={{ width: 120 }}>
      <DropIndicator {...args} />
    </div>
  ),
};

/** Indicateur vertical. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
  parameters: { design: { type: "figma", url: figmaUrl("23055:934") } },
  render: (args) => (
    <div style={{ height: 120 }}>
      <DropIndicator {...args} />
    </div>
  ),
};

/** Vertical avec triangles. */
export const VerticalAngle: Story = {
  name: "Vertical angle",
  args: { orientation: "vertical", appearance: "angle" },
  parameters: { design: { type: "figma", url: figmaUrl("23055:944") } },
  render: (args) => (
    <div style={{ height: 120 }}>
      <DropIndicator {...args} />
    </div>
  ),
};

/** Démo entre deux blocs (contexte drag & drop). */
export const InContainer: Story = {
  name: "In container",
  render: () => (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        width: 300,
        padding: 16,
        border: "1px dashed var(--border-neutral-subtle)",
        borderRadius: 8,
      }}
    >
      <div
        style={{
          height: 48,
          background: "var(--background-neutral-subtlest-default)",
          borderRadius: 4,
        }}
      />
      <DropIndicator />
      <div
        style={{
          height: 48,
          background: "var(--background-neutral-subtlest-default)",
          borderRadius: 4,
        }}
      />
    </div>
  ),
};

/** Toutes les combinaisons. */
export const AllVariants: Story = {
  name: "All variants",
  render: () => {
    const appearances: DropIndicatorAppearance[] = ["round", "angle"];
    const sides: DropIndicatorSide[] = ["both", "start", "end"];
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 24, width: 300 }}>
        {appearances.map((a) =>
          sides.map((s) => (
            <Labeled key={`${a}-${s}`} label={`${a} · ${s}`} align="stretch">
              <DropIndicator appearance={a} side={s} />
            </Labeled>
          ))
        )}
      </div>
    );
  },
};
