// Spinner — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Spinner } from "@aexae/comete-design-system/components";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/Spinner.usage";
import usageSource from "./usage/Spinner.usage.tsx?raw";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { Labeled, LabeledRow } from "./_labeled";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

const SIZES = ["xsmall", "small", "medium", "large", "xlarge"] as const;

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Spinner",
  component: Spinner,
  tags: ["autodocs"],
  argTypes: {
    size: { control: "select", options: [...SIZES, "fill"] },
    appearance: { control: "select", options: ["inherit", "inverted", "comete"] },
    "aria-label": { control: "text" },
    label: { control: "text" },
    decorative: { control: "boolean" },
  },
  args: {
    size: "medium",
    appearance: "inherit",
  },
  parameters: {
    docs: {
      description: {
        component:
          "Indicateur de chargement en forme de comète, pour une attente courte de durée inconnue dans une zone précise : bouton, champ, panneau. Pas pour une durée mesurable (ProgressBar) ni une structure connue (Skeleton).",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <GuidelinesFlat
              doExample={{
                example: <Button isLoading>Enregistrer</Button>,
                caption: "Dans un bouton, le spinner remplace le contenu à la taille de l'icône.",
              }}
              dontExample={{
                example: <Spinner size="xlarge" />,
                caption: "Ne pas bloquer une page entière avec un grand spinner sans contexte.",
              }}
              when={[
                "Attente courte et de durée inconnue (envoi, recherche, chargement d'options).",
                "Chargement d'une zone localisée (bouton, champ, panneau).",
              ]}
              avoid={[
                "Une progression mesurable → ProgressBar.",
                "La structure du contenu à venir est connue → Skeleton.",
              ]}
              best={[
                "Choisir la taille selon le contexte : `small` dans un champ, `medium` dans un panneau, `large` pour une zone.",
                '`appearance="inverted"` sur fond foncé.',
              ]}
              accessibility={[
                "Le spinner est une région `status` annoncée par son texte : `label` visible, sinon `aria-label` en texte masqué (« Chargement » par défaut).",
                "Un texte d'attente visible passe par `label`, jamais par un texte posé à côté, qui serait lu deux fois.",
                "`decorative` le masque quand le parent annonce déjà l'état.",
                "Avec `prefers-reduced-motion`, la rotation ralentit sans s'arrêter.",
              ]}
            />
          }
        />
      ),
    },
    design: {
      type: "figma",
      url: figmaUrl("3499:129936"),
    },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

// -----------------------------------------------------------------------
// Stories

/** Spinner par défaut (medium, couleur héritée). */
export const Default: Story = {};

/** Toutes les tailles. */
export const AllSizes: Story = {
  name: "All sizes",
  render: () => (
    <LabeledRow gap={40} align="center">
      {SIZES.map((size) => (
        <Labeled key={size} label={size}>
          <Spinner size={size} />
        </Labeled>
      ))}
    </LabeledRow>
  ),
};

/** Apparence inverted sur fond foncé. */
export const Inverted: Story = {
  args: { appearance: "inverted" },
  render: (args) => (
    <div
      style={{
        display: "inline-flex",
        padding: 16,
        borderRadius: 8,
        background: "var(--background-neutral-bold-default)",
      }}
    >
      <Spinner {...args} />
    </div>
  ),
};

/** Dégradé jaune du logo Comète, sur fond clair et sur fond foncé. */
export const Comete: Story = {
  args: { appearance: "comete" },
  render: (args) => (
    <LabeledRow gap={24} align="center">
      {(
        [
          ["fond clair", "var(--background-field-default)"],
          ["fond foncé", "var(--background-neutral-bold-default)"],
        ] as const
      ).map(([label, background]) => (
        <Labeled key={label} label={label}>
          <div style={{ display: "inline-flex", padding: 16, borderRadius: 8, background }}>
            <Spinner {...args} size="large" />
          </div>
        </Labeled>
      ))}
    </LabeledRow>
  ),
};

/** Couleur héritée du texte parent. */
export const InheritColor: Story = {
  render: () => (
    <span style={{ color: "var(--text-critical-bold-default)", display: "inline-flex" }}>
      <Spinner size="small" />
    </span>
  ),
};

/** Dans un Button : taille d'icône de chaque densité (16 / 24 / 32). */
export const InButton: Story = {
  render: () => (
    <LabeledRow gap={24} align="center">
      {(["compact", "default", "touch"] as const).map((density) => (
        <Labeled key={density} label={density}>
          <Button isLoading density={density} appearance="contained" color="comete">
            Enregistrer
          </Button>
        </Labeled>
      ))}
    </LabeledRow>
  ),
};

/** Avec un texte visible : `label` l'affiche dans la région `status`, lu une seule fois. */
export const WithLabel: Story = {
  name: "With label",
  args: { size: "small", label: "Synchronisation des pointages…" },
};
