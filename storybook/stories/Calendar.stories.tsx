import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarDate } from "@internationalized/date";
import type { DateValue } from "react-aria-components";
import { Calendar } from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/Calendar.usage";
import usageSource from "./usage/Calendar.usage.tsx?raw";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;
const FIGMA_NODE = "3223:8583";

const valueStyle = { fontFamily: "var(--font-family-code), monospace", fontSize: 13 } as const;

const meta = {
  title: "Components/Calendar",
  component: Calendar,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Calendar fait choisir un jour dans une grille de dates toujours visible.\n\nPour une période de jours, utiliser RangeCalendar. Pour une date dans un formulaire, utiliser DatePicker.\n\nLe titre du mois ouvre la grille des mois. Le jour courant porte une pastille ronde, la date choisie un fond plein.\n\nMêmes noms dans Figma (parts de la page ❖ Calendar) et dans le code (`src/components/Calendar/`) : `<MainHeader>` (titre et flèches), `<DateGrid>` (en-tête `<WeekdayHeader>` et lignes `<DateRow>`), `<WeekGrid>` et `<WeekRow>` pour WeekCalendar, `<MonthGrid>` et `<MonthRow>`, `<YearGrid>` et `<YearRow>`, `<CalendarCell>` pour chaque case. Avec `panels={2}`, deux panneaux `panel1` et `panel2`.",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <GuidelinesFlat
              when={[
                "Un agenda ou un planning, où l'on choisit un jour en voyant les jours voisins.",
                "Un panneau latéral de filtre par date, toujours ouvert.",
              ]}
              avoid={[
                "Une date dans un formulaire → DatePicker.",
                "Une période → RangeCalendar.",
                "Une semaine, un mois, une année → WeekCalendar, MonthCalendar, YearCalendar.",
              ]}
              best={[
                "Densité `touch` (prop `density` ou `DensityProvider`) sur mobile et tablette : cibles de 48 px.",
                "`panels={2}` sur un écran large seulement : deux grilles demandent environ 600 px, en garder une sous `tablet`.",
                "Borner avec `minValue` et `maxValue` plutôt que d'expliquer les dates interdites dans un texte.",
              ]}
              accessibility={[
                "Grille navigable au clavier : flèches, Page précédente et suivante, Début et Fin.",
                "Le jour courant et la sélection se distinguent par la forme (pastille ronde, cellule pleine), pas seulement par la couleur.",
                "Donner un `aria-label` qui dit ce que l'on choisit (« Date du rendez-vous »).",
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
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

const april15 = new CalendarDate(2026, 4, 15);

export const Default: Story = {
  name: "Date",
  render: (args) => <Calendar {...args} aria-label="Calendrier" defaultValue={april15} />,
};

/** Sans valeur : le mois du jour courant, marqué d'une pastille ronde. */
export const Today: Story = {
  name: "Jour courant",
  render: (args) => <Calendar {...args} aria-label="Calendrier" />,
};

/** Densité touch : cellules et flèches de 48 px, pour le doigt sur mobile et tablette. */
export const Touch: Story = {
  args: { density: "touch" },
  render: (args) => <Calendar {...args} aria-label="Calendrier" defaultValue={april15} />,
};

export const TwoPanels: Story = {
  name: "Deux mois",
  args: { panels: 2 },
  render: (args) => <Calendar {...args} aria-label="Calendrier" defaultValue={april15} />,
};

export const WithMinMax: Story = {
  name: "Dates bornées",
  render: (args) => (
    <Calendar
      {...args}
      aria-label="Calendrier"
      defaultValue={april15}
      minValue={new CalendarDate(2026, 4, 6)}
      maxValue={new CalendarDate(2026, 4, 24)}
    />
  ),
};

export const Disabled: Story = {
  args: { isDisabled: true },
  render: (args) => <Calendar {...args} aria-label="Calendrier" defaultValue={april15} />,
};

function ControlledCalendar(args: Story["args"]) {
  const [value, setValue] = useState<DateValue>(april15);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Calendar {...args} aria-label="Calendrier" value={value} onChange={setValue} />
      <p style={valueStyle}>Sélectionné : {value.toString()}</p>
    </div>
  );
}

export const Controlled: Story = {
  name: "Contrôlé",
  render: (args) => <ControlledCalendar {...args} />,
};
