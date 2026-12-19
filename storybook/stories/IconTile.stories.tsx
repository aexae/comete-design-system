import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconTile, Stack, Cluster, Text } from "@aexae/comete-design-system/components";
import type {
  IconTileAppearance,
  IconTileSize,
  IconTileShape,
} from "@aexae/comete-design-system/components";
import type { IconName } from "@aexae/comete-icons";
import { iconRegistry } from "@aexae/comete-icons";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { Labeled, Legend } from "./_labeled";
import { expect } from "storybook/test";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Constants

const ICON_OPTIONS = Object.keys(iconRegistry) as IconName[];

const APPEARANCES: IconTileAppearance[] = [
  "neutral",
  "comete",
  "brand",
  "information",
  "success",
  "warning",
  "critical",
  "accentPurple",
  "accentTeal",
  "accentTurquoise",
  "accentMagenta",
  "accentBlueGrey",
];

const SIZES: IconTileSize[] = ["xsmall", "small", "medium", "large"];

const SHAPES: IconTileShape[] = ["square", "circle"];

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/IconTile",
  component: IconTile,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "IconTile représente une catégorie ou une fonctionnalité par une icône sur une tuile colorée.\n\nPour une icône dans un texte ou un bouton, utiliser Icon. Pour une personne, utiliser Avatar.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              compare={{
                intro:
                  "IconTile donne de la présence à un sujet, Icon accompagne un texte ou une action.",
                components: ["IconTile", "Icon"],
                rows: [
                  { label: "Rôle", cells: ["Repérer une catégorie", "Illustrer un texte"] },
                  { label: "Aspect", cells: ["Icône sur une tuile colorée", "Icône seule"] },
                  { label: "Exemple", cells: ["En-tête de carte Congés", "Bouton Ajouter"] },
                ],
              }}
              when={[
                "Repérer une catégorie ou une fonctionnalité : en-tête de carte, ligne de liste, pastille d’action.",
                "Tailles : `xsmall` (24 px) en liste dense, `small` (32 px, défaut) en liste ou menu, `medium` (40 px) en pastille d’action ou carte, `large` (48 px) en en-tête mis en avant.",
              ]}
              avoid={[
                "Une icône dans un texte ou un bouton → Icon.",
                "Représenter une personne → Avatar.",
                "Signaler un statut → Tag.",
              ]}
              best={[
                "Une couleur par catégorie, la même partout : la couleur devient un repère.",
                "Accent pour une catégorie, statut pour un état : le vert reste au succès, le rouge au critique.",
                "Même forme et même taille dans une liste.",
                "Icône seule, sans texte dans la tuile.",
              ]}
              accessibility={[
                "Décorative par défaut, masquée aux lecteurs d’écran : le libellé voisin porte le sens.",
                "`label` quand la tuile porte seule le sens.",
                "Icône à 3:1 au moins sur sa tuile, dans les deux thèmes.",
                "IconTile n’est pas cliquable : l’action va au conteneur.",
              ]}
            />
          }
        />
      ),
    },
    design: { type: "figma", url: figmaUrl("19178:1004") },
    layout: "centered",
  },
  argTypes: {
    icon: {
      control: "select",
      options: ICON_OPTIONS,
    },
    appearance: {
      control: "select",
      options: APPEARANCES,
    },
    size: {
      control: "select",
      options: SIZES,
    },
    shape: {
      control: "select",
      options: SHAPES,
    },
    label: { control: "text" },
  },
  args: {
    icon: "CalendarMonth",
    appearance: "neutral",
    size: "small",
    shape: "square",
  },
} satisfies Meta<typeof IconTile>;

export default meta;
type Story = StoryObj<typeof meta>;

// -----------------------------------------------------------------------
// Stories

/** Playground avec tous les contrôles. */
export const Default: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("19178:722") } },
};

