// IconTile — Comète Design System
// Icône sur une tuile colorée, de forme et de taille configurables.
import type { ReactElement } from "react";
import type { IconName } from "@aexae/comete-icons";
import { Icon } from "../Icon";
import styles from "./IconTile.module.css";

// -----------------------------------------------------------------------
// Types publics

export type IconTileAppearance =
  | "neutral"
  | "comete"
  | "brand"
  | "information"
  | "success"
  | "warning"
  | "critical"
  | "accentPurple"
  | "accentTeal"
  | "accentTurquoise"
  | "accentMagenta"
  | "accentBlueGrey";

export type IconTileSize = "xsmall" | "small" | "medium" | "large";

export type IconTileShape = "square" | "circle";

export interface IconTileProps {
  /** Icône à afficher. */
  icon: IconName;
  /** Apparence colorée. @default "neutral" */
  appearance?: IconTileAppearance;
  /** Taille de la tuile : 24, 32, 40 ou 48 px, icône de 16, 20, 24 ou 28 px. @default "small" */
  size?: IconTileSize;
  /** Forme de la tuile. @default "square" */
  shape?: IconTileShape;
  /**
   * Nom accessible, quand la tuile porte seule le sens. Sans lui, la tuile est décorative et
   * masquée aux lecteurs d’écran : le libellé voisin porte le sens.
   */
  label?: string;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Composant

/**
 * IconTile — Comète Design System
 *
 * IconTile représente une catégorie ou une fonctionnalité par une icône sur une tuile colorée.
 *
 * Pour une icône dans un texte ou un bouton, utiliser Icon. Pour une personne, utiliser Avatar.
 *
 * ```tsx
 * import { IconTile } from "@aexae/comete-design-system";
 *
 * <IconTile icon="CalendarMonth" appearance="information" />
 * <IconTile icon="Warning" appearance="critical" shape="circle" size="large" />
 * ```
 *
 * @keywords icon tile, tuile, pastille, icône, pictogramme, catégorie, fonctionnalité, app icon, badge icône
 */
export function IconTile({
  icon,
  appearance = "neutral",
  size = "small",
  shape = "square",
  label,
  className,
  style,
}: IconTileProps): ReactElement {
  const classNames = [styles.iconTile, styles[size], styles[shape], styles[appearance], className]
    .filter(Boolean)
    .join(" ");

  return (
    <span
      className={classNames}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={style}
    >
      {/* Taille et couleur de l’icône posées par le module CSS, depuis les tokens icon-tile. */}
      <Icon icon={icon} spacing="none" />
    </span>
  );
}
