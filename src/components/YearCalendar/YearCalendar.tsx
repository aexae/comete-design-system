// YearCalendar — Comète Design System
import type { ReactElement } from "react";
import type { RangeValue } from "react-aria-components";
import type { CalendarDate } from "@internationalized/date";
import { YearGrid } from "../Calendar/YearGrid.js";
import {
  DualYearCalendar,
  DualYearSingleCalendar,
  YearRangeCalendar,
} from "../Calendar/DualYearCalendar.js";
import { withDensity, type CalendarCommonProps } from "../Calendar/calendarCommon.js";

// -----------------------------------------------------------------------
// Types publics

/** Choix d'une année. Le `CalendarDate` reçu porte toujours le 1er janvier. */
export interface YearCalendarSingleProps extends CalendarCommonProps {
  /** @default "single" */
  selectionMode?: "single";
  value?: CalendarDate;
  defaultValue?: CalendarDate;
  onChange?: (date: CalendarDate) => void;
}

/** Choix d'une période d'années : premier clic sur le début, second sur la fin. */
export interface YearCalendarRangeProps extends CalendarCommonProps {
  selectionMode: "range";
  value?: RangeValue<CalendarDate>;
  defaultValue?: RangeValue<CalendarDate>;
  onChange?: (range: RangeValue<CalendarDate>) => void;
  /** Appelé dès le premier clic, avec l'année de début. */
  onIntermediateStart?: (date: CalendarDate) => void;
}

export type YearCalendarProps = YearCalendarSingleProps | YearCalendarRangeProps;

// -----------------------------------------------------------------------
// Composant

/**
 * YearCalendar — Comète Design System
 *
 * YearCalendar fait choisir une année, ou une période d’années, dans une grille de vingt ans.
 *
 * Pour une année dans un formulaire, utiliser YearPicker.
 *
 * Les flèches passent aux vingt ans voisins. `panels={2}` affiche deux pages côte à côte.
 *
 * ```tsx
 * <YearCalendar onChange={(year) => console.log(year)} />
 * <YearCalendar selectionMode="range" panels={2} />
 * ```
 *
 * @keywords année, year, sélecteur d’année, year picker, millésime, exercice, période
 */
export function YearCalendar(props: YearCalendarProps): ReactElement {
  if (props.selectionMode === "range") {
    const { selectionMode: _mode, panels = 1, density, ...range } = props;
    return withDensity(
      density,
      panels === 2 ? <DualYearCalendar {...range} /> : <YearRangeCalendar {...range} />
    );
  }
  const { selectionMode: _mode, panels = 1, density, ...single } = props;
  return withDensity(
    density,
    panels === 2 ? <DualYearSingleCalendar {...single} /> : <YearGrid {...single} />
  );
}
