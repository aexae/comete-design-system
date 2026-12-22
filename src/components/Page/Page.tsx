// Page — Comète Design System
// Gabarit de page : wrapper structurel + sous-composants pour le header,
// la toolbar et le body. S'appuie sur le Figma "❖ Page header" et sur la
// décomposition de la vue Page layout (node 4319:15827).
import { createContext, useContext, useEffect, useMemo } from "react";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { Avatar } from "../Avatar/index.js";
import { Button } from "../Button/index.js";
import { Skeleton } from "../Skeleton/index.js";
import { DataStateMessage } from "../_states/DataStateMessage.js";
import styles from "./Page.module.css";

// `process` n'est pas typé ici (build DS avec `types: []`, sans @types/node).
// Déclaration locale minimale ; le bundler du consommateur remplace
// `process.env.NODE_ENV` à la compilation.
declare const process: { env: { NODE_ENV?: string } };

// -----------------------------------------------------------------------
// Types publics

/**
 * Largeur maximale du contenu de la Page.
 * - `full` : toute la largeur, seule la gouttière de base s'applique (écrans de données, tableaux).
 * - `wide` : plafond calé sur `BREAKPOINTS.laptop` (page d'accueil, tableau de bord éditorial).
 * - `medium` : page de détail, assistant en plusieurs étapes.
 * - `narrow` : formulaire, réglages, lecture.
 */
export type PageContentWidth = "full" | "wide" | "medium" | "narrow";

export interface PageProps {
  /** Sections de la page (typiquement Page.Bar / Page.Toolbar / Page.Body). */
  children: ReactNode;
  /**
   * Largeur maximale du contenu. Le plafond élargit la gouttière (`--page-gutter`) au lieu de
   * contraindre les sections : Bar, Toolbar et Body restent alignés, les fonds restent pleine
   * largeur et `Bleed isFull` sort toujours jusqu'au bord de la Page.
   * @default "full"
   */
  contentWidth?: PageContentWidth;
  /**
   * Actions globales portées par le layout et injectées dans le `trailing` de
   * chaque `Page.Bar` : notifications, réglages, avatar. Définies **une seule
   * fois** au niveau du gabarit — les pages n'ont pas à les répéter. Trois états :
   *
   * - **omise** → trio de démo par défaut (Notifications, Réglages, Avatar
   *   placeholder) + un `console.warn` en développement, car aucune action
   *   réelle n'est branchée ;
   * - **`null`** → aucune action globale ;
   * - **`ReactNode`** → les actions de l'app (vrais handlers, avatar réel).
   */
  globalActions?: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Style inline additionnel. */
  style?: CSSProperties;
}

/**
 * Variante d'affichage de la `Page.Bar`.
 * - `large` — titre proéminent (32px), pour desktop/tablette.
 * - `compact` — barre de 56px épinglée en haut (sticky), titre tronqué.
 *
 * Omise, la variante est **responsive** : compact sous `BREAKPOINTS.tablet`, large au-dessus.
 * Les écrans consommateurs ne devraient normalement pas la forcer.
 */
export type PageBarSize = "large" | "compact";

export interface PageBarProps {
  /**
   * Titre principal de la page (rendu dans un `<h1>`).
   * Peut être un string ou du JSX pour des titres composés.
   */
  title: ReactNode;
  /**
   * Sous-titre optionnel, affiché sous le titre en texte secondaire et tronqué
   * sur une ligne. Contexte de la page : site actif, entité, utilisateur connecté…
   * Omis, la barre garde sa structure et sa hauteur d'origine.
   */
  subtitle?: ReactNode;
  /**
   * Zone unique à gauche du titre. Une seule affordance de navigation à la
   * fois (jamais deux) :
   * - **page racine** → bouton `Menu` (web sous `BREAKPOINTS.laptop` : ouvre la SideNav dans un `Drawer`) ;
   * - **page de détail** → bouton retour, qui *remplace* le bouton `Menu`.
   *
   * La visibilité du bouton `Menu` est **pilotée par l'app** : elle ne le rend que
   * lorsque la nav passe en `Drawer`. Dès `BREAKPOINTS.laptop`, la SideNav est
   * persistante et se réduit par son propre bouton `LeftPanelClose` / `LeftPanelOpen` :
   * pas de bouton d'ouverture ici.
   */
  leading?: ReactNode;
  /**
   * Actions **spécifiques à la page**, ajoutées à droite du titre AVANT le trio
   * global (notifications, réglages, avatar) porté par le layout `Page`. Le plus
   * souvent inutile : les actions globales sont fournies une fois via
   * `Page globalActions`. Reste visible grâce au `flex-shrink: 0`.
   */
  trailing?: ReactNode;
  /**
   * Force la variante d'affichage. Par défaut (omise), la variante est choisie
   * automatiquement selon le breakpoint (compact sous `BREAKPOINTS.tablet`, large à partir de `tablet`).
   */
  size?: PageBarSize;
  /** Classe CSS additionnelle. */
  className?: string;
}

