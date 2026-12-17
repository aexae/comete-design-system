// ButtonGroup — Comète Design System
import { Children, type ReactElement, type ReactNode } from "react";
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
   * (sous `tablet`) ou un panneau. Les boutons s'écrivent dans le même ordre pour les deux
   * dispositions, action principale en dernier : en `column`, le groupe les inverse pour la mettre
   * en haut. L'ordre du DOM suit celui de l'écran, la tabulation part donc de l'action principale.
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
 * ButtonGroup aligne de 2 à 4 boutons liés, comme les actions d’un pied de formulaire ou d’un
 * dialogue.
 *
 * Pour un choix segmenté, utiliser ToggleButtonGroup. Pour une longue liste d’actions, utiliser
 * Menu.
 *
 * Hiérarchie : action principale en `contained` `brand` à droite (en haut en `column`),
 * secondaire en `outlined` neutre, tertiaire en `subtle` neutre. Les boutons s'écrivent action
 * principale en dernier, quelle que soit la disposition.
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
 *
 * @keywords groupe de boutons, button group, barre d’actions, pied de formulaire, actions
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
      {layout === "column" ? Children.toArray(children).reverse() : children}
    </div>
  );
}

ButtonGroup.displayName = "ButtonGroup";
