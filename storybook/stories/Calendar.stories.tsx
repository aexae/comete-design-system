// Calendar — stories Storybook (composant unifié)
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarDate, Time } from "@internationalized/date";
import type { DateValue, RangeValue } from "react-aria-components";
import { Calendar, type CalendarAppearance } from "@aexae/comete-design-system/components";
import { expect, userEvent, waitFor } from "storybook/test";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Types raccourcis pour les args destructurés

type Args = {
  appearance?: CalendarAppearance;
  calendars?: 1 | 2;
  isRange?: boolean;
  isDisabled?: boolean;
};

// -----------------------------------------------------------------------
// DefaultValue adapté à l'appearance et à isRange.
// Permet de voir immédiatement le mode actif dans Storybook.

function getDefaultValue(appearance: CalendarAppearance = "date", isRange?: boolean): unknown {
  if (appearance === "week") {
    return {
      start: new CalendarDate(2026, 4, 13),
      end: new CalendarDate(2026, 4, 19),
    };
  }
  if (isRange) {
    if (appearance === "month")
      return {
        start: new CalendarDate(2026, 3, 1),
        end: new CalendarDate(2026, 8, 1),
      };
    if (appearance === "year")
      return {
        start: new CalendarDate(2024, 1, 1),
        end: new CalendarDate(2031, 1, 1),
      };
    // date range
    return {
      start: new CalendarDate(2026, 4, 10),
      end: new CalendarDate(2026, 4, 20),
    };
  }
  if (appearance === "month") return new CalendarDate(2026, 4, 1);
  if (appearance === "year") return new CalendarDate(2026, 1, 1);
  return new CalendarDate(2026, 4, 15);
}

// -----------------------------------------------------------------------
// Helper partagé — construit le <Calendar> depuis les args Storybook.
// Utilisé par toutes les stories non contrôlées.
//
// • appearance  → passé tel quel
// • calendars   → passé tel quel
// • isDisabled  → passé tel quel
// • isRange     → injecté comme `isRange: true` (discriminant) ou `mode: "period"` pour week
// • extra       → props supplémentaires (minValue, maxValue…)
// • key         → force remount quand appearance/isRange/calendars change

function renderCalendar(args: Args, extra?: Record<string, unknown>) {
  const { appearance = "date", calendars, isRange, isDisabled } = args;

  const props: Record<string, unknown> = {
    "aria-label": "Calendrier",
    appearance,
    calendars,
    isDisabled,
    defaultValue: getDefaultValue(appearance, isRange),
    ...extra,
  };

  // Week utilise `mode` au lieu de `isRange`
  if (appearance === "week") {
    props["mode"] = isRange ? "period" : "week";
  } else if (isRange) {
    props["isRange"] = true;
  }

  return <Calendar key={`${appearance}-${isRange}-${calendars}`} {...props} />;
}

// -----------------------------------------------------------------------
// Composant contrôlé universel — réagit à appearance / isRange / calendars / isDisabled.
// Remonte (key) à chaque changement d'appearance ou isRange pour réinitialiser le state.

function ControlledCalendar(args: Args) {
  const { appearance = "date", isRange } = args;
  return <ControlledCalendarInner key={`${appearance}-${isRange}`} {...args} />;
}

function ControlledCalendarInner({ appearance = "date", calendars, isRange, isDisabled }: Args) {
  // --- Week (toujours range) ---
  if (appearance === "week") {
    return <WeekControlledInner calendars={calendars} isRange={isRange} isDisabled={isDisabled} />;
  }

  // --- Range (date, month, year) ---
  if (isRange) {
    return (
      <RangeControlledInner appearance={appearance} calendars={calendars} isDisabled={isDisabled} />
    );
  }

  // --- Single (date, month, year) ---
  return (
    <SingleControlledInner appearance={appearance} calendars={calendars} isDisabled={isDisabled} />
  );
}

// --- Week controlled (mode="week" ou "period") ---

