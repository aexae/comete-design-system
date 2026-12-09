// ButtonGroup — Comète Design System
import type { ReactElement, ReactNode } from "react";
import styles from "./ButtonGroup.module.css";

// -----------------------------------------------------------------------
// Types publics

/** Disposition des boutons : en rangée (`inline`) ou empilés pleine largeur (`column`). */
export type ButtonGroupLayout = "inline" | "column";

export interface ButtonGroupProps {
  /**
   * Libellé accessible du groupe.
   * Recommandé quand plusieurs groupes coexistent dans le même contexte.
   */
  "aria-label"?: string;
  /** Éléments Button à regrouper. */
  children: ReactNode;
  /**
   * Disposition des boutons. `column` les empile sur toute la largeur, pour un écran étroit
   * (sous `tablet`) ou un panneau. L'ordre du DOM ne change pas : l'action principale, placée
   * en dernier, se retrouve en bas.
   * @default "inline"
   */
  layout?: ButtonGroupLayout;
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
 * Aligne 2 à 4 boutons liés d’une même zone : pied de formulaire, barre d’actions, dialogue. Pas
 * pour un choix segmenté (ToggleButtonGroup) ni une longue liste d’actions (Menu).
 *
 * Hiérarchie : action principale en `contained` `brand` à droite, secondaire en `outlined`
 * neutre, tertiaire en `subtle` neutre.
 *
 * ```tsx
 * <ButtonGroup aria-label="Actions">
 *   <Button appearance="subtle">Annuler</Button>
 *   <Button appearance="outlined">Enregistrer en brouillon</Button>
 *   <Button appearance="contained" color="brand">Publier</Button>
 * </ButtonGroup>
 * ```
 *
 * @param aria-label - Libellé accessible du groupe
 * @param children   - Éléments Button
 * @param layout     - `inline` (rangée) ou `column` (pile pleine largeur)
 */
export function ButtonGroup({
  "aria-label": ariaLabel,
  children,
  layout = "inline",
  className,
  style,
}: ButtonGroupProps): ReactElement {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-layout={layout}
      className={[styles.group, layout === "column" && styles.column, className]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {children}
    </div>
  );
}

ButtonGroup.displayName = "ButtonGroup";
