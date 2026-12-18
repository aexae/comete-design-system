import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarDate } from "@internationalized/date";
import type { DateValue, RangeValue } from "react-aria-components";
import { RangeCalendar } from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;
const FIGMA_NODE = "22629:12732";

const valueStyle = { fontFamily: "var(--font-family-code), monospace", fontSize: 13 } as const;

const meta = {
  title: "Components/Calendar/RangeCalendar",
  component: RangeCalendar,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "RangeCalendar fait choisir une période de jours, du premier au dernier, dans une grille de dates toujours visible.\n\nPour un seul jour, utiliser Calendar. Pour une période dans un formulaire, utiliser DatePicker.\n\nPremier clic sur le début, second sur la fin, la période se prévisualise entre les deux. Ses bornes sont pleines, son milieu en bande claire.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Un séjour, des congés, une période de facturation choisie en voyant les jours voisins.",
              ]}
              avoid={[
                "Un seul jour → Calendar.",
                "Une période dans un formulaire → DatePicker.",
                "Des semaines entières → WeekCalendar.",
              ]}
              best={[
                "Densité `touch` (prop `density` ou `DensityProvider`) sur mobile et tablette : cibles de 48 px.",
                "`panels={2}` sur un écran large seulement : deux grilles demandent environ 600 px, en garder une sous `tablet`.",
                "`panels={2}` dès que la période dépasse souvent la fin du mois.",
              ]}
              accessibility={[
                "Grille navigable au clavier : flèches, Page précédente et suivante, Début et Fin.",
                "Le jour courant et la sélection se distinguent par la forme (pastille ronde, cellule pleine), pas seulement par la couleur.",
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
} satisfies Meta<typeof RangeCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

const range = { start: new CalendarDate(2026, 4, 10), end: new CalendarDate(2026, 4, 20) };

export const Default: Story = {
  name: "Période",
  render: (args) => <RangeCalendar {...args} aria-label="Période" defaultValue={range} />,
};

export const TwoPanels: Story = {
  name: "Deux mois",
  args: { panels: 2 },
  render: (args) => (
    <RangeCalendar
      {...args}
      aria-label="Période"
      defaultValue={{ start: new CalendarDate(2026, 4, 24), end: new CalendarDate(2026, 5, 6) }}
    />
  ),
};

export const Touch: Story = {
  args: { density: "touch" },
  render: (args) => <RangeCalendar {...args} aria-label="Période" defaultValue={range} />,
};

export const Disabled: Story = {
  args: { isDisabled: true },
  render: (args) => <RangeCalendar {...args} aria-label="Période" defaultValue={range} />,
};

function ControlledRange(args: Story["args"]) {
  const [value, setValue] = useState<RangeValue<DateValue>>(range);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <RangeCalendar {...args} aria-label="Période" value={value} onChange={setValue} />
      <p style={valueStyle}>
        {value.start.toString()} → {value.end.toString()}
      </p>
    </div>
  );
}

export const Controlled: Story = {
  name: "Contrôlé",
  render: (args) => <ControlledRange {...args} />,
};
