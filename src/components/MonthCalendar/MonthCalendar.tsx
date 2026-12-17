// MonthCalendar — Comète Design System
import type { ReactElement } from "react";
import type { RangeValue } from "react-aria-components";
import type { CalendarDate } from "@internationalized/date";
import { MonthGrid } from "../Calendar/MonthGrid.js";
import {
  DualMonthCalendar,
  DualMonthSingleCalendar,
  MonthRangeCalendar,
} from "../Calendar/DualMonthCalendar.js";
import { withDensity, type CalendarCommonProps } from "../Calendar/calendarCommon.js";

// -----------------------------------------------------------------------
// Types publics

interface MonthCalendarBaseProps extends CalendarCommonProps {
  /** Langue des noms de mois. @default "fr-FR" */
  locale?: string;
}

/** Choix d'un mois. Le `CalendarDate` reçu porte toujours `day=1`. */
export interface MonthCalendarSingleProps extends MonthCalendarBaseProps {
  /** @default "single" */
  selectionMode?: "single";
  value?: CalendarDate;
  defaultValue?: CalendarDate;
  onChange?: (date: CalendarDate) => void;
}

/** Choix d'une période de mois : premier clic sur le début, second sur la fin. */
export interface MonthCalendarRangeProps extends MonthCalendarBaseProps {
  selectionMode: "range";
  value?: RangeValue<CalendarDate>;
  defaultValue?: RangeValue<CalendarDate>;
  onChange?: (range: RangeValue<CalendarDate>) => void;
  /** Appelé dès le premier clic, avec le mois de début. */
  onIntermediateStart?: (date: CalendarDate) => void;
}

export type MonthCalendarProps = MonthCalendarSingleProps | MonthCalendarRangeProps;

// -----------------------------------------------------------------------
// Composant

/**
 * MonthCalendar — Comète Design System
 *
 * MonthCalendar fait choisir un mois, ou une période de mois, dans la grille des douze mois de
 * l’année.
 *
 * Pour un mois dans un formulaire, utiliser MonthPicker.
 *
 * Le titre de l'année ouvre la grille des années. `panels={2}` affiche deux années côte à côte.
 *
 * ```tsx
 * <MonthCalendar onChange={(month) => console.log(month)} />
 * <MonthCalendar selectionMode="range" panels={2} />
 * ```
 *
 * @keywords mois, month, sélecteur de mois, month picker, période, exercice, trimestre
 */
export function MonthCalendar(props: MonthCalendarProps): ReactElement {
  if (props.selectionMode === "range") {
    const { selectionMode: _mode, panels = 1, density, ...range } = props;
    return withDensity(
      density,
      panels === 2 ? <DualMonthCalendar {...range} /> : <MonthRangeCalendar {...range} />
    );
  }
  const { selectionMode: _mode, panels = 1, density, ...single } = props;
  return withDensity(
    density,
    panels === 2 ? <DualMonthSingleCalendar {...single} /> : <MonthGrid {...single} />
  );
}
