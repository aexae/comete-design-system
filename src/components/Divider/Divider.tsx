// Divider — Comète Design System
// Séparateur visuel accessible, horizontal ou vertical.
import type { ReactElement } from "react";
import { Separator } from "react-aria-components";
import styles from "./Divider.module.css";

// -----------------------------------------------------------------------
// Types publics

export type DividerOrientation = "horizontal" | "vertical";
export type DividerAppearance = "subtle" | "bold";

export interface DividerProps {
  /** Orientation du séparateur. Par défaut : "horizontal". */
  orientation?: DividerOrientation;
  /** Apparence visuelle. Par défaut : "subtle". */
  appearance?: DividerAppearance;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Composant

/**
 * Divider — Comète Design System
 *
 * Divider sépare deux groupes de contenu par un trait horizontal ou vertical.
 *
 * Pour encadrer un bloc, utiliser Card. Pour espacer des éléments sans trait, utiliser Stack.
 *
 * ```tsx
 * import { Divider } from "@aexae/comete-design-system";
 *
 * // Horizontal
 * <Divider />
 *
 * // Vertical — dans un conteneur flex/grid avec hauteur définie
 * <Divider orientation="vertical" />
 * ```
 *
 * @keywords séparateur, separator, trait, filet, ligne, hr, rule, délimiter
 */
export function Divider({
  orientation = "horizontal",
  appearance = "subtle",
  className,
  style,
}: DividerProps): ReactElement {
  return (
    <Separator
      orientation={orientation}
      className={[styles.divider, styles[orientation], styles[appearance], className]
        .filter(Boolean)
        .join(" ")}
      style={style}
    />
  );
}

Divider.displayName = "Divider";