function WeekControlledInner({
  calendars,
  isRange,
  isDisabled,
}: {
  calendars?: 1 | 2;
  isRange?: boolean;
  isDisabled?: boolean;
}) {
  const [range, setRange] = useState<RangeValue<CalendarDate>>({
    start: new CalendarDate(2026, 4, 13),
    end: new CalendarDate(2026, 4, 19),
  });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Calendar
        aria-label="Choisir une semaine"
        appearance="week"
        mode={isRange ? "period" : "week"}
        calendars={calendars}
        isDisabled={isDisabled}
        value={range}
        onChange={setRange}
      />
      <p style={{ fontFamily: "var(--font-family-code), monospace", fontSize: 13 }}>
        {range.start.toString()} → {range.end.toString()}
      </p>
    </div>
  );
}

// --- Range controlled (date / month / year) ---

function RangeControlledInner({
  appearance = "date",
  calendars,
  isDisabled,
}: {
  appearance?: CalendarAppearance;
  calendars?: 1 | 2;
  isDisabled?: boolean;
}) {
  const initialRange: RangeValue<CalendarDate> =
    appearance === "year"
      ? {
          start: new CalendarDate(2024, 1, 1),
          end: new CalendarDate(2031, 1, 1),
        }
      : appearance === "month"
        ? {
            start: new CalendarDate(2026, 3, 1),
            end: new CalendarDate(2026, 8, 1),
          }
        : {
            start: new CalendarDate(2026, 3, 10),
            end: new CalendarDate(2026, 3, 20),
          };

  const [range, setRange] = useState<RangeValue<CalendarDate>>(initialRange);

  const calProps: Record<string, unknown> = {
    "aria-label": "Choisir une période",
    appearance,
    isRange: true,
    calendars,
    isDisabled,
    value: range,
    onChange: setRange,
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Calendar {...calProps} />
      <p style={{ fontFamily: "var(--font-family-code), monospace", fontSize: 13 }}>
        {formatRange(appearance, range)}
      </p>
    </div>
  );
}

// --- Single controlled (date / month / year) ---

function SingleControlledInner({
  appearance = "date",
  calendars,
  isDisabled,
}: {
  appearance?: CalendarAppearance;
  calendars?: 1 | 2;
  isDisabled?: boolean;
}) {
  const initial: CalendarDate =
    appearance === "year"
      ? new CalendarDate(2026, 1, 1)
      : appearance === "month"
        ? new CalendarDate(2026, 3, 1)
        : new CalendarDate(2026, 3, 15);

  const [value, setValue] = useState<DateValue>(initial);

  const calProps: Record<string, unknown> = {
    "aria-label": "Choisir une valeur",
    appearance,
    calendars,
    isDisabled,
    value,
    onChange: setValue,
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Calendar {...calProps} />
      <p style={{ fontFamily: "var(--font-family-code), monospace", fontSize: 13 }}>
        Sélectionné : {formatSingle(appearance, value)}
      </p>
    </div>
  );
}

// --- Helpers de formatage ---

function formatRange(appearance: string, range: RangeValue<CalendarDate>): string {
  if (appearance === "year") return `${range.start.year} → ${range.end.year}`;
  if (appearance === "month")
    return `${range.start.year}/${String(range.start.month).padStart(2, "0")} → ${range.end.year}/${String(range.end.month).padStart(2, "0")}`;
  return `${range.start.toString()} → ${range.end.toString()}`;
}

