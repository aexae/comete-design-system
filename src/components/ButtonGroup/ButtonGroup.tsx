// ButtonGroup — Comète Design System
import type { ReactElement, ReactNode } from "react";
import styles from "./ButtonGroup.module.css";

// -----------------------------------------------------------------------
// Types publics

export interface ButtonGroupProps {
  /**
   * Libellé accessible du groupe.
   * Recommandé quand plusieurs groupes coexistent dans le même contexte.
   */
  "aria-label"?: string;
  /** Éléments Button à regrouper. */
  children: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Composant

/**
 * ButtonGroup — Comète Design System
 *
 * Aligne 2 ou 3 boutons liés d’une même zone : pied de formulaire, barre d’actions, dialogue. Pas
 * pour un choix segmenté (ToggleButtonGroup) ni une longue liste d’actions (Menu).
 *
 * ```tsx
 * <ButtonGroup aria-label="Actions">
 *   <Button appearance="contained" color="default">Annuler</Button>
 *   <Button appearance="contained" color="comete">Confirmer</Button>
 * </ButtonGroup>
 * ```
 *
 * @param aria-label - Libellé accessible du groupe
 * @param children   - Éléments Button
 */
export function ButtonGroup({
  "aria-label": ariaLabel,
  children,
  className,
  style,
}: ButtonGroupProps): ReactElement {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={[styles.group, className].filter(Boolean).join(" ")}
      style={style}
    >
      {children}
    </div>
  );
}

ButtonGroup.displayName = "ButtonGroup";
