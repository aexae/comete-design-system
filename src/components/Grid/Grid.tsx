// Grid — Comète Design System
// Primitive de layout : grille CSS responsive (12 colonnes par défaut)
// avec valeurs par breakpoint mobile / tablet / laptop.
import type { CSSProperties, ReactElement, ReactNode } from "react";
import type { StackGap } from "../Stack/Stack.js";
import styles from "./Grid.module.css";

// -----------------------------------------------------------------------
// Types publics

/**
 * Valeur responsive — scalaire (appliqué à tous les breakpoints) ou objet
 * par breakpoint. Les valeurs omises héritent du breakpoint inférieur.
 *
 * Breakpoints :
 * - `mobile` — par défaut (sous `BREAKPOINTS.tablet`)
 * - `tablet` — à partir de `BREAKPOINTS.tablet`
 * - `laptop` — à partir de `BREAKPOINTS.laptop`
 */
export type GridResponsive<T> =
  | T
  | {
      mobile?: T;
      tablet?: T;
      laptop?: T;
    };

export interface GridProps {
  /** Nombre de colonnes. @default 12 */
  columns?: GridResponsive<number>;
  /** Espacement global entre cellules (row et column). @default "0" */
  gap?: StackGap;
  /** Espacement vertical entre lignes (override `gap`). */
  rowGap?: StackGap;
  /** Espacement horizontal entre colonnes (override `gap`). */
  columnGap?: StackGap;
  /** Contenu de la grille. */
  children: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

export interface GridColProps {
  /** Nombre de colonnes occupées. @default 1 */
  span?: GridResponsive<number>;
  /** Colonne de départ (1-indexée). */
  start?: GridResponsive<number>;
  /** Contenu de la cellule. */
  children: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Helpers

function isResponsiveObject<T>(
  value: GridResponsive<T> | undefined
): value is { mobile?: T; tablet?: T; laptop?: T } {
  return typeof value === "object" && value !== null;
}

function responsiveVars(prefix: string, value: GridResponsive<number> | undefined): CSSProperties {
  if (value === undefined) return {};
  const vars: Record<string, string | number> = {};
  if (isResponsiveObject(value)) {
    if (value.mobile !== undefined) vars[`--_${prefix}-mobile`] = value.mobile;
    if (value.tablet !== undefined) vars[`--_${prefix}-tablet`] = value.tablet;
    if (value.laptop !== undefined) vars[`--_${prefix}-laptop`] = value.laptop;
  } else {
    vars[`--_${prefix}-mobile`] = value;
  }
  return vars;
}

// -----------------------------------------------------------------------
// Grid

/**
 * Grid — Comète Design System
 *
 * Grille de colonnes responsive : tableaux de bord, galeries de cartes, formulaires en colonnes.
 * Pas pour un empilement dans une seule direction (Stack) ni des éléments de tailles variées qui
 * passent à la ligne (Cluster).
 *
 * ```tsx
 * import { Grid } from "@aexae/comete-design-system";
 *
 * // 12 colonnes par défaut, gap standard
 * <Grid gap="200">
 *   <Grid.Col span={6}>Gauche</Grid.Col>
 *   <Grid.Col span={6}>Droite</Grid.Col>
 * </Grid>
 *
 * // Nombre de colonnes responsive
 * <Grid columns={{ mobile: 1, tablet: 2, laptop: 4 }} gap="300">
 *   {items.map(...)}
 * </Grid>
 * ```
 */
export function Grid({
  columns = 12,
  gap = "0",
  rowGap,
  columnGap,
  children,
  className,
  style: styleProp,
}: GridProps): ReactElement {
  const style = {
    ...responsiveVars("grid-cols", columns),
    "--_grid-row-gap": `var(--space${rowGap ?? gap})`,
    "--_grid-column-gap": `var(--space${columnGap ?? gap})`,
    ...styleProp,
  } as CSSProperties;

  const classNames = [styles.grid, className].filter(Boolean).join(" ");

  return (
    <div className={classNames} style={style}>
      {children}
    </div>
  );
}

Grid.displayName = "Grid";

// -----------------------------------------------------------------------
// Grid.Col

/**
 * Grid.Col — cellule d'une `<Grid>`. Occupe `span` colonnes et peut démarrer
 * à une colonne précise via `start`. Les deux props acceptent une valeur
 * responsive (scalaire ou `{ mobile, tablet, laptop }`).
 */
function GridCol({
  span = 1,
  start,
  children,
  className,
  style: styleProp,
}: GridColProps): ReactElement {
  const style = {
    ...responsiveVars("col-span", span),
    ...responsiveVars("col-start", start),
    ...styleProp,
  };

  const hasStart = start !== undefined;
  const classNames = [styles.col, hasStart ? styles.hasStart : undefined, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classNames} style={style}>
      {children}
    </div>
  );
}

GridCol.displayName = "Grid.Col";

Grid.Col = GridCol;
