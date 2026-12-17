// useCalendarDensity — densité des calendriers
import { useDensity } from "../../contexts/DensityContext.js";

/** Densité d'un calendrier : `touch` agrandit cellules et flèches, `compact` reste en `default`. */
export type CalendarDensity = "default" | "touch";

/** Lit la densité héritée et la ramène aux deux densités du calendrier. */
export function useCalendarDensity(): CalendarDensity {
  return useDensity() === "touch" ? "touch" : "default";
}
