// Badge — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { BadgeAppearance, BadgeImportance } from "@aexae/comete-design-system/components";
import { Badge } from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/Badge.usage";
import usageSource from "./usage/Badge.usage.tsx?raw";
import { GuidelinesFlat } from "./_guidelines";
import { Labeled, LabeledRow, Legend } from "./_labeled";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Badge",
  component: Badge,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Petit indicateur greffé sur un élément : compteur, statut ou pastille de présence. Pour signaler des notifications ou un nombre d’éléments. Pas pour étiqueter un contenu : utiliser Tag.",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <GuidelinesFlat
              doExample={{
                example: <Badge label="3" appearance="critical" />,
                caption: "Compteur court greffé sur un élément.",
              }}
              dontExample={{
                example: <Badge label="Nouveau" appearance="information" />,
                caption: "Ne pas utiliser un Badge comme étiquette de texte.",
              }}
              when={[
                "Signaler un compteur ou un statut ponctuel greffé sur un élément (notifications, nombre d'items).",
                '`importance="low"` (pastille) pour signaler une simple présence, sans chiffre.',
              ]}
              avoid={[
                "Étiqueter/catégoriser un contenu → Tag.",
                "Un message informatif → SectionMessage/Banner.",
                "Un nombre > 99 → tronquer et afficher « 99+ ».",
              ]}
              best={[
                "Placer en overlay sur l'icône/avatar concerné ; couleur sémantique (`critical` pour une alerte).",
                "Contenu très court ; `importance` `high`/`medium`/`low` selon la saillance voulue.",
              ]}
              accessibility={[
                "Donner le contexte du nombre aux lecteurs d'écran via un `aria-label` sur l'élément porteur (ex. « 3 notifications non lues »).",
                '`importance="low"` (pastille sans chiffre) exige un libellé accessible sur l\'élément parent.',
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("341-2448") },
  },
  argTypes: {
    appearance: {
      control: "select",
      options: [
        "neutral",
        "information",
        "information-inverted",
        "critical",
        "success",
        "warning",
        "accentPurple",
        "accentTeal",
        "accentTurquoise",
        "accentMagenta",
        "accentBlueGrey",
      ] satisfies BadgeAppearance[],
    },
    importance: {
      control: "select",
      options: ["high", "medium", "low"] satisfies BadgeImportance[],
    },
    label: { control: "text" },
    cutoutBorder: { control: "boolean" },
    isDisabled: { control: "boolean" },
  },
  args: {
    appearance: "neutral",
    importance: "high",
    label: "Badge",
    cutoutBorder: false,
    isDisabled: false,
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof Badge>;

// -----------------------------------------------------------------------
// Stories

export const Default: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("582-27488") } },
};

export const LowImportance: Story = {
  name: "Low importance (dot)",
  parameters: {
    design: { type: "figma", url: figmaUrl("2952-14713") },
    docs: {
      source: {
        code: `<Badge appearance="neutral" importance="low" />
<Badge appearance="information" importance="low" />
<Badge appearance="critical" importance="low" />
<Badge appearance="success" importance="low" />
<Badge appearance="warning" importance="low" />
<Badge appearance="accentPurple" importance="low" />`,
      },
    },
  },
  render: () => (
    <LabeledRow gap={16}>
      {(
        [
          "neutral",
          "information",
          "critical",
          "success",
          "warning",
          "accentPurple",
          "accentTeal",
          "accentTurquoise",
          "accentMagenta",
          "accentBlueGrey",
        ] as BadgeAppearance[]
      ).map((appearance) => (
        <Labeled key={appearance} label={appearance}>
          <Badge appearance={appearance} importance="low" />
        </Labeled>
      ))}
    </LabeledRow>
  ),
};

export const MediumImportance: Story = {
  name: "Medium importance",
  parameters: { design: { type: "figma", url: figmaUrl("2951-14451") } },
  args: { importance: "medium", label: "24" },
};

export const HighImportance: Story = {
  name: "High importance",
  parameters: { design: { type: "figma", url: figmaUrl("582-27488") } },
  args: { importance: "high", label: "24" },
};

export const WithCutoutBorder: Story = {
  name: "Cutout border",
  parameters: {
    design: { type: "figma", url: figmaUrl("2953-6891") },
    docs: {
      source: {
        code: `// Le cutoutBorder ajoute un anneau de la couleur de la surface autour du badge,
// utile quand le badge chevauche un avatar ou une icône. Sur une autre surface,
// le conteneur redéfinit --badge-cutout-color-surface.
<Badge appearance="critical" importance="high" label="99" cutoutBorder />`,
      },
    },
  },
  render: () => (
    <LabeledRow gap={20}>
      {(
        [
          "neutral",
          "information",
          "critical",
          "success",
          "warning",
          "accentPurple",
          "accentTeal",
          "accentTurquoise",
          "accentMagenta",
          "accentBlueGrey",
        ] as BadgeAppearance[]
      ).map((appearance) => (
        <Labeled key={appearance} label={appearance}>
          {/* Tuile sombre de démonstration : l'anneau (couleur de la surface) se voit autour du badge. */}
          <div
            style={{
              display: "flex",
              padding: 24,
              background: "var(--background-neutral-bold-default)",
              borderRadius: 12,
            }}
          >
            <Badge appearance={appearance} importance="high" label="99" cutoutBorder />
          </div>
        </Labeled>
      ))}
    </LabeledRow>
  ),
};

export const Disabled: Story = {
  parameters: {
    design: { type: "figma", url: figmaUrl("2953-7040") },
    docs: {
      source: {
        code: `<Badge appearance="neutral" importance="high" label="Disabled" isDisabled />
<Badge appearance="information" importance="medium" label="Disabled" isDisabled />
<Badge appearance="critical" importance="low" isDisabled />`,
      },
    },
  },
  render: () => (
    <LabeledRow gap={12}>
      <Labeled label="neutral · high">
        <Badge appearance="neutral" importance="high" label="Disabled" isDisabled />
      </Labeled>
      <Labeled label="information · medium">
        <Badge appearance="information" importance="medium" label="Disabled" isDisabled />
      </Labeled>
      <Labeled label="critical · low">
        <Badge appearance="critical" importance="low" isDisabled />
      </Labeled>
    </LabeledRow>
  ),
};

export const AllAppearances: Story = {
  name: "All appearances",
  parameters: {
    design: { type: "figma", url: figmaUrl("341-2448") },
    docs: {
      source: {
        code: `// Chaque appearance décline les 3 niveaux d'importance (high / medium / low).
<Badge appearance="neutral" importance="high" label="High" />
<Badge appearance="neutral" importance="medium" label="Medium" />
<Badge appearance="neutral" importance="low" />

// Autres appearances disponibles :
// "information" | "information-inverted" | "critical" | "success" | "warning" | "accentPurple"`,
      },
    },
  },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {(
        [
          "neutral",
          "information",
          "information-inverted",
          "critical",
          "success",
          "warning",
          "accentPurple",
          "accentTeal",
          "accentTurquoise",
          "accentMagenta",
          "accentBlueGrey",
        ] as const
      ).map((appearance) => (
        <div key={appearance} style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Badge appearance={appearance} importance="high" label="High" />
          <Badge appearance={appearance} importance="medium" label="Medium" />
          <Badge appearance={appearance} importance="low" />
          <Legend style={{ marginLeft: 24, width: 120 }}>{appearance}</Legend>
        </div>
      ))}
    </div>
  ),
};
