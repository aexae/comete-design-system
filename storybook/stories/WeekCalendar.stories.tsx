import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarDate } from "@internationalized/date";
import type { RangeValue } from "react-aria-components";
import { WeekCalendar } from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;
const FIGMA_NODE = "22629:4188";

const valueStyle = { fontFamily: "var(--font-family-code), monospace", fontSize: 13 } as const;

const meta = {
  title: "Components/Calendar/WeekCalendar",
  component: WeekCalendar,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "WeekCalendar fait choisir une semaine, ou une période de semaines, dans une grille qui affiche leurs numéros.\n\nPour une semaine dans un formulaire, utiliser WeekPicker.\n\nLa ligne entière se choisit, au clic ou au clavier. La semaine en cours porte une pastille sur son numéro.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={["Un planning, une paie ou un relevé d'heures organisés par semaine."]}
              avoid={[
                "Une semaine dans un formulaire → WeekPicker.",
                "Des jours précis → Calendar ou RangeCalendar.",
              ]}
              best={[
                "Densité `touch` (prop `density` ou `DensityProvider`) sur mobile et tablette : cibles de 48 px.",
                "`panels={2}` sur un écran large seulement : deux grilles demandent environ 600 px, en garder une sous `tablet`.",
                '`selectionMode="period"` pour plusieurs semaines : premier clic sur la semaine de début, second sur celle de fin.',
              ]}
              accessibility={[
                "Une seule ligne dans l'ordre de tabulation, flèches haut et bas, Début, Fin, Page précédente et suivante.",
                "Chaque ligne est annoncée en toutes lettres (« Semaine 16, du 13 avril 2026 au 19 avril 2026 »).",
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
    selectionMode: {
      control: { type: "inline-radio" },
      options: ["week", "period"],
      description: "Une semaine, ou une période de semaines.",
      table: { defaultValue: { summary: "week" } },
    },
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
} satisfies Meta<typeof WeekCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

const week16 = { start: new CalendarDate(2026, 4, 13), end: new CalendarDate(2026, 4, 19) };

export const Default: Story = {
  name: "Semaine",
  render: (args) => <WeekCalendar {...args} aria-label="Semaine" defaultValue={week16} />,
};

export const Period: Story = {
  name: "Période de semaines",
  args: { selectionMode: "period" },
  render: (args) => (
    <WeekCalendar
      {...args}
      aria-label="Période"
      defaultValue={{ start: new CalendarDate(2026, 4, 6), end: new CalendarDate(2026, 4, 26) }}
    />
  ),
};

export const TwoPanels: Story = {
  name: "Deux mois",
  args: { panels: 2 },
  render: (args) => <WeekCalendar {...args} aria-label="Période" defaultValue={week16} />,
};

export const Touch: Story = {
  args: { density: "touch" },
  render: (args) => <WeekCalendar {...args} aria-label="Semaine" defaultValue={week16} />,
};

export const Disabled: Story = {
  args: { isDisabled: true },
  render: (args) => <WeekCalendar {...args} aria-label="Semaine" defaultValue={week16} />,
};

function ControlledWeek(args: Story["args"]) {
  const [value, setValue] = useState<RangeValue<CalendarDate>>(week16);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <WeekCalendar {...args} aria-label="Semaine" value={value} onChange={setValue} />
      <p style={valueStyle}>
        {value.start.toString()} → {value.end.toString()}
      </p>
    </div>
  );
}

export const Controlled: Story = {
  name: "Contrôlé",
  render: (args) => <ControlledWeek {...args} />,
};