export interface PageToolbarProps {
  /**
   * Champ de recherche de la toolbar (typiquement un `SearchField`). Slot
   * dédié pour que le layout puisse le traiter à part : rendu en tête de la
   * toolbar (avant `start`) et borné en largeur (`page-toolbar.size.search.*`) : il se
   * comprime jusqu'au minimum quand la place manque, sans tronquer son placeholder, et
   * reste sur la même ligne que les actions. Optionnel — sans lui, la toolbar
   * se comporte comme avant.
   */
  search?: ReactNode;
  /**
   * Slot filtres — le déclencheur du panneau de filtres (typiquement un unique
   * bouton « Filtres » ouvrant un popover). Rendu sur la ligne de la toolbar,
   * **entre la recherche et `start`**, pour que recherche + filtres + vues +
   * actions tiennent sur **une seule ligne**. Largeur de contenu (jamais
   * comprimé). Optionnel.
   */
  filters?: ReactNode;
  /**
   * Zone de contrôles à gauche (segment de vues/tabs, compteurs). Les enfants
   * wrap si la largeur est insuffisante.
   */
  start?: ReactNode;
  /**
   * Zone d'actions à droite (boutons primaires, ButtonGroup, menu "…").
   * Repoussée via `margin-left: auto` tant que les deux zones tiennent
   * sur une ligne.
   */
  end?: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
}

export interface PageBodyProps {
  /** Contenu principal de la page. */
  children?: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /**
   * Affiche un squelette de contenu (skeleton) à la place des enfants.
   * Priorité : `error` > `isLoading` > `isEmpty` > `children`.
   */
  isLoading?: boolean;
  /** Affiche l'état vide (aucune donnée) à la place des enfants. */
  isEmpty?: boolean;
  /**
   * État d'erreur. Falsy = pas d'erreur ; `true` = message générique ;
   * une chaîne = message d'erreur personnalisé.
   */
  error?: boolean | string;
  /** Callback "Réessayer" — affiche un bouton dans l'état d'erreur. */
  onRetry?: () => void;
  /** Titre de l'état vide (sinon libellé par défaut). */
  emptyTitle?: string;
  /** Description de l'état vide (sinon libellé par défaut). */
  emptyDescription?: string;
  /** Slot pour remplacer entièrement le contenu de l'état vide. */
  emptyState?: ReactNode;
  /** Slot pour remplacer entièrement le contenu de l'état d'erreur. */
  errorState?: ReactNode;
}

// -----------------------------------------------------------------------
// Actions globales (portées par le layout)

/**
 * Trio d'actions globales par défaut : notifications, réglages, avatar.
 * Placeholder — une app branche ses vraies actions via `Page globalActions`.
 */
function DefaultGlobalActions(): ReactElement {
  return (
    <>
      <Button appearance="subtle" iconBefore="Notifications" aria-label="Notifications" />
      <Button appearance="subtle" iconBefore="Settings" aria-label="Réglages" />
      <Avatar size="medium" initials="AC" />
    </>
  );
}

interface PageContextValue {
  /** Actions globales à injecter dans le `trailing` de `Page.Bar`. */
  globalActions: ReactNode;
}

