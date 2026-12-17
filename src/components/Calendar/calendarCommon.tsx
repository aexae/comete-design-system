// Props et utilitaires communs aux calendriers publics (Calendar, RangeCalendar, WeekCalendar,
// MonthCalendar, YearCalendar).
import type { CSSProperties, ReactElement } from "react";
import { DensityProvider, type Density } from "../../contexts/DensityContext.js";

/** Nombre de grilles côte à côte : 2 pour comparer deux mois, deux années ou deux pages. */
export type CalendarPanels = 1 | 2;

export interface CalendarCommonProps {
  /**
   * Nombre de grilles côte à côte. Avec 2, la sélection peut courir de l'une à l'autre.
   * Deux grilles demandent environ 600 px : en garder une seule sous `tablet`.
   * @default 1
   */
  panels?: CalendarPanels;
  /**
   * Densité. `touch` agrandit cellules, lignes et flèches à 48 px, pour le doigt. Sans valeur,
   * la densité héritée d'un `DensityProvider` s'applique.
   */
  density?: Density;
  /** Désactive le calendrier. */
  isDisabled?: boolean;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

/** Applique la densité demandée au calendrier, sinon garde celle héritée. */
export function withDensity(density: Density | undefined, element: ReactElement): ReactElement {
  return density ? <DensityProvider density={density}>{element}</DensityProvider> : element;
}
