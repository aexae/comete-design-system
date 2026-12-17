// WeekCalendar — Comète Design System
import type { ReactElement } from "react";
import type { RangeValue } from "react-aria-components";
import type { CalendarDate } from "@internationalized/date";
import { WeekGrid, DualWeekGrid } from "../Calendar/WeekGrid.js";
import { withDensity, type CalendarCommonProps } from "../Calendar/calendarCommon.js";

// -----------------------------------------------------------------------
// Types publics

/** `week` : une semaine en un clic. `period` : semaine de début, puis semaine de fin. */
export type WeekCalendarSelectionMode = "week" | "period";

export interface WeekCalendarProps extends CalendarCommonProps {
  /** Semaine ou période choisie, du premier au dernier jour (mode contrôlé). */
  value?: RangeValue<CalendarDate>;
  /** Semaine ou période choisie au départ (mode non contrôlé). */
  defaultValue?: RangeValue<CalendarDate>;
  /** Appelé à chaque choix, avec des semaines complètes. */
  onChange?: (range: RangeValue<CalendarDate>) => void;
  /**
   * `week` : une semaine en un clic. `period` : premier clic sur la semaine de début, second sur
   * celle de fin.
   * @default "week"
   */
  selectionMode?: WeekCalendarSelectionMode;
  /** En `period`, appelé dès le premier clic avec le premier jour de la semaine de début. */
  onIntermediateStart?: (weekStart: CalendarDate) => void;
  /** Langue des noms de jours et premier jour de la semaine. @default "fr-FR" */
  locale?: string;
  "aria-label"?: string;
}

// -----------------------------------------------------------------------
// Composant

/**
 * WeekCalendar — Comète Design System
 *
 * WeekCalendar fait choisir une semaine, ou une période de semaines, dans une grille qui affiche
 * leurs numéros.
 *
 * Pour une semaine dans un formulaire, utiliser WeekPicker.
 *
 * La ligne entière se choisit, au clic ou au clavier. `panels={2}` affiche deux mois côte à côte
 * et passe en sélection de période.
 *
 * ```tsx
 * <WeekCalendar aria-label="Semaine de paie" onChange={(range) => console.log(range)} />
 * ```
 *
 * @keywords semaine, week, numéro de semaine, sélecteur de semaine, week picker, période, planning
 */
export function WeekCalendar({
  panels = 1,
  density,
  selectionMode = "week",
  ...props
}: WeekCalendarProps): ReactElement {
  if (panels === 2) return withDensity(density, <DualWeekGrid {...props} />);
  return withDensity(density, <WeekGrid {...props} mode={selectionMode} />);
}
