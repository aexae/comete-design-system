import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarDate } from "@internationalized/date";
import { MonthCalendar } from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;
const FIGMA_NODE = "22629:4195";

const valueStyle = { fontFamily: "var(--font-family-code), monospace", fontSize: 13 } as const;

const meta = {
  title: "Components/Calendar/MonthCalendar",
  component: MonthCalendar,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "MonthCalendar fait choisir un mois, ou une période de mois, dans la grille des douze mois de l’année.\n\nPour un mois dans un formulaire, utiliser MonthPicker.\n\nLe titre de l'année ouvre la grille des années. Le mode `range` de `selectionMode` choisit une période.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Un exercice, un trimestre ou une période de reporting choisis en voyant les mois voisins.",
              ]}
              avoid={["Un mois dans un formulaire → MonthPicker."]}
              best={[
                "Densité `touch` (prop `density` ou `DensityProvider`) sur mobile et tablette : cibles de 48 px.",
                "`panels={2}` sur un écran large seulement : deux grilles demandent environ 600 px, en garder une sous `tablet`.",
              ]}
              accessibility={[
                "Cellules atteintes au clavier, sélection annoncée.",
                "La sélection se distingue par un fond plein, pas seulement par la couleur du texte.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl(FIGMA_NODE) },
  },
  argTypes: {
    panels: {
      control: { type: "inline-radio" },
      options: [1, 2],
      description: "Nombre de grilles côte à côte.",
      table: { defaultValue: { summary: "1" } },
    },
    density: {
      control: { type: "inline-radio" },
      options: ["default", "touch"],
      description: "Densité : `touch` passe cellules et flèches à 48 px.",
    },
    isDisabled: { control: "boolean", description: "Désactive le calendrier." },
  },
  args: { panels: 1, isDisabled: false },
} satisfies Meta<typeof MonthCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

// Les valeurs dépendent de `selectionMode`, fixé par chaque story : seuls les réglages communs
// viennent des contrôles.
const common = ({ panels, density, isDisabled }: Story["args"] = {}) => ({
  panels,
  density,
  isDisabled,
});

export const Default: Story = {
  name: "Mois",
  render: (args) => (
    <MonthCalendar
      {...common(args)}
      selectionMode="single"
      defaultValue={new CalendarDate(2026, 4, 1)}
    />
  ),
};

export const Range: Story = {
  name: "Période",
  render: (args) => (
    <MonthCalendar
      {...common(args)}
      selectionMode="range"
      defaultValue={{ start: new CalendarDate(2026, 3, 1), end: new CalendarDate(2026, 8, 1) }}
    />
  ),
};

export const TwoPanels: Story = {
  name: "Deux pages",
  args: { panels: 2 },
  render: (args) => (
    <MonthCalendar
      {...common(args)}
      selectionMode="range"
      defaultValue={{ start: new CalendarDate(2026, 3, 1), end: new CalendarDate(2026, 8, 1) }}
    />
  ),
};

export const Disabled: Story = {
  args: { isDisabled: true },
  render: (args) => (
    <MonthCalendar
      {...common(args)}
      selectionMode="single"
      defaultValue={new CalendarDate(2026, 4, 1)}
    />
  ),
};

function ControlledMonthCalendar(args: Story["args"]) {
  const [value, setValue] = useState<CalendarDate>(new CalendarDate(2026, 4, 1));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <MonthCalendar {...common(args)} selectionMode="single" value={value} onChange={setValue} />
      <p style={valueStyle}>
        Sélectionné : {`${value.year}/${String(value.month).padStart(2, "0")}`}
      </p>
    </div>
  );
}

export const Controlled: Story = {
  name: "Contrôlé",
  render: (args) => <ControlledMonthCalendar {...common(args)} />,
};
