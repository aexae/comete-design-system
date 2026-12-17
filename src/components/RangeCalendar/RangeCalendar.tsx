// RangeCalendar — Comète Design System
import type { ReactElement } from "react";
import type { DateValue, RangeValue } from "react-aria-components";
import { DateRangeGrid, DualDateRangeCalendar } from "../Calendar/DateGrids.js";
import { withDensity, type CalendarCommonProps } from "../Calendar/calendarCommon.js";

// -----------------------------------------------------------------------
// Types publics

export interface RangeCalendarProps extends CalendarCommonProps {
  /** Période choisie (mode contrôlé). */
  value?: RangeValue<DateValue>;
  /** Période choisie au départ (mode non contrôlé). */
  defaultValue?: RangeValue<DateValue>;
  /** Appelé quand la période est complète, après le second clic. */
  onChange?: (value: RangeValue<DateValue>) => void;
  /** Première date que l'on peut choisir. */
  minValue?: DateValue;
  /** Dernière date que l'on peut choisir. */
  maxValue?: DateValue;
  /** Affiche la période sans la laisser changer. */
  isReadOnly?: boolean;
  /** Donne le focus à la grille au montage (calendrier simple). */
  autoFocus?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

// -----------------------------------------------------------------------
// Composant

/**
 * RangeCalendar — Comète Design System
 *
 * RangeCalendar fait choisir une période de jours, du premier au dernier, dans une grille de dates
 * toujours visible.
 *
 * Pour un seul jour, utiliser Calendar. Pour une période dans un formulaire, utiliser DatePicker.
 *
 * Premier clic sur le début, second sur la fin, la période se prévisualise entre les deux.
 * `panels={2}` affiche deux mois côte à côte, la période peut courir de l'un à l'autre.
 *
 * ```tsx
 * <RangeCalendar aria-label="Congés" panels={2} onChange={(range) => console.log(range)} />
 * ```
 *
 * @keywords plage de dates, période, date range, range calendar, du au, séjour, congés, intervalle
 */
export function RangeCalendar({ panels = 1, density, ...props }: RangeCalendarProps): ReactElement {
  if (panels === 2) {
    const { autoFocus: _autoFocus, ...dual } = props;
    return withDensity(density, <DualDateRangeCalendar {...dual} />);
  }
  return withDensity(density, <DateRangeGrid {...props} />);
}
