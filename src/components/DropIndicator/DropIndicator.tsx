// DropIndicator — Comète Design System
// Trait qui montre où l’élément sera déposé pendant un glisser-déposer.
import type { ReactElement } from "react";
import styles from "./DropIndicator.module.css";

// -----------------------------------------------------------------------
// Types publics

export type DropIndicatorOrientation = "horizontal" | "vertical";
export type DropIndicatorAppearance = "round" | "angle";
export type DropIndicatorSide = "start" | "end" | "both";

export interface DropIndicatorProps {
  /** Orientation de l'indicateur. @default "horizontal" */
  orientation?: DropIndicatorOrientation;
  /** Forme des extrémités : cercle ou triangle rentrant. @default "round" */
  appearance?: DropIndicatorAppearance;
  /** Côté(s) affichant la forme d'extrémité. @default "both" */
  side?: DropIndicatorSide;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Composant

/**
 * DropIndicator — Comète Design System
 *
 * DropIndicator montre où l’élément sera déposé pendant un glisser-déposer. Il n’apparaît que
 * pendant le geste.
 *
 * Pour séparer deux groupes de contenu au repos, utiliser Divider.
 *
 * ```tsx
 * import { DropIndicator } from "@aexae/comete-design-system";
 *
 * <DropIndicator />
 * <DropIndicator appearance="angle" side="start" />
 * ```
 *
 * @keywords indicateur de dépôt, drop indicator, glisser-déposer, drag and drop, insertion, réordonner, cible
 */
export function DropIndicator({
  orientation = "horizontal",
  appearance = "round",
  side = "both",
  className,
  style,
}: DropIndicatorProps): ReactElement {
  const classNames = [
    styles.dropIndicator,
    orientation === "vertical" ? styles.vertical : undefined,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const capClass = appearance === "round" ? styles.circle : styles.angle;
  const showStart = side === "start" || side === "both";
  const showEnd = side === "end" || side === "both";

  return (
    // REASON: indicateur temporaire, purement visuel. Un role separator l’annoncerait comme une
    // séparation fixe du contenu. L’annonce du déplacement est portée par la liste.
    <div className={classNames} aria-hidden="true" data-orientation={orientation} style={style}>
      {showStart && <div className={capClass} />}
      <div className={styles.line} />
      {showEnd && <div className={capClass} />}
    </div>
  );
}

DropIndicator.displayName = "DropIndicator";