// Défaut hors <Page> : aucune action globale — c'est le layout `Page` qui les
// porte. Une `Page.Bar` seule (sans `Page`) n'affiche donc pas le trio.
const PageContext = createContext<PageContextValue>({
  globalActions: null,
});

// -----------------------------------------------------------------------
// Composant principal

const CONTENT_WIDTH_CLASS: Record<PageContentWidth, string | undefined> = {
  full: undefined,
  wide: styles.contentWide,
  medium: styles.contentMedium,
  narrow: styles.contentNarrow,
};

/**
 * Page — Comète Design System
 *
 * Squelette d’un écran d’application : barre de page, barre d’outils facultative et corps. Pour
 * toutes les pages, avec une largeur de contenu commune. Pas pour un bloc à l’intérieur d’une
 * page : utiliser Stack ou Grid.
 *
 * Le layout **porte lui-même les actions globales** (notifications, réglages,
 * avatar) : définies une seule fois via `globalActions`, elles sont injectées
 * dans le `trailing` de chaque `Page.Bar`. Les pages n'ont pas à les répéter.
 *
 * ```tsx
 * import { Page, Button } from "@aexae/comete-design-system";
 *
 * // Les actions globales sont portées par le layout, une seule fois.
 * <Page globalActions={<AppGlobalActions />}>
 *   <Page.Bar title="Agents" />
 *   <Page.Toolbar
 *     start={<><SearchField /><Button>Filtres</Button></>}
 *     end={<Button appearance="contained" color="comete">Nouvel agent</Button>}
 *   />
 *   <Page.Body>
 *     {/* Liste, tableau, formulaire… *\/}
 *   </Page.Body>
 * </Page>
 * ```
 */
export function Page({
  children,
  contentWidth = "full",
  globalActions,
  className,
  style,
}: PageProps): ReactElement {
  const classNames = [styles.page, CONTENT_WIDTH_CLASS[contentWidth], className]
    .filter(Boolean)
    .join(" ");
  const contextValue = useMemo<PageContextValue>(
    () => ({
      globalActions: globalActions === undefined ? <DefaultGlobalActions /> : globalActions,
    }),
    [globalActions]
  );
  // En dev uniquement : prévenir une fois par montage que le placeholder de démo
  // est affiché faute de prop `globalActions`.
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && globalActions === undefined) {
      // eslint-disable-next-line no-console
      console.warn(
        "Page : aucune prop globalActions fournie — le placeholder de démo est " +
          "affiché. Passez globalActions={<VosActions />} ou globalActions={null} " +
          "pour le désactiver."
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <PageContext.Provider value={contextValue}>
      <div className={classNames} style={style}>
        {children}
      </div>
    </PageContext.Provider>
  );
}

Page.displayName = "Page";

// -----------------------------------------------------------------------
// Page.Bar

/**
 * Page.Bar — barre de page unifiée (titre + navigation + actions globales).
 *
 * Trois zones : `leading` (une seule affordance nav — ouverture de la nav `Menu` OU retour),
 * `title` (obligatoire, rendu en `<h1>`, suivi d'un `subtitle` optionnel) et un `trailing` où le layout `Page`
 * injecte les actions globales (notifications, réglages, avatar) ; la page peut
 * y ajouter des actions spécifiques via `trailing`.
 *
 * Le titre est **responsive** selon la largeur de la Page (via `@container`),
 * sans que le consommateur ne passe `size` : `compact` (barre 56px épinglée,
 * titre tronqué) sous `BREAKPOINTS.tablet`, `large` (titre 32px) au-dessus. `size` permet de
 * forcer une variante si besoin.
 *
 * ```tsx
 * // Le trio (notifications, réglages, avatar) est injecté par le layout Page.
 * <Page>
 *   <Page.Bar title="Accueil" />
 *   <Page.Toolbar start={<SearchField />} end={<Button color="comete">Nouveau</Button>} />
 *   <Page.Body>…</Page.Body>
 * </Page>
 * ```
 */
