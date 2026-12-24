// ListView — Comète Design System
// Liste interactive sur la `GridList` de React Aria : sélection simple ou multiple (cases à
// cocher), navigation aux flèches avec un seul arrêt de tabulation, action ou lien par ligne.
// Reprend les styles et les sous-composants de ligne de `List` (`ListItemIcon`, `ListItemAvatar`,
// `ListItemText`, `ListItemTrailing`).
import type { CSSProperties, ReactElement, ReactNode } from "react";
import {
  GridList as AriaGridList,
  GridListItem as AriaGridListItem,
  type GridListItemProps as AriaGridListItemProps,
  type GridListProps as AriaGridListProps,
} from "react-aria-components";
import { Checkbox } from "../Checkbox/index.js";
import { List } from "../List/index.js";
import listStyles from "../List/List.module.css";
import { DataStateMessage } from "../_states/DataStateMessage.js";
import styles from "./ListView.module.css";

export interface ListViewProps<T extends object> extends Omit<
  AriaGridListProps<T>,
  "className" | "style" | "children" | "layout" | "renderEmptyState"
> {
  /** Lignes : des `ListViewItem`, ou une fonction de rendu avec `items`. */
  children: ReactNode | ((item: T) => ReactElement);
  /** Réduit la marge verticale des lignes, comme `List isDense`. @default false */
  isDense?: boolean;
  /** Filet fin entre les lignes, décalé à l’aplomb du texte, comme `List hasDividers`. @default false */
  hasDividers?: boolean;
  /** Bordure et coins arrondis, pour une liste autonome. @default false */
  isBordered?: boolean;
  /** Affiche des lignes squelettes à la place du contenu, annoncées une seule fois. */
  isLoading?: boolean;
  /** Nombre de lignes squelettes quand `isLoading`. @default 4 */
  skeletonItems?: number;
  /** Titre de l’état vide, affiché quand la liste n’a aucune ligne. */
  emptyTitle?: string;
  /** Description de l’état vide. */
  emptyDescription?: string;
  /** Remplace entièrement le contenu de l’état vide. */
  emptyState?: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

export interface ListViewItemProps extends Omit<
  AriaGridListItemProps,
  "className" | "style" | "children"
> {
  /**
   * Contenu de la ligne : `ListItemIcon` ou `ListItemAvatar`, `ListItemText`, `ListItemTrailing`.
   * Pas d’élément interactif : la ligne entière est l’action.
   */
  children: ReactNode;
  /** Annule la marge horizontale de la ligne, comme `ListItemButton isFlush`. @default false */
  isFlush?: boolean;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

/**
 * ListView — Comète Design System
 *
 * ListView fait choisir une ou plusieurs lignes d’une liste et se parcourt aux flèches, comme une
 * liste d’agents à affecter.
 *
 * Pour une liste à lire ou des liens de navigation, utiliser List. Pour comparer des colonnes, utiliser Table.
 *
 * Construite sur la `GridList` de React Aria (`role="grid"`) : un seul arrêt de tabulation, les
 * flèches passent d’une ligne à l’autre, Espace coche, Entrée déclenche `onAction` ou suit `href`.
 * En sélection multiple avec `selectionBehavior="toggle"` (par défaut), chaque ligne affiche une
 * case à cocher.
 *
 * ```tsx
 * <ListView aria-label="Agents" selectionMode="multiple" onSelectionChange={setSelected}>
 *   <ListViewItem id="marie" textValue="Marie Dupont">
 *     <ListItemText primary="Marie Dupont" secondary="MAT-0142" />
 *   </ListViewItem>
 * </ListView>
 * ```
 *
 * @keywords liste sélectionnable, listview, list view, sélection, sélection multiple, cases à cocher, grid list, choisir, multiselect
 */
export function ListView<T extends object>({
  children,
  isDense = false,
  hasDividers = false,
  isBordered = false,
  isLoading = false,
  skeletonItems = 4,
  emptyTitle,
  emptyDescription,
  emptyState,
  className,
  style,
  ...ariaProps
}: ListViewProps<T>): ReactElement {
  if (isLoading) {
    return (
      <List
        aria-label={ariaProps["aria-label"]}
        aria-labelledby={ariaProps["aria-labelledby"]}
        isLoading
        skeletonItems={skeletonItems}
        isDense={isDense}
        isBordered={isBordered}
        className={className}
        style={style}
      />
    );
  }
  return (
    <AriaGridList
      {...ariaProps}
      className={[listStyles.list, styles.listView, className].filter(Boolean).join(" ")}
      style={style}
      data-dense={isDense || undefined}
      data-bordered={isBordered || undefined}
      data-dividers={hasDividers || undefined}
      renderEmptyState={() => (
        <div className={listStyles.stateItem}>
          {emptyState ?? (
            <DataStateMessage kind="empty" title={emptyTitle} description={emptyDescription} />
          )}
        </div>
      )}
    >
      {children}
    </AriaGridList>
  );
}

/**
 * ListViewItem — une ligne de `ListView`. Avec `href`, la ligne est un lien. En sélection
 * multiple, la case à cocher s’ajoute d’elle-même en tête de ligne.
 */
export function ListViewItem({
  children,
  isFlush = false,
  className,
  style,
  ...ariaProps
}: ListViewItemProps): ReactElement {
  return (
    <AriaGridListItem
      {...ariaProps}
      className={[
        listStyles.item,
        listStyles.itemButton,
        styles.row,
        isFlush && listStyles.itemFlush,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {({ selectionMode, selectionBehavior }) => (
        <>
          {selectionMode === "multiple" && selectionBehavior === "toggle" && (
            <span className={styles.selection}>
              <Checkbox slot="selection" />
            </span>
          )}
          {children}
        </>
      )}
    </AriaGridListItem>
  );
}
