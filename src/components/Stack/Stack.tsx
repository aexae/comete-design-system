// Stack — Comète Design System
// Primitive de layout : flex container 1D avec gap, alignement et wrap.
import type { CSSProperties, ReactElement, ReactNode } from "react";
import styles from "./Stack.module.css";

// -----------------------------------------------------------------------
// Types publics

/**
 * Espacement entre les enfants, exprimé en suffixe du token `--space{N}`.
 * Ex: `"200"` → `var(--space200)` (16px).
 */
export type StackGap =
  | "0"
  | "025"
  | "050"
  | "075"
  | "100"
  | "125"
  | "150"
  | "200"
  | "250"
  | "300"
  | "350"
  | "400"
  | "500"
  | "600"
  | "800"
  | "1000"
  | "1200"
  | "1600";

export type StackDirection = "row" | "column";
export type StackAlign = "start" | "center" | "end" | "stretch" | "baseline";
export type StackJustify = "start" | "center" | "end" | "between" | "around" | "evenly";

export interface StackProps {
  /** Direction du flex container. @default "column" */
  direction?: StackDirection;
  /** Espacement entre enfants (token `--space{N}`). @default "0" */
  gap?: StackGap;
  /** Alignement transversal des enfants (align-items). @default "stretch" */
  align?: StackAlign;
  /** Justification principale des enfants (justify-content). @default "start" */
  justify?: StackJustify;
  /** Autoriser le wrap des enfants. @default false */
  wrap?: boolean;
  /** Padding interne (token `--space{N}`). */
  padding?: StackGap;
  /** Étire le stack pour occuper l'espace disponible (flex: 1). @default false */
  grow?: boolean;
  /** Contenu du stack. */
  children: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Composant

/**
 * Stack — Comète Design System
 *
 * Empile des éléments dans une seule direction avec un espacement régulier : contenu d’une carte,
 * champs d’un formulaire, sections. Pas pour des éléments qui passent à la ligne (Cluster) ni une
 * grille (Grid).
 *
 * ```tsx
 * import { Stack } from "@aexae/comete-design-system";
 *
 * // Empilement vertical
 * <Stack gap="200">
 *   <p>Item 1</p>
 *   <p>Item 2</p>
 * </Stack>
 *
 * // Ligne horizontale avec alignement
 * <Stack direction="row" gap="100" align="center" justify="between">
 *   <Title />
 *   <Actions />
 * </Stack>
 * ```
 */
export function Stack({
  direction = "column",
  gap = "0",
  align = "stretch",
  justify = "start",
  wrap = false,
  padding,
  grow = false,
  children,
  className,
  style: styleProp,
}: StackProps): ReactElement {
  const style = {
    "--_stack-gap": `var(--space${gap})`,
    ...(padding !== undefined && { padding: `var(--space${padding})` }),
    ...(grow && { flex: 1, minWidth: 0 }),
    ...styleProp,
  } as CSSProperties;

  const classNames = [
    styles.stack,
    styles[direction],
    styles[`align-${align}`],
    styles[`justify-${justify}`],
    wrap ? styles.wrap : undefined,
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

Stack.displayName = "Stack";