function PageBar({
  title,
  subtitle,
  leading,
  trailing,
  size,
  className,
}: PageBarProps): ReactElement {
  const { globalActions } = useContext(PageContext);
  const sizeClass =
    size === "large" ? styles.large : size === "compact" ? styles.compact : undefined;
  const classNames = [styles.bar, sizeClass, className].filter(Boolean).join(" ");
  // Le layout porte les actions globales : le `trailing` de la page (extras
  // spécifiques) est rendu AVANT le trio global.
  const hasTrailing = trailing !== undefined || globalActions != null;
  return (
    <header className={classNames}>
      {leading !== undefined && <div className={styles.leading}>{leading}</div>}
      {subtitle !== undefined ? (
        <div className={styles.barHeading}>
          <h1 className={styles.barTitle}>{title}</h1>
          <p className={styles.barSubtitle}>{subtitle}</p>
        </div>
      ) : (
        <h1 className={styles.barTitle}>{title}</h1>
      )}
      {hasTrailing && (
        <div className={styles.trailing}>
          {trailing}
          {globalActions}
        </div>
      )}
    </header>
  );
}

PageBar.displayName = "Page.Bar";

// -----------------------------------------------------------------------
// Page.Toolbar

/**
 * Page.Toolbar — ligne d'outils de page (recherche, filtres, actions).
 * `start` est poussé à gauche, `end` aligné à droite.
 */
/**
 * Page.Toolbar — barre d'outils sous l'en-tête. Trois slots : `search`
 * (champ de recherche, traité à part par le layout), `start` (filtres,
 * contrôles) et `end` (actions, poussées à droite).
 *
 * Sur une seule ligne à toutes les largeurs : recherche puis `start` à
 * gauche, `end` à droite. Sous `BREAKPOINTS.tablet` (container `page`), les boutons
 * `collapseLabel` passent en icône seule et la recherche se comprime jusqu'à
 * son plancher (`page-toolbar.size.search.min-width`, placeholder préservé) — sans jamais descendre sur une
 * seconde rangée.
 */
function PageToolbar({ search, filters, start, end, className }: PageToolbarProps): ReactElement {
  const classNames = [styles.toolbar, className].filter(Boolean).join(" ");
  return (
    <div className={classNames}>
      {search !== undefined && <div className={styles.toolbarSearch}>{search}</div>}
      {filters !== undefined && <div className={styles.toolbarFilters}>{filters}</div>}
      {start !== undefined && <div className={styles.toolbarStart}>{start}</div>}
      {end !== undefined && <div className={styles.toolbarEnd}>{end}</div>}
    </div>
  );
}

PageToolbar.displayName = "Page.Toolbar";

// -----------------------------------------------------------------------
// Page.Body

/**
 * Page.Body — contenu principal de la page. Occupe tout l'espace vertical
 * restant et devient scrollable si nécessaire.
 */
function PageBody({
  children,
  className,
  isLoading = false,
  isEmpty = false,
  error = false,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyState,
  errorState,
}: PageBodyProps): ReactElement {
  const classNames = [styles.body, className].filter(Boolean).join(" ");

  // Priorité : erreur > chargement > vide > contenu.
  let content: ReactNode;
  if (error) {
    content = (
      <div className={styles.bodyState}>
        {errorState ?? (
          <DataStateMessage
            kind="error"
            description={typeof error === "string" ? error : undefined}
            onRetry={onRetry}
          />
        )}
      </div>
    );
  } else if (isLoading) {
    content = (
      <div className={styles.bodySkeleton} role="status" aria-label="Chargement…">
        <Skeleton height={28} width={240} radius={4} aria-label="" />
        <Skeleton height={180} radius={8} aria-label="" />
        <Skeleton height={180} radius={8} aria-label="" />
      </div>
    );
  } else if (isEmpty) {
    content = (
      <div className={styles.bodyState}>
        {emptyState ?? (
          <DataStateMessage kind="empty" title={emptyTitle} description={emptyDescription} />
        )}
      </div>
    );
  } else {
    content = children;
  }

  return <main className={classNames}>{content}</main>;
}

PageBody.displayName = "Page.Body";

Page.Bar = PageBar;
Page.Toolbar = PageToolbar;
Page.Body = PageBody;
