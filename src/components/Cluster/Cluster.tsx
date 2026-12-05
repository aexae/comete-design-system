// Cluster — Comète Design System
// Primitive de layout : flex-wrap horizontal pour groupes d'éléments hétérogènes
// (chips, tags, boutons…) avec gestion séparée des gaps colonne/ligne.
import type { CSSProperties, ReactElement, ReactNode } from "react";
import type { StackGap } from "../Stack/Stack.js";
import styles from "./Cluster.module.css";

// -----------------------------------------------------------------------
// Types publics

export type ClusterAlign = "start" | "center" | "end" | "stretch" | "baseline";
export type ClusterJustify = "start" | "center" | "end" | "between" | "around" | "evenly";

export interface ClusterProps {
  /** Espacement global entre enfants (row et column). @default "100" */
  gap?: StackGap;
  /** Espacement vertical entre les lignes (override `gap`). */
  rowGap?: StackGap;
  /** Espacement horizontal entre colonnes (override `gap`). */
  columnGap?: StackGap;
  /** Alignement transversal des enfants (align-items). @default "center" */
  align?: ClusterAlign;
  /** Justification principale (justify-content). @default "start" */
  justify?: ClusterJustify;
  /** Padding interne (token `--space{N}`). */
  padding?: StackGap;
  /** Étire le cluster pour occuper l'espace disponible (flex: 1). @default false */
  grow?: boolean;
  /** Contenu du cluster. */
  children: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Composant

/**
 * Cluster — Comète Design System
 *
 * Aligne des éléments en ligne avec retour à la ligne automatique : tags, filtres, actions en
 * nombre variable. Pas pour un empilement sur une seule ligne ou colonne (Stack) ni une grille en
 * colonnes (Grid).
 *
 * ```tsx
 * import { Cluster } from "@aexae/comete-design-system";
 *
 * <Cluster gap="100" align="center">
 *   <Tag label="React" />
 *   <Tag label="TypeScript" />
 *   <Tag label="CSS Modules" />
 * </Cluster>
 *
 * // Gaps indépendants
 * <Cluster rowGap="200" columnGap="100">
 *   {tags.map(...)}
 * </Cluster>
 * ```
 */
export function Cluster({
  gap = "100",
  rowGap,
  columnGap,
  align = "center",
  justify = "start",
  padding,
  grow = false,
  children,
  className,
  style: styleProp,
}: ClusterProps): ReactElement {
  const style = {
    "--_cluster-row-gap": `var(--space${rowGap ?? gap})`,
    "--_cluster-column-gap": `var(--space${columnGap ?? gap})`,
    ...(padding !== undefined && { padding: `var(--space${padding})` }),
    ...(grow && { flex: 1, minWidth: 0 }),
    ...styleProp,
  } as CSSProperties;

  const classNames = [
    styles.cluster,
    styles[`align-${align}`],
    styles[`justify-${justify}`],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classNames} style={style}>
      {children}
    </div>
  );
}

Cluster.displayName = "Cluster";