function formatSingle(appearance: string, value: DateValue): string {
  if (appearance === "year") return String(value.year);
  if (appearance === "month") return `${value.year}/${String(value.month).padStart(2, "0")}`;
  return value.toString();
}

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Calendar",
  component: Calendar,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Grille de dates affichée en permanence, pour choisir un jour, une semaine, un mois ou une période en voyant les dates voisines. Pas pour une date dans un formulaire : utiliser DatePicker.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Afficher un calendrier permanent (inline) pour sélectionner une date, une plage ou une semaine.",
                "Quand la sélection visuelle sur la grille prime sur la saisie dans un champ.",
                "Cas d'usage planning/agenda où l'utilisateur a besoin de voir le contexte des dates voisines.",
              ]}
              avoid={[
                "Une saisie compacte dans un formulaire → DatePicker.",
                "Choisir mois/année seul → MonthPicker/YearPicker.",
                "Une heure → TimePicker.",
              ]}
              best={[
                "appearance selon le besoin (date/week…) ; afficher 2 mois pour les plages larges.",
                "Indiquer clairement la sélection et les dates indisponibles ; navigation mois/année accessible.",
                "Indiquer visuellement la date du jour (`today`) même quand elle n'est pas sélectionnée.",
              ]}
              accessibility={[
                "Grille navigable au clavier (flèches) ; date courante et sélection annoncées.",
                "Dates indisponibles indiquées autrement que par la seule couleur.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("3223:8583") },
  },
  argTypes: {
    appearance: {
      control: { type: "inline-radio" },
      options: ["date", "week", "month", "year"] satisfies CalendarAppearance[],
      description: "Mode de sélection du calendrier.",
      table: { defaultValue: { summary: "date" } },
    },
    calendars: {
      control: { type: "inline-radio" },
      options: [1, 2],
      description: "Nombre de calendriers affichés côte à côte.",
      table: { defaultValue: { summary: "1" } },
    },
    isRange: {
      control: "boolean",
      description: "Active la sélection de plage (range) au lieu d'une sélection unique.",
      table: { defaultValue: { summary: "false" } },
    },
    isDisabled: {
      control: "boolean",
      description: "Désactive le composant.",
      table: { defaultValue: { summary: "false" } },
    },
  },
  args: {
    appearance: "date",
    calendars: 1,
    isRange: false,
    isDisabled: false,
  },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof Calendar>;

// -----------------------------------------------------------------------
// Playground — expose tous les contrôles

export const Playground: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => renderCalendar(args),
};

// -----------------------------------------------------------------------
// appearance="date" (défaut)

export const Default: Story = {
  name: "Date",
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => renderCalendar(args),
};

/** Sans valeur : le mois du jour courant, marqué d'un contour neutre. */
export const Today: Story = {
  name: "Date — jour courant",
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: () => <Calendar aria-label="Calendrier" />,
};

/** Densité touch : cellules, lignes et flèches de 48 px, pour le doigt sur mobile et tablette. */
export const Touch: Story = {
  name: "Date — touch",
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => renderCalendar(args, { density: "touch" }),
};

export const Controlled: Story = {
  name: "Date — controlled",
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => <ControlledCalendar {...args} />,
};

export const WithMinMax: Story = {
  name: "Date — min/max",
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) =>
    renderCalendar(args, {
      minValue: new CalendarDate(2026, 3, 10),
      maxValue: new CalendarDate(2026, 3, 25),
    }),
};

export const Disabled: Story = {
  name: "Date — disabled",
  args: { isDisabled: true },
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => renderCalendar(args),
};

// -----------------------------------------------------------------------
// appearance="week"

export const Week: Story = {
  args: { appearance: "week" },
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => renderCalendar(args),
};

export const WeekControlled: Story = {
  name: "Week — controlled",
  args: { appearance: "week" },
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => <ControlledCalendar {...args} />,
};

export const WeekDisabled: Story = {
  name: "Week — disabled",
  args: { appearance: "week", isDisabled: true },
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => renderCalendar(args),
};

// -----------------------------------------------------------------------
// appearance="month"

export const Month: Story = {
  args: { appearance: "month" },
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => renderCalendar(args),
};

export const MonthControlled: Story = {
  name: "Month — controlled",
  args: { appearance: "month" },
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => <ControlledCalendar {...args} />,
};

export const MonthDisabled: Story = {
  name: "Month — disabled",
  args: { appearance: "month", isDisabled: true },
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => renderCalendar(args),
};

// -----------------------------------------------------------------------
// appearance="year"