/** Toutes les apparences côte à côte. */
export const Appearances: Story = {
  render: () => (
    <Cluster gap="150" align="center">
      {APPEARANCES.map((appearance) => (
        <Labeled key={appearance} label={appearance}>
          <IconTile icon="CalendarMonth" appearance={appearance} />
        </Labeled>
      ))}
    </Cluster>
  ),
};

/** Toutes les tailles côte à côte. */
export const Sizes: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("19178:806") } },
  render: () => (
    <Cluster gap="150" align="end">
      {SIZES.map((size) => (
        <Labeled key={size} label={size}>
          <IconTile icon="CalendarMonth" appearance="information" size={size} />
        </Labeled>
      ))}
    </Cluster>
  ),
};

/** Forme carrée (défaut) vs cercle. */
export const Shapes: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("19178:725") } },
  render: () => (
    <Cluster gap="200" align="center">
      {SHAPES.map((shape) => (
        <Labeled key={shape} label={shape}>
          <IconTile icon="Person" appearance="brand" shape={shape} />
        </Labeled>
      ))}
    </Cluster>
  ),
};

/** Grille complète : toutes les apparences × toutes les tailles. */
export const AllCombinations: Story = {
  render: () => (
    <Stack gap="200">
      {APPEARANCES.map((appearance) => (
        <Cluster key={appearance} gap="150" align="end">
          <Legend style={{ width: "var(--size1600)" }}>{appearance}</Legend>
          {SIZES.map((size) => (
            <Labeled key={size} label={size}>
              <IconTile icon="CalendarMonth" appearance={appearance} size={size} />
            </Labeled>
          ))}
        </Cluster>
      ))}
    </Stack>
  ),
};

/** Exemples d'utilisation typiques (KPIs, catégories). */
export const UseCases: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("19177:13329") } },
  render: () => (
    <Cluster gap="200" align="center">
      <Stack gap="075" align="center">
        <IconTile icon="Group" appearance="brand" />
        <Text size="xsmall" as="span" color="subtlest">
          Utilisateurs
        </Text>
      </Stack>
      <Stack gap="075" align="center">
        <IconTile icon="CalendarMonth" appearance="success" />
        <Text size="xsmall" as="span" color="subtlest">
          Planning
        </Text>
      </Stack>
      <Stack gap="075" align="center">
        <IconTile icon="Warning" appearance="warning" shape="circle" />
        <Text size="xsmall" as="span" color="subtlest">
          Alertes
        </Text>
      </Stack>
      <Stack gap="075" align="center">
        <IconTile icon="LocationOn" appearance="critical" shape="circle" />
        <Text size="xsmall" as="span" color="subtlest">
          Sites
        </Text>
      </Stack>
      <Stack gap="075" align="center">
        <IconTile icon="Schedule" appearance="information" />
        <Text size="xsmall" as="span" color="subtlest">
          Horaires
        </Text>
      </Stack>
    </Cluster>
  ),
};

// -----------------------------------------------------------------------
// Play functions — vérifications

/** Vérifie la taille de l’icône (16, 20, 24, 28 px) et sa couleur de tuile. Jouée par Vitest seulement. */
export const SizesTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => (
    <Cluster gap="150" align="end">
      {SIZES.map((size) => (
        <IconTile key={size} icon="CalendarMonth" appearance="warning" size={size} />
      ))}
    </Cluster>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const svgs = [...canvasElement.querySelectorAll("svg")];
    const sizes = svgs.map((svg) => Math.round(svg.getBoundingClientRect().width));
    const tiles = svgs.map((svg) =>
      Math.round((svg.closest("span[class*='iconTile']") as Element).getBoundingClientRect().width)
    );
    await expect(tiles).toEqual([24, 32, 40, 48]);
    await expect(sizes).toEqual([16, 20, 24, 28]);
    const probe = document.createElement("span");
    probe.style.color = "var(--icon-warning)";
    canvasElement.appendChild(probe);
    await expect(getComputedStyle(svgs[0]).color).toBe(getComputedStyle(probe).color);
    probe.remove();
  },
};
