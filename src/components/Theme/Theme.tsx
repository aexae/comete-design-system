// Theme — Comète Design System
// Thème posé sur un bloc, indépendamment de celui de la page.
import type { HTMLAttributes, ReactElement, ReactNode } from "react";
import { ThemeScopeProvider } from "../../contexts/ThemeScopeContext.js";
import type { ThemeMode } from "../../providers/ThemeProvider/ThemeProvider.js";
import styles from "../../styles/themeScope.module.css";

// -----------------------------------------------------------------------
// Types publics

export interface ThemeProps extends HTMLAttributes<HTMLDivElement> {
  /** Thème du bloc, quel que soit celui de la page. */
  mode: ThemeMode;
  /**
   * Peint la surface du thème (`--surface-default`) derrière le bloc.
   * À couper quand le bloc a déjà son propre fond.
   * @default true
   */
  hasBackground?: boolean;
  children?: ReactNode;
}

// -----------------------------------------------------------------------
// Composant

/**
 * Theme — Comète Design System
 *
 * Pose le thème clair ou sombre sur un bloc, quel que soit celui de la page : aperçu côte à côte,
 * encart inversé. Pas pour le thème de toute l’application : utiliser ThemeProvider.
 *
 * Theme — thème un bloc en clair ou en sombre, quel que soit le thème de la page.
 *
 * ```tsx
 * import { Theme } from "@aexae/comete-design-system";
 *
 * <Theme mode="dark">
 *   <Card>Aperçu sombre dans une page claire</Card>
 * </Theme>
 * ```
 *
 * À utiliser à la place d'un `data-theme` écrit à la main. Le composant :
 * - pose `data-theme` sur le bloc, où les tokens redéclarent le sémantique, les
 *   tokens de composant et `color-scheme` ;
 * - rétablit la couleur de texte et, par défaut, la surface du thème ;
 * - transmet le thème par contexte aux calques flottants (Popover, Menu, Select,
 *   ModalDialog, Drawer…), rendus hors du bloc, qui le reprennent.
 *
 * Les `Theme` s'imbriquent : le plus proche gagne. Le thème de la page reste
 * l'affaire de `ThemeProvider`, qui écrit sur `<html>`.
 */
export function Theme({
  mode,
  hasBackground = true,
  className,
  children,
  ...rest
}: ThemeProps): ReactElement {
  const classes = [styles.scope, hasBackground && styles.background, className]
    .filter(Boolean)
    .join(" ");

  return (
    <ThemeScopeProvider mode={mode}>
      <div {...rest} data-theme={mode} className={classes}>
        {children}
      </div>
    </ThemeScopeProvider>
  );
}
