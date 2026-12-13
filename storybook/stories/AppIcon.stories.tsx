// AppIcon — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppIcon, type AppIconEntity } from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { Labeled, LabeledRow } from "./_labeled";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

const ENTITIES = [
  "comete-software",
  "ontime",
  "link",
  "bi",
  "mce",
  "academie",
  "orca",
] satisfies AppIconEntity[];

const meta = {
  title: "Components/AppIcon",
  component: AppIcon,
  tags: ["autodocs"],
  argTypes: {
    entity: { control: "select", options: ENTITIES },
    size: { control: { type: "range", min: 16, max: 128, step: 8 } },
  },
  args: { entity: "comete-software", size: 64 },
  parameters: {
    docs: {
      description: {
        component:
          "AppIcon représente un logiciel Comète par son pictogramme sur une tuile carrée, pour un lanceur, un store ou un en-tête.\n\nPour un onglet ou un favicon, utiliser Logo en format icon.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Représenter un logiciel dans un lanceur d'applications, une liste de produits ou un store.",
                "Identifier le logiciel dans un en-tête quand la place manque pour le logo complet.",
              ]}
              avoid={[
                "Un onglet de navigateur ou un favicon, où la tuile se perd : Logo, format icon.",
                "L'identité de l'entreprise : Logo, entity comete-company.",
                "Un événement : EventLogo.",
              ]}
              best={[
                "Garder la tuile carrée et le pictogramme à ses proportions, sans recolorer.",
                "Aligner plusieurs AppIcon à la même taille.",
              ]}
              accessibility={[
                "Passer aria-label avec le nom du logiciel quand l'icône est seule.",
                "Laisser l'icône décorative (sans aria-label) quand le nom est écrit à côté.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("19216:1330") },
  },
} satisfies Meta<typeof AppIcon>;

export default meta;
type Story = StoryObj<typeof AppIcon>;

/** Icône d'application du logiciel Comète, 64 px. */
export const Default: Story = {};

/** Tous les logiciels. */
export const AllEntities: Story = {
  name: "All entities",
  render: (args) => (
    <LabeledRow>
      {ENTITIES.map((entity) => (
        <Labeled key={entity} label={entity}>
          <AppIcon entity={entity} size={args.size} />
        </Labeled>
      ))}
    </LabeledRow>
  ),
};

/** Tailles courantes. */
export const Sizes: Story = {
  render: (args) => (
    <LabeledRow>
      {[24, 32, 40, 64, 96].map((size) => (
        <Labeled key={size} label={`${size} px`}>
          <AppIcon entity={args.entity} size={size} />
        </Labeled>
      ))}
    </LabeledRow>
  ),
};
