// ThemeScopeContext — Comète Design System
// Propage le thème et la marque du bloc le plus proche (`Theme`, `BrandProvider`
// nommé) à tout ce qui se rend HORS de ce bloc : les calques flottants.
//
// REASON: un Popover ou un ModalDialog est rendu dans `<body>`, hors du bloc qui
// l'ouvre. Le CSS ne peut pas le rattacher à ce bloc : il prendrait le thème de la
// page. Le contexte React, lui, traverse les portails. Chaque calque relit donc ici
// le thème de son bloc et le repose en attribut sur sa racine. C'est le mécanisme
// de Radix Themes, Spectrum, Atlassian et Fluent.
import { createContext, useContext, useEffect, useMemo } from "react";
import type { ReactElement, ReactNode, RefObject } from "react";
import type { ThemeMode } from "../providers/ThemeProvider/ThemeProvider.js";
import styles from "../styles/themeScope.module.css";

// `process` n'est pas typé ici (le DS build avec `types: []`, sans @types/node).
// Le bundler du consommateur remplace `process.env.NODE_ENV` à la compilation.
declare const process: { env: { NODE_ENV?: string } };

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

// -----------------------------------------------------------------------
// Avertissement de développement

/** Déclencheurs déjà signalés : un seul message par élément. */
const warnedTriggers = new WeakSet<Element>();

/**
 * Thème posé à la main qui échappe au contexte : valeur du `data-theme` le plus proche
 * du déclencheur quand elle diffère du thème transmis par `Theme`. `undefined` sinon.
 *
 * `<html>` est ignoré : c'est le thème de la page, que le calque hérite par le CSS.
 */
export function findUnscopedTheme(
  trigger: Element | null | undefined,
  mode: ThemeMode | undefined
): string | undefined {
  const themed = trigger?.closest("[data-theme]");
  if (!themed || themed === themed.ownerDocument.documentElement) return undefined;
  const written = themed.getAttribute("data-theme") ?? "";
  return written === mode ? undefined : written;
}

/**
 * En développement, signale un calque ouvert depuis un élément thémé par un attribut
 * `data-theme` écrit à la main. Le calque est rendu hors de cet élément et ne lit que le
 * contexte de `Theme` : il prendrait un autre thème que son déclencheur, sans erreur.
 *
 * Sans effet en production.
 */
export function useThemeScopeWarning(
  triggerRef: RefObject<Element | null> | undefined,
  component: string
): void {
  const { mode } = useContext(ThemeScopeContext);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const trigger = triggerRef?.current;
    if (!trigger || warnedTriggers.has(trigger)) return;
    const written = findUnscopedTheme(trigger, mode);
    if (written === undefined) return;
    warnedTriggers.add(trigger);
    // eslint-disable-next-line no-console -- avertissement de développement, retiré en production
    console.warn(
      `[Comète] ${component} est ouvert depuis un élément thémé par data-theme="${written}" écrit à la main. ` +
        `Rendu hors de cet élément, le calque ne voit pas ce thème et prend ${
          mode ? `"${mode}"` : "celui de la page"
        }. Remplacer l'attribut par <Theme mode="${written}">.`
    );
  });
}
