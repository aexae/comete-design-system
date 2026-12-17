// Calendar — Comète Design System
import type { ReactElement } from "react";
import type { DateValue } from "react-aria-components";
import { DateGrid, DualDateCalendar } from "./DateGrids.js";
import { withDensity, type CalendarCommonProps } from "./calendarCommon.js";

// -----------------------------------------------------------------------
// Types publics

export interface CalendarProps extends CalendarCommonProps {
  /** Date choisie (mode contrôlé). */
  value?: DateValue;
  /** Date choisie au départ (mode non contrôlé). */
  defaultValue?: DateValue;
  /** Appelé à chaque choix. */
  onChange?: (value: DateValue) => void;
  /** Première date que l'on peut choisir. */
  minValue?: DateValue;
  /** Dernière date que l'on peut choisir. */
  maxValue?: DateValue;
  /** Affiche la date sans la laisser changer. */
  isReadOnly?: boolean;
  /** Donne le focus à la grille au montage (calendrier simple). */
  autoFocus?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

// -----------------------------------------------------------------------
// Composant

/**
 * Calendar — Comète Design System
 *
 * Calendar fait choisir un jour dans une grille de dates toujours visible.
 *
 * Pour une période de jours, utiliser RangeCalendar. Pour une date dans un formulaire, utiliser
 * DatePicker.
 *
 * Le titre du mois ouvre la grille des mois. `panels={2}` affiche deux mois côte à côte.
 *
 * ```tsx
 * <Calendar aria-label="Date du rendez-vous" defaultValue={new CalendarDate(2026, 3, 15)} />
 * ```
 *
 * @keywords calendrier, calendar, date, jour, agenda, sélecteur de date, date picker, inline
 */
export function Calendar({ panels = 1, density, ...props }: CalendarProps): ReactElement {
  if (panels === 2) {
    const { autoFocus: _autoFocus, onChange, ...dual } = props;
    return withDensity(density, <DualDateCalendar {...dual} onChange={onChange} />);
  }
  return withDensity(density, <DateGrid {...props} />);
}
