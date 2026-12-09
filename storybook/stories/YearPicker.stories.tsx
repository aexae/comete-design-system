// YearPicker — stories Storybook
import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { YearPicker, Field } from "@aexae/comete-design-system/components";
import type {
  YearPickerProps,
  SingleYearPickerProps,
  RangeYearPickerProps,
} from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { expectPlaceholdersToFit } from "./_placeholderFit";

// -----------------------------------------------------------------------
// Figma

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/YearPicker",
  component: YearPicker,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Choix d’une année ou d’une période d’années : exercice, archives, rapports annuels. Pas pour une date ou un mois précis (DatePicker, MonthPicker) ni une semaine (WeekPicker).",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Choisir une année (ou une plage) — millésime, exercice, archives.",
                "Quand seule l'année importe.",
              ]}
              avoid={[
                "Une date/mois précis → DatePicker/MonthPicker.",
                "Une semaine → WeekPicker.",
                "Un intervalle libre de dates → DatePicker isRange.",
              ]}
              best={[
                "Label explicite ; bornes min/max réalistes (pas de plage infinie).",
                "isRange pour une période d'années ; défaut sur l'année courante si pertinent.",
              ]}
              accessibility={[
                "Label associé ; sélection annoncée ; bornes réalistes communiquées.",
                "Navigation au clavier dans la grille des années.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: {
      type: "figma",
      url: figmaUrl("3370:6833"),
    },
  },
  argTypes: {
    isRange: {
      control: "boolean",
      description: "Mode plage (start/end) au lieu d'une année unique",
    },
    year: {
      control: { type: "number" },
      description: "Année sélectionnée — mode single",
      if: { arg: "isRange", truthy: false },
    },
    startYear: {
      control: { type: "number" },
      description: "Année de début — mode range",
      if: { arg: "isRange", truthy: true },
    },
    endYear: {
      control: { type: "number" },
      description: "Année de fin — mode range",
      if: { arg: "isRange", truthy: true },
    },
    isEditable: {
      control: "boolean",
      description: "Mode saisie (input + icône calendrier)",
    },
    appearance: {
      control: { type: "inline-radio" },
      options: ["default", "subtle"],
      description: "Apparence visuelle",
    },
    density: {
      control: "select",
      options: ["compact", "default", "touch"],
      description: "Densité — hauteur/padding/radius (échelle partagée avec Button).",
    },
    isInvalid: {
      control: "boolean",
      description: "Marque le champ comme invalide",
    },
    isDisabled: {
      control: "boolean",
      description: "Désactive le composant",
    },
  },
} satisfies Meta<typeof YearPicker>;

export default meta;
type Story = StoryObj<typeof YearPicker>;

// -----------------------------------------------------------------------
// Render helpers

/** Sous-composant : hooks isolés pour le mode single. */
function SingleRender({ args }: { args: SingleYearPickerProps }) {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState<number | undefined>(args.year ?? currentYear);
  useEffect(() => {
    if (args.year !== undefined) setYear(args.year);
  }, [args.year]);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        alignItems: "center",
      }}
    >
      <YearPicker {...args} isRange={false} year={year} onChange={setYear} />
      <p
        style={{
          fontFamily: "var(--font-family-primary)",
          fontSize: "var(--font-size-ui-xs)",
          color: "var(--text-neutral-subtlest-default)",
        }}
      >
        Sélection : {year ?? "aucune"}
      </p>
    </div>
  );
}

/** Sous-composant : hooks isolés pour le mode range. */
function RangeRender({ args }: { args: RangeYearPickerProps }) {
  const [startYear, setStartYear] = useState<number | undefined>(args.startYear ?? 2023);
  const [endYear, setEndYear] = useState<number | undefined>(args.endYear ?? 2025);
  useEffect(() => {
    if (args.startYear !== undefined) setStartYear(args.startYear);
  }, [args.startYear]);
  useEffect(() => {
    if (args.endYear !== undefined) setEndYear(args.endYear);
  }, [args.endYear]);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        alignItems: "center",
      }}
    >
      <YearPicker
        {...args}
        isRange
        startYear={startYear}
        endYear={endYear}
        onChange={(sy, ey) => {
          setStartYear(sy);
          setEndYear(ey);
        }}
      />
      <p
        style={{
          fontFamily: "var(--font-family-primary)",
          fontSize: "var(--font-size-ui-xs)",
          color: "var(--text-neutral-subtlest-default)",
        }}
      >
        Sélection : {startYear ?? "…"} → {endYear ?? "…"}
      </p>
    </div>
  );
}

/** Dispatcher — switch single/range selon `args.isRange`. */
function ControlledRender(args: YearPickerProps) {
  if (args.isRange) {
    return <RangeRender args={args} />;
  }
  return <SingleRender args={args} />;
}

// -----------------------------------------------------------------------
// Stories

/** Mode saisie (défaut) — input année + icône calendrier. */
export const Default: Story = {
  render: ControlledRender,
  parameters: {
    design: { type: "figma", url: figmaUrl("3370:6839") },
  },
};

/** Champ vide : le placeholder doit tenir en entier, en simple comme en plage. */
export const Empty: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
      <YearPicker aria-label="Simple" />
      <YearPicker aria-label="Plage" isRange />
    </div>
  ),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => {
    expectPlaceholdersToFit(canvasElement);
  },
};

/** Mode navigation — chevrons ←/→ + bouton année. */
export const NonEditable: Story = {
  render: ControlledRender,
  args: {
    year: 2025,
    isEditable: false,
  },
  parameters: {
    design: { type: "figma", url: figmaUrl("3370:6839") },
  },
};

/** YearPicker subtle. */
export const Subtle: Story = {
  render: ControlledRender,
  args: {
    year: 2025,
    appearance: "subtle",
  },
  parameters: {
    design: { type: "figma", url: figmaUrl("3370:6839") },
  },
};

/** YearPicker invalid. */
export const Invalid: Story = {
  render: ControlledRender,
  args: {
    year: 2025,
    isInvalid: true,
  },
  parameters: {
    design: { type: "figma", url: figmaUrl("3370:6839") },
  },
};

/** État désactivé. */
export const Disabled: Story = {
  render: ControlledRender,
  args: {
    year: 2025,
    isDisabled: true,
  },
  parameters: {
    design: { type: "figma", url: figmaUrl("3513:37040") },
  },
};

/** YearPicker dans un Field avec label. */
export const WithField: Story = {
  name: "With Field wrapper",
  render: (args: YearPickerProps) => (
    <Field label="Année" isRequired>
      <ControlledRender {...args} />
    </Field>
  ),
};

/** YearPicker avec message d'erreur. */
export const FieldInvalid: Story = {
  name: "Field invalid",
  args: { isInvalid: true },
  render: (args: YearPickerProps) => (
    <Field label="Année" message="L'année est invalide" messageType="critical">
      <ControlledRender {...args} />
    </Field>
  ),
};

/** Mode plage (range) — "2023 → 2025" + icône calendrier. */
export const Range: Story = {
  render: ControlledRender,
  args: {
    isRange: true,
    startYear: 2023,
    endYear: 2025,
  },
  parameters: {
    design: { type: "figma", url: figmaUrl("4253:12831") },
  },
};

/** Toutes les apparences. */
export const AllAppearances: Story = {
  name: "All appearances",
  render: (args: YearPickerProps) => (
    <div style={{ display: "flex", gap: 32 }}>
      <Field label="Default">
        <ControlledRender {...args} />
      </Field>
      <Field label="Subtle">
        <ControlledRender {...args} appearance="subtle" />
      </Field>
    </div>
  ),
};