export const Year: Story = {
  args: { appearance: "year" },
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => renderCalendar(args),
};

export const YearControlled: Story = {
  name: "Year — controlled",
  args: { appearance: "year" },
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => <ControlledCalendar {...args} />,
};

export const YearDisabled: Story = {
  name: "Year — disabled",
  args: { appearance: "year", isDisabled: true },
  parameters: { design: { type: "figma", url: figmaUrl("3223:8583") } },
  render: (args: Args) => renderCalendar(args),
};

/**
 * `appearance="time"` — liste de créneaux horaires.
 *
 * Seule apparence du Calendar à défiler : la zone est un `ScrollArea`
 * (ascenseur toujours visible, ombres de débordement), à hauteur plafonnée. Au
 * montage, le créneau sélectionné est centré dans la vue. Clic, flèches, Début et
 * Fin choisissent un créneau.
 */
export const TimeSlots: Story = {
  name: "Time — créneaux",
  args: { appearance: "time" },
  parameters: { controls: { disable: true } },
  render: () => <Calendar appearance="time" defaultValue={new Time(14, 30)} step={15} />,
  play: async () => {
    const liste = document.body.querySelector<HTMLElement>(
      '[role="listbox"][aria-label="Sélecteur d\'heure"]'
    );
    await expect(liste).not.toBeNull();

    // La zone défilante est le `ScrollArea` AUTOUR de la liste : le rôle et
    // le nom accessible restent sur la liste, l'ascenseur sur la zone.
    const viewport = liste!.closest<HTMLElement>('[class*="viewport"]');
    await expect(viewport).not.toBeNull();
    await expect(getComputedStyle(liste!).overflowY).toBe("visible");
    await expect(viewport!.scrollHeight).toBeGreaterThan(viewport!.clientHeight);
    // L'ascenseur est rendu : il ne vole aucun couloir au contenu.
    await expect(viewport!.offsetWidth - viewport!.clientWidth).toBe(0);

    // Le créneau sélectionné est amené dans la vue au montage.
    const selection = liste!.querySelector<HTMLElement>('[aria-selected="true"]');
    await expect(selection).not.toBeNull();
    // REASON: le centrage se fait après le montage : attendre qu'il ait eu lieu
    // (vu avant le défilement sous Chromatic Chrome 149).
    await waitFor(async () => {
      const sr = selection!.getBoundingClientRect();
      const vr = viewport!.getBoundingClientRect();
      await expect(sr.top).toBeGreaterThanOrEqual(vr.top - 1);
      await expect(sr.bottom).toBeLessThanOrEqual(vr.bottom + 1);
    });
  },
};

/** Clic et clavier sur la liste horaire : la sélection suit, la zone défile jusqu'au créneau. */
export const TimeSlotsTest: Story = {
  name: "Time — créneaux (test)",
  tags: ["!dev", "!autodocs"],
  args: { appearance: "time" },
  render: () => <Calendar appearance="time" defaultValue={new Time(14, 30)} step={15} />,
  play: async () => {
    const liste = document.body.querySelector<HTMLElement>('[role="listbox"]')!;
    const viewport = liste.closest<HTMLElement>('[class*="viewport"]')!;
    const option = (label: string) =>
      [...liste.querySelectorAll<HTMLElement>('[role="option"]')].find(
        (o) => o.textContent === label
      )!;

    // Clic : le créneau devient le seul choisi.
    await userEvent.click(option("14 : 45"));
    await expect(option("14 : 45")).toHaveAttribute("aria-selected", "true");
    await expect(option("14 : 30")).toHaveAttribute("aria-selected", "false");

    // Clavier : Fin va au dernier créneau, la zone défile jusqu'à lui.
    await userEvent.keyboard("{End}");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(option("23 : 45")).toHaveAttribute("aria-selected", "true"));
    await waitFor(() =>
      expect(option("23 : 45").getBoundingClientRect().bottom).toBeLessThanOrEqual(
        viewport.getBoundingClientRect().bottom + 1
      )
    );
  },
};
