// List — Comète Design System
// Liste verticale composable (style MUI). Le composant `List` est une simple
// coquille `<ul>` ; le contenu réel est porté par les sous-composants
// (`ListItem`, `ListItemButton`, `ListSection`, `ListHead`, `ListItemIcon`,
// `ListItemText`, `ListItemAvatar`, `ListItemSecondaryAction`). Seul
// `ListItemButton` introduit une affordance cliquable (React Aria Button).
import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useId,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  Button as AriaButton,
  Link as AriaLink,
  VisuallyHidden,
  type ButtonProps as AriaButtonProps,
} from "react-aria-components";
import { Badge } from "../Badge/index.js";
import { Skeleton } from "../Skeleton/index.js";
import { DataStateMessage } from "../_states/DataStateMessage.js";
import styles from "./List.module.css";

// -----------------------------------------------------------------------
// Types publics

/**
 * Espacement vertical entre les items (`row-gap`), tokenisé. Sépare les lignes
 * **sans filet** (dividers) — l'air fait la séparation. Distinct de `isDense`
 * qui, lui, joue sur le *padding interne* des items.
 */
export type ListGap = "100" | "150" | "200";

export interface ListProps {
  /**
   * Densité de la liste. `dense` réduit le padding vertical des items —
   * pratique pour des listes denses (paramètres, résultats de recherche).
   * @default false
   */
  isDense?: boolean;
  /**
   * Espacement vertical **entre** les items (`row-gap`, en tokens d'espace).
   * Sépare les lignes sans divider. Orthogonal à `isDense` (padding interne).
   * Omis = items jointifs (comportement historique).
   */
  gap?: ListGap;
  /**
   * Encadre la liste d'une bordure subtle + border-radius. Utile en
   * autonome (paramètres, cards) ; à désactiver quand la List est déjà
   * intégrée dans un container qui porte sa propre bordure (Card, Menu…).
   * @default false
   */
  isBordered?: boolean;
  /**
   * Affiche un **séparateur subtle** (filet fin `--border-neutral-subtlest`) entre chaque item. Le
   * filet est **inset** : il démarre à l'aplomb du texte et ne passe **jamais sous l'icône ni
   * l'avatar de gauche** ; il redevient pleine largeur avant un `ListHead` (séparateur de
   * section). Aucun décalage de la mise en page. Pas de filet après le dernier élément. À préférer à `gap` quand les lignes sont
   * jointives et nombreuses ; `gap` sépare par l'air, sans filet.
   * @default false
   */
  hasDividers?: boolean;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
  /** Enfants : `ListHead`, `ListItem`, `ListItemButton`. */
  children?: ReactNode;
  /** Label accessible de la liste (utile quand il n'y a pas de `ListHead`). */
  "aria-label"?: string;
  /** ID d'un élément qui labellise la liste. */
  "aria-labelledby"?: string;
  /**
   * Affiche des items de chargement (skeleton) à la place du contenu.
   * Priorité : `error` > `isLoading` > `isEmpty` > `children`.
   */
  isLoading?: boolean;
  /** Nombre d'items skeleton affichés quand `isLoading`. @default 4 */
  skeletonItems?: number;
  /** Affiche l'état vide (aucune donnée) à la place du contenu. */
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

export interface ListSectionProps {
  /** Titre de la section, qui nomme aussi la sous-liste pour les lecteurs d'écran. */
  title: ReactNode;
  /** Lignes de la section : `ListItem`, `ListItemButton`. */
  children: ReactNode;
  /** Titre collant pendant le défilement de la section (voir `ListHead`). @default false */
  isSticky?: boolean;
  /** Annule le retrait horizontal du titre (voir `ListHead`). @default false */
  isFlush?: boolean;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

export interface ListHeadProps {
  /** Texte du sous-titre de section. */
  children: ReactNode;
  /**
   * Rend l'en-tête de section **collant** (`position: sticky; top: 0`) dans le
   * plus proche ancêtre scrollable — le titre du groupe reste visible pendant
   * le défilement d'une longue section. **Opt-in** (et non par défaut) : un
   * head collant par défaut s'activerait dans n'importe quel conteneur
   * scrollable parent, souvent à contretemps. Un fond opaque est appliqué pour
   * que les lignes ne transparaissent pas dessous. @default false
   */
  isSticky?: boolean;
  /**
   * Annule le padding **horizontal** du sous-titre (le vertical est conservé).
   * À utiliser quand un conteneur parent définit déjà le retrait horizontal,
   * pour aligner le sous-titre sur la même colonne que des items eux-mêmes
   * mis à plat (`ListItemButton isFlush`). @default false
   */
  isFlush?: boolean;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

export interface ListItemProps {
  /**
   * Marque l'item comme **courant** (état visuel + `aria-current`) : la page, la rubrique ou
   * l'élément affiché à côté. Ce n'est pas une sélection à cocher. N'a aucun effet
   * d'interaction — pour un item cliquable utiliser `ListItemButton`.
   * @default false
   */
  isSelected?: boolean;
  /** Désactive visuellement l'item. @default false */
  isDisabled?: boolean;
  /**
   * Marque l'item comme **non lu** (notification, message, évènement à traiter) :
   * texte principal **et** sous-texte en semibold (600) + pastille (`Badge` information)
   * **après** le contenu, en fin de ligne. L'état est aussi annoncé aux lecteurs d'écran (« Non lu »,
   * masqué visuellement). @default false
   */
  isUnread?: boolean;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
  /** Contenu de l'item (en général : `ListItemIcon`/`ListItemAvatar` +
   *  `ListItemText` + actions à droite). */
  children: ReactNode;
}

export interface ListItemButtonProps extends Omit<
  AriaButtonProps,
  "className" | "style" | "children"
> {
  /**
   * Marque l'item comme **courant** (état visuel + `aria-current`) : `aria-current="page"` avec
   * `href`, `"true"` sinon. Ce n'est pas une sélection à cocher.
   * @default false
   */
  isSelected?: boolean;
  /**
   * URL de destination. L'item est alors un **lien** (`<a>`) et non un bouton : clic du milieu,
   * ouverture dans un nouvel onglet et annonce « lien ». À utiliser pour toute liste de
   * navigation. La navigation côté client passe par le `RouterProvider` de React Aria.
   */
  href?: string;
  /** Cible du lien (avec `href`), comme `_blank`. */
  target?: string;
  /** Relation du lien (avec `href`), comme `noopener noreferrer`. */
  rel?: string;
  /**
   * Marque l'item comme **non lu** : texte principal et sous-texte en semibold (600) +
   * pastille (`Badge` information) après le contenu, en fin de ligne ; annoncé aux lecteurs d'écran
   * (« Non lu », masqué visuellement).
   * @default false
   */
  isUnread?: boolean;
  /**
   * Annule le padding **horizontal** de l'item (le vertical / la cible tactile
   * de 44 px est conservé). À utiliser quand un conteneur parent porte déjà le
   * retrait horizontal, pour ne pas cumuler deux insets. @default false
   */
  isFlush?: boolean;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
  /** Contenu de l'item — typiquement icône + texte. */
  children: ReactNode;
}

export interface ListItemIconProps {
  /** Icône à afficher (typiquement un `<Icon>`). */
  children: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

export interface ListItemTextProps {
  /**
   * Surtitre affiché **au-dessus** du `primary` : petit, capitales, couleur
   * sourde, tronqué sur **une seule ligne**. Réservé à un **type court et
   * énumérable** (« Ronde », « Contrôle d'accès ») — jamais une phrase libre,
   * qu'un surtitre tronquerait de façon illisible.
   */
  overline?: ReactNode;
  /**
   * Texte principal. Si omis, on peut passer le contenu via `children`
   * pour un format libre (paragraphes, badges, etc.).
   */
  primary?: ReactNode;
  /** Texte secondaire (description), affiché plus petit et en couleur sourde. */
  secondary?: ReactNode;
  /**
   * Autorise le texte à passer à la ligne au lieu de tronquer à l'ellipse.
   * Utile pour les listes avec descriptions longues (3-line layout MUI).
   * @default false
   */
  wrap?: boolean;
  /**
   * Borne le `primary` à N lignes puis tronque à l'ellipse
   * (`-webkit-line-clamp`). Distinct de `wrap` (nombre de lignes **illimité**,
   * sans troncature) : `lineClamp={2}` est le compromis pour les **titres
   * longs** — souvent les incidents — qu'une troncature à une seule ligne
   * pénaliserait précisément. Cohérent avec `maxLines` du composant `Text`.
   * Prioritaire sur `wrap` pour le primary.
   */
  lineClamp?: number;
  /** Alternative à `primary` pour un contenu libre. */
  children?: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

export interface ListItemAvatarProps {
  /** Avatar à afficher (typiquement un `<Avatar>`). */
  children: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

export interface ListItemSecondaryActionProps {
  /**
   * Action(s) affichée(s) à droite de l'item (Button, Checkbox, Switch…).
   * Positionnée en absolute pour ne pas dépendre du flex du parent et
   * pour être extraite du contenu cliquable de `ListItemButton`.
   */
  children: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

/**
 * Alignement horizontal des enfants empilés d'un `ListItemTrailing`.
 * - `end` (défaut) — tout calé à droite ;
 * - `start` — calé à gauche : des sous-blocs de longueurs différentes (des
 *   tags, par ex.) démarrent alors à un **bord commun** au lieu de flotter ;
 * - `stretch` — pleine largeur : chaque enfant gère son propre bord
 *   (`align-self` / `justify-content`), p. ex. une heure calée à droite
 *   au-dessus d'un tag calé à gauche.
 */
export type ListItemTrailingAlign = "start" | "end" | "stretch";

export interface ListItemTrailingProps {
  /**
   * Contenu **libre** du bloc de fin de ligne : un `Tag`, une heure, un
   * montant, une `ProgressBar`, un chiffre… ou rien. Ce slot n'est **pas** typé
   * « statut » — une liste Agents n'a aucun statut et doit pouvoir l'utiliser.
   * Il est **facultatif et légitimement vide** (une liste Contacts n'a pas de
   * trailing) : ce n'est pas un oubli.
   */
  children?: ReactNode;
  /** Alignement horizontal des enfants empilés. @default "end" */
  align?: ListItemTrailingAlign;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

// -----------------------------------------------------------------------
// Contexte : les sous-listes de `ListSection` reprennent la densité, les
// séparateurs et l'espacement de la liste qui les contient.

interface ListContextValue {
  isDense: boolean;
  hasDividers: boolean;
  gap?: ListGap;
}

const ListContext = createContext<ListContextValue>({ isDense: false, hasDividers: false });

// -----------------------------------------------------------------------
// Composant principal

/**
 * List — Comète Design System
 *
 * List aligne des éléments homogènes les uns sous les autres, comme des entités, des réglages ou des
 * rubriques de navigation.
 *
 * Pour comparer plusieurs colonnes de données, utiliser Table.
 *
 * ```tsx
 * <List aria-label="Notifications">
 *   <ListHead>Aujourd'hui</ListHead>
 *   <ListItem>
 *     <ListItemIcon><Icon icon="Notifications" /></ListItemIcon>
 *     <ListItemText primary="Message reçu" secondary="il y a 5 min" />
 *   </ListItem>
 *   <ListItemButton onPress={() => navigate("/settings")}>
 *     <ListItemIcon><Icon icon="Settings" /></ListItemIcon>
 *     <ListItemText primary="Paramètres" />
 *   </ListItemButton>
 * </List>
 * ```
 *
 * @keywords liste, list, lignes, rows, éléments, items, réglages, paramètres, rubriques, navigation
 */
export function List({
  isDense = false,
  isBordered = false,
  hasDividers = false,
  gap,
  className,
  style,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  isLoading = false,
  skeletonItems = 4,
  isEmpty = false,
  error = false,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyState,
  errorState,
}: ListProps): ReactElement {
  // Priorité : erreur > chargement > vide > contenu.
  let content: ReactNode;
  if (error) {
    content = (
      <li role="presentation" className={styles.stateItem}>
        {errorState ?? (
          <DataStateMessage
            kind="error"
            description={typeof error === "string" ? error : undefined}
            onRetry={onRetry}
          />
        )}
      </li>
    );
  } else if (isLoading) {
    // Une seule annonce « Chargement… » (statut masqué) : les lignes squelettes sont décoratives,
    // sinon chaque squelette s'annoncerait (trois par ligne).
    content = [
      <VisuallyHidden key="status" elementType="li" role="presentation">
        <span role="status">Chargement…</span>
      </VisuallyHidden>,
      ...Array.from({ length: skeletonItems }, (_, i) => (
        <li key={i} className={styles.item} aria-hidden="true">
          <span className={styles.skeletonRow}>
            <Skeleton shape="circle" height="var(--size500)" decorative />
            <span className={styles.skeletonText}>
              <Skeleton height="var(--size175)" width="60%" radius="var(--radius050)" decorative />
              <Skeleton height="var(--size150)" width="40%" radius="var(--radius050)" decorative />
            </span>
          </span>
        </li>
      )),
    ];
  } else if (isEmpty) {
    content = (
      <li role="presentation" className={styles.stateItem}>
        {emptyState ?? (
          <DataStateMessage kind="empty" title={emptyTitle} description={emptyDescription} />
        )}
      </li>
    );
  } else {
    content = children;
  }

  return (
    <ListContext.Provider value={{ isDense, hasDividers, gap }}>
      <ul
        className={[styles.list, className].filter(Boolean).join(" ")}
        style={style}
        data-dense={isDense || undefined}
        data-bordered={isBordered || undefined}
        data-dividers={hasDividers || undefined}
        data-gap={gap}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-busy={(isLoading && !error) || undefined}
      >
        {content}
      </ul>
    </ListContext.Provider>
  );
}

List.displayName = "List";

// -----------------------------------------------------------------------
// ListSection — section titrée (titre + sous-liste nommée)

/**
 * ListSection — regroupe des lignes sous un titre. Le titre nomme la sous-liste : un lecteur
 * d'écran annonce « Compte, liste, 3 éléments » en y entrant. À préférer à `ListHead`, qui pose un
 * titre visuel sans le relier à ses lignes.
 *
 * Rendu : `<li role="none">` > titre + `<ul aria-labelledby>`. La sous-liste reprend la densité,
 * les séparateurs et l'espacement de la `List` parente. Le séparateur de fin de section est
 * pleine largeur, comme avant un `ListHead`.
 *
 * ```tsx
 * <List aria-label="Réglages" hasDividers>
 *   <ListSection title="Compte">
 *     <ListItemButton href="/profil"><ListItemText primary="Profil" /></ListItemButton>
 *   </ListSection>
 * </List>
 * ```
 */
export function ListSection({
  title,
  children,
  isSticky = false,
  isFlush = false,
  className,
  style,
}: ListSectionProps): ReactElement {
  const titleId = useId();
  const { isDense, hasDividers, gap } = useContext(ListContext);
  return (
    <li className={[styles.section, className].filter(Boolean).join(" ")} style={style} role="none">
      <div
        id={titleId}
        className={[styles.head, isFlush && styles.headFlush].filter(Boolean).join(" ")}
        data-sticky={isSticky || undefined}
      >
        {title}
      </div>
      <ul
        className={styles.list}
        data-dense={isDense || undefined}
        data-dividers={hasDividers || undefined}
        data-gap={gap}
        aria-labelledby={titleId}
      >
        {children}
      </ul>
    </li>
  );
}

ListSection.displayName = "ListSection";

// -----------------------------------------------------------------------
// ListHead — sous-titre de section

/**
 * ListHead — en-tête de section dans une `List`, purement visuel.
 *
 * Rendu en `<li role="presentation">` pour ne pas compter dans les éléments de la liste. Son texte
 * est lu au fil de la lecture, mais il ne nomme pas les lignes qui suivent : pour une section
 * annoncée comme telle, utiliser `ListSection`.
 */
export function ListHead({
  children,
  isSticky = false,
  isFlush = false,
  className,
  style,
}: ListHeadProps): ReactElement {
  return (
    <li
      className={[styles.head, isFlush && styles.headFlush, className].filter(Boolean).join(" ")}
      style={style}
      role="presentation"
      data-sticky={isSticky || undefined}
    >
      {children}
    </li>
  );
}

ListHead.displayName = "ListHead";

// -----------------------------------------------------------------------
// ListItem — item non-interactif

/**
 * ListItem — un item de liste statique (non-cliquable).
 *
 * Pour un item interactif (clic, sélection), utiliser `ListItemButton`.
 */
export function ListItem({
  isSelected = false,
  isDisabled = false,
  isUnread = false,
  className,
  style,
  children,
}: ListItemProps): ReactElement {
  return (
    <li
      className={[styles.item, className].filter(Boolean).join(" ")}
      style={style}
      data-selected={isSelected || undefined}
      data-disabled={isDisabled || undefined}
      data-unread={isUnread || undefined}
      aria-current={isSelected ? "true" : undefined}
    >
      {isUnread && <VisuallyHidden>Non lu</VisuallyHidden>}
      {children}
      {isUnread && <UnreadBadge />}
    </li>
  );
}

ListItem.displayName = "ListItem";

// -----------------------------------------------------------------------
// Pastille « non lu » — `Badge` information (point) en fin de ligne, décoratif :
// l'état est porté par le texte masqué « Non lu ».

function UnreadBadge(): ReactElement {
  return (
    <span className={styles.unreadBadge} aria-hidden="true">
      <Badge appearance="information" importance="low" />
    </span>
  );
}

// -----------------------------------------------------------------------
// Helper interne — sépare `<ListItemSecondaryAction>` du reste des enfants
// pour pouvoir le rendre HORS du `<button>` de `ListItemButton`. Éviter les
// éléments interactifs imbriqués (Switch/Checkbox à l'intérieur d'un button).

function splitSecondaryAction(children: ReactNode): {
  main: ReactNode[];
  secondary: ReactElement | null;
} {
  const main: ReactNode[] = [];
  let secondary: ReactElement | null = null;
  Children.forEach(children, (child) => {
    if (isValidElement(child) && child.type === ListItemSecondaryAction) {
      secondary = child;
    } else {
      main.push(child);
    }
  });
  return { main, secondary };
}

// -----------------------------------------------------------------------
// ListItemButton — item interactif

/**
 * ListItemButton — un item de liste cliquable, géré via React Aria.
 *
 * Avec `href`, l'item est un lien (`Link` de React Aria, `<a>`) : c'est le cas de toute liste de
 * navigation. Sans `href`, c'est un bouton (`Button`) qui déclenche `onPress`.
 */
export function ListItemButton({
  isSelected = false,
  isUnread = false,
  isFlush = false,
  href,
  target,
  rel,
  className,
  style,
  children,
  ...ariaProps
}: ListItemButtonProps): ReactElement {
  // Sépare une éventuelle `<ListItemSecondaryAction>` du contenu principal
  // afin de la rendre en sœur du `<button>` — sinon un Switch/Checkbox
  // dans l'action déclencherait aussi l'onPress du bouton parent.
  const { main, secondary } = splitSecondaryAction(children);
  const classNames = [styles.item, styles.itemButton, isFlush && styles.itemFlush, className]
    .filter(Boolean)
    .join(" ");
  const content = (
    <>
      {isUnread && <VisuallyHidden>Non lu</VisuallyHidden>}
      {main}
      {isUnread && <UnreadBadge />}
    </>
  );
  if (href !== undefined) {
    // Lien : seules les props communes au bouton et au lien sont transmises (pas de `type`,
    // `form`, `name`, `value`, propres au bouton).
    const {
      onPress,
      onPressStart,
      onPressEnd,
      onPressChange,
      onPressUp,
      onHoverStart,
      onHoverEnd,
      onHoverChange,
      onFocus,
      onBlur,
      onKeyDown,
      onKeyUp,
      isDisabled,
      autoFocus,
      id,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      "aria-details": ariaDetails,
    } = ariaProps;
    return (
      <li className={styles.itemButtonWrapper}>
        <AriaLink
          {...{
            onPress,
            onPressStart,
            onPressEnd,
            onPressChange,
            onPressUp,
            onHoverStart,
            onHoverEnd,
            onHoverChange,
            onFocus,
            onBlur,
            onKeyDown,
            onKeyUp,
            isDisabled,
            autoFocus,
            id,
          }}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-details={ariaDetails}
          href={href}
          target={target}
          rel={rel}
          className={classNames}
          style={style}
          data-selected={isSelected || undefined}
          data-unread={isUnread || undefined}
          aria-current={isSelected ? "page" : undefined}
        >
          {content}
        </AriaLink>
        {secondary}
      </li>
    );
  }
  return (
    <li className={styles.itemButtonWrapper}>
      <AriaButton
        {...ariaProps}
        className={classNames}
        style={style}
        data-selected={isSelected || undefined}
        data-unread={isUnread || undefined}
        aria-current={isSelected ? "true" : undefined}
      >
        {content}
      </AriaButton>
      {secondary}
    </li>
  );
}

ListItemButton.displayName = "ListItemButton";

// -----------------------------------------------------------------------
// ListItemIcon — wrapper d'icône

/**
 * ListItemIcon — slot d'icône au début d'un item.
 *
 * Largeur minimale fixe (32px) pour aligner verticalement les textes
 * sur plusieurs items, qu'ils aient ou non une icône de tailles
 * différentes.
 */
export function ListItemIcon({ children, className, style }: ListItemIconProps): ReactElement {
  return (
    <span
      className={[styles.itemIcon, className].filter(Boolean).join(" ")}
      style={style}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}

ListItemIcon.displayName = "ListItemIcon";

// -----------------------------------------------------------------------
// ListItemText — slot texte (primary + secondary)

/**
 * ListItemText — slot texte d'un item. Affiche `primary` en couleur
 * `text-default` et `secondary` en couleur `text-subtle` plus petit.
 *
 * Alternative : utiliser `children` pour un contenu libre.
 */
export function ListItemText({
  overline,
  primary,
  secondary,
  wrap = false,
  lineClamp,
  children,
  className,
  style,
}: ListItemTextProps): ReactElement {
  return (
    <span
      className={[styles.itemText, className].filter(Boolean).join(" ")}
      style={style}
      data-wrap={wrap || undefined}
    >
      {overline !== undefined && <span className={styles.itemTextOverline}>{overline}</span>}
      {primary !== undefined && (
        <span
          className={styles.itemTextPrimary}
          data-clamp={lineClamp !== undefined ? "true" : undefined}
          style={lineClamp !== undefined ? { WebkitLineClamp: lineClamp } : undefined}
        >
          {primary}
        </span>
      )}
      {secondary !== undefined && <span className={styles.itemTextSecondary}>{secondary}</span>}
      {children}
    </span>
  );
}

ListItemText.displayName = "ListItemText";

// -----------------------------------------------------------------------
// ListItemAvatar — wrapper d'avatar

/**
 * ListItemAvatar — slot avatar au début d'un item (leading). La **taille** est
 * portée par l'`<Avatar size>` enfant, pas par ce slot : il couvre donc les
 * deux usages sans réglage propre —
 * - **identité** (la ligne *est* la personne, ex. liste Agents) : avatar plus
 *   grand (`size="medium"` / `"large"`) ;
 * - **attribution** (la ligne est un évènement, la personne n'en est qu'un
 *   attribut, ex. Main courante) : avatar petit (`size="xsmall"`).
 *
 * Un avatar d'attribution va à **droite** (dans un `ListItemTrailing`), pas
 * ici : le leading porte l'identité de la ligne (cf. guidelines « Où va quoi »).
 */
export function ListItemAvatar({ children, className, style }: ListItemAvatarProps): ReactElement {
  // La taille de l'`<Avatar>` enfant (défaut « medium ») est exposée en `data-size` : le CSS
  // en déduit le retrait des séparateurs (`hasDividers`), qui ne passent pas sous l'avatar.
  const avatarSize =
    isValidElement(children) && typeof (children.props as { size?: unknown }).size === "string"
      ? (children.props as { size: string }).size
      : isValidElement(children)
        ? "medium"
        : undefined;
  return (
    <span
      className={[styles.itemAvatar, className].filter(Boolean).join(" ")}
      style={style}
      data-size={avatarSize}
    >
      {children}
    </span>
  );
}

ListItemAvatar.displayName = "ListItemAvatar";

// -----------------------------------------------------------------------
// ListItemSecondaryAction — action à droite (Button, Switch, Checkbox…)

/**
 * ListItemSecondaryAction — slot d'action à droite d'un item.
 *
 * Positionnée en `position: absolute` par rapport au `<li>` parent pour :
 * (1) ne pas dépendre du flow flex de l'item ;
 * (2) permettre à `ListItemButton` de l'extraire du contenu cliquable
 *     (rendue en sœur du `<button>` plutôt qu'à l'intérieur) — évite
 *     l'imbrication d'éléments interactifs (Switch/Checkbox → Button).
 *
 * ```tsx
 * <ListItemButton onPress={openSettings}>
 *   <ListItemIcon><Icon icon="Notifications" /></ListItemIcon>
 *   <ListItemText primary="Notifications" />
 *   <ListItemSecondaryAction>
 *     <Switch isSelected onChange={toggle} />
 *   </ListItemSecondaryAction>
 * </ListItemButton>
 * ```
 */
export function ListItemSecondaryAction({
  children,
  className,
  style,
}: ListItemSecondaryActionProps): ReactElement {
  return (
    <span
      className={[styles.itemSecondaryAction, className].filter(Boolean).join(" ")}
      style={style}
    >
      {children}
    </span>
  );
}

ListItemSecondaryAction.displayName = "ListItemSecondaryAction";

// -----------------------------------------------------------------------
// ListItemTrailing — bloc de fin de ligne (attribution + état)

/**
 * ListItemTrailing — slot de fin de ligne, **frère flex** de `ListItemText`
 * (le texte reste en `flex: 1` et se tronque ; le trailing est en
 * `flex-shrink: 0`). Contrairement à `ListItemSecondaryAction`, il n'est **pas**
 * positionné en absolu et **reste à l'intérieur** du `ListItemButton` : comme
 * son contenu est non-interactif (un `Tag`, une heure…), la ligne conserve un
 * **seul arrêt de tabulation**.
 *
 * Contenu libre, facultatif, non typé « statut » (cf. `ListItemTrailingProps`).
 * Empile ses enfants verticalement, calés à droite par défaut (voir `align`).
 *
 * ```tsx
 * <ListItemButton onPress={openDetail}>
 *   <ListItemText primary="Ronde" secondary="Hall d'accueil" />
 *   <ListItemTrailing>
 *     <span>14:05</span>
 *     <Tag label="En cours" color="information" />
 *   </ListItemTrailing>
 * </ListItemButton>
 * ```
 */
export function ListItemTrailing({
  children,
  align = "end",
  className,
  style,
}: ListItemTrailingProps): ReactElement {
  return (
    <span
      className={[styles.itemTrailing, className].filter(Boolean).join(" ")}
      style={style}
      data-align={align}
    >
      {children}
    </span>
  );
}

ListItemTrailing.displayName = "ListItemTrailing";
