// ThemeScopeContext — Comète Design System
// Propage le thème et la marque du bloc le plus proche (`Theme`, `BrandProvider`
// nommé) à tout ce qui se rend HORS de ce bloc : les calques flottants.
//
// REASON: un Popover ou un ModalDialog est rendu dans `<body>`, hors du bloc qui
// l'ouvre. Le CSS ne peut pas le rattacher à ce bloc : il prendrait le thème de la
// page. Le contexte React, lui, traverse les portails. Chaque calque relit donc ici
// le thème de son bloc et le repose en attribut sur sa racine. C'est le mécanisme
// de Radix Themes, Spectrum, Atlassian et Fluent.
import { createContext, useContext, useMemo } from "react";
import type { ReactElement, ReactNode } from "react";
import type { ThemeMode } from "../providers/ThemeProvider/ThemeProvider.js";
import styles from "../styles/themeScope.module.css";

// -----------------------------------------------------------------------
// Types publics

/** Thème et marque du bloc le plus proche. Vide quand la page décide seule. */
export interface ThemeScope {
  /** Thème du `Theme` le plus proche. `undefined` : celui de la page (`<html>`). */
  mode?: ThemeMode;
  /** Nom du `BrandProvider` nommé le plus proche. `undefined` : marque de la page. */
  brand?: string;
}

/** Attributs et classe à poser sur la racine d'un élément rendu hors du bloc. */
export interface ThemeScopeProps {
  /** Attributs `data-theme` et `data-brand`, absents quand la page décide seule. */
  attributes: { "data-theme"?: ThemeMode; "data-brand"?: string };
  /** Classe qui rétablit la couleur de texte du thème, ou `undefined`. */
  className: string | undefined;
}

// -----------------------------------------------------------------------
// Context

const EMPTY_SCOPE: ThemeScope = {};

const ThemeScopeContext = createContext<ThemeScope>(EMPTY_SCOPE);

// -----------------------------------------------------------------------
// Provider

export interface ThemeScopeProviderProps extends ThemeScope {
  children: ReactNode;
}

/**
 * Déclare le thème ou la marque d'un bloc. Une valeur absente est héritée du
 * bloc parent : un `Theme` dans un `BrandProvider` garde la marque.
 *
 * Interne au DS : les applications passent par `Theme` et `BrandProvider`.
 */
export function ThemeScopeProvider({
  mode,
  brand,
  children,
}: ThemeScopeProviderProps): ReactElement {
  const parent = useContext(ThemeScopeContext);
  const resolvedMode = mode ?? parent.mode;
  const resolvedBrand = brand ?? parent.brand;
  const value = useMemo<ThemeScope>(
    () => ({
      ...(resolvedMode ? { mode: resolvedMode } : {}),
      ...(resolvedBrand ? { brand: resolvedBrand } : {}),
    }),
    [resolvedMode, resolvedBrand]
  );

  return <ThemeScopeContext.Provider value={value}>{children}</ThemeScopeContext.Provider>;
}

// -----------------------------------------------------------------------
// Hooks

/**
 * Thème et marque du bloc le plus proche.
 *
 * ```tsx
 * const { mode } = useThemeScope(); // "dark" dans un <Theme mode="dark">
 * ```
 *
 * `mode` vaut `undefined` hors de tout `Theme` : c'est alors `<html>` qui décide
 * (voir `useTheme`).
 */
export function useThemeScope(): ThemeScope {
  return useContext(ThemeScopeContext);
}

/**
 * Attributs et classe à poser sur la racine d'un élément rendu en portail, pour
 * qu'il reprenne le thème et la marque du bloc qui l'ouvre.
 *
 * ```tsx
 * const scope = useThemeScopeProps();
 * <AriaPopover {...scope.attributes} className={[styles.popover, scope.className].join(" ")} />
 * ```
 *
 * Hors de tout bloc, ne pose rien : le calque hérite de la page.
 */
export function useThemeScopeProps(): ThemeScopeProps {
  const { mode, brand } = useContext(ThemeScopeContext);

  return useMemo<ThemeScopeProps>(
    () => ({
      attributes: {
        ...(mode ? { "data-theme": mode } : {}),
        ...(brand ? { "data-brand": brand } : {}),
      },
      className: mode ? styles.scope : undefined,
    }),
    [mode, brand]
  );
}
