// Badge — indicateur visuel compact (statut, compteur, étiquette)
import type { ReactElement } from "react";
import styles from "./Badge.module.css";

// -----------------------------------------------------------------------
// Types publics

/** Apparence colorée du badge. */
export type BadgeAppearance =
  | "neutral"
  | "information"
  | "information-inverted"
  | "critical"
  | "success"
  | "warning"
  | "accentPurple"
  | "accentTeal"
  | "accentTurquoise"
  | "accentMagenta"
  | "accentBlueGrey";

/**
 * Niveau d'importance du badge.
 * - `high`   : fond saturé, texte de la paire du fond (blanc, ou encre sur warning et turquoise)
 * - `medium` : fond subtil, texte coloré sémantique
 * - `low`    : pastille sans texte, en couleur d'icône (lisible sur la surface)
 */
export type BadgeImportance = "high" | "medium" | "low";

export interface BadgeProps {
  /** Schéma coloré. @default "neutral" */
  appearance?: BadgeAppearance;
  /** Niveau de contraste et forme. @default "high" */
  importance?: BadgeImportance;
  /** Texte affiché. Ignoré pour `importance="low"`. */
  label?: string;
  /**
   * Ajoute un anneau de la couleur de la surface autour du badge.
   * Utile quand le badge chevauche un avatar ou une icône. Sur une autre surface,
   * le conteneur redéfinit `--badge-cutout-color-surface`.
   * @default false
   */
  cutoutBorder?: boolean;
  /**
   * Estompe le badge. Ne pas le poser quand le conteneur est déjà estompé
   * (l'opacité se multiplierait).
   * @default false
   */
  isDisabled?: boolean;
}

// -----------------------------------------------------------------------
// Composant

/**
 * Badge — Comète Design System
 *
 * Petit indicateur greffé sur un élément : compteur, statut ou pastille de présence. Pour signaler
 * des notifications ou un nombre d’éléments. Pas pour étiqueter un contenu : utiliser Tag.
 *
 * ```tsx
 * // High / Medium — étiquettes avec texte
 * <Badge appearance="critical" importance="high" label="3" />
 * <Badge appearance="information" importance="medium" label="Beta" />
 *
 * // Low — point coloré sans texte
 * <Badge appearance="success" importance="low" />
 *
 * // Cutout border : anneau de la couleur de la surface, pour chevaucher un avatar ou une icône
 * <Badge appearance="warning" importance="high" label="99" cutoutBorder />
 * ```
 *
 * @param appearance   - Schéma coloré
 * @param importance   - Niveau de contraste (high / medium / low)
 * @param label        - Texte affiché (ignoré pour importance="low")
 * @param cutoutBorder - Anneau de séparation de la couleur de la surface
 * @param isDisabled   - État désactivé
 */
export function Badge({
  appearance = "neutral",
  importance = "high",
  label,
  cutoutBorder = false,
  isDisabled = false,
}: BadgeProps): ReactElement {
  return (
    <span
      className={[
        styles.badge,
        styles[importance],
        styles[appearance],
        cutoutBorder ? styles.cutoutBorder : "",
        isDisabled ? styles.disabled : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {importance !== "low" && label}
    </span>
  );
}
