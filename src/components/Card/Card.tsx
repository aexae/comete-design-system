// Card — Comète Design System
// Conteneur de contenu, statique ou actionnable (lien, bouton, élément sélectionnable).
import type {
  CSSProperties,
  DragEvent,
  ReactElement,
  ReactNode,
  RefObject,
  SyntheticEvent,
  KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useContext, useEffect, useId, useRef, useState } from "react";
import { mergeProps, useButton, useFocusRing, useHover } from "react-aria";
import type { DragEndEvent, DragItem, DragStartEvent } from "react-aria";
import { Button as AriaButton, Checkbox, Link, Radio, useDrag } from "react-aria-components";
import { Icon } from "../Icon/index.js";
import { Skeleton } from "../Skeleton/index.js";
import { CardGroupContext } from "./CardGroup.js";
import styles from "./Card.module.css";

// Le bundler du consommateur remplace `process.env.NODE_ENV` à la compilation.
declare const process: { env: { NODE_ENV?: string } };

// -----------------------------------------------------------------------
// Types publics

export type CardDrag = "top" | "left" | "none";

export type CardAppearance = "outlined" | "raised" | "subtle" | "bold";

export type CardColor =
  | "neutral"
  | "comete"
  | "success"
  | "warning"
  | "critical"
  | "information"
  | "accentPurple"
  | "accentTeal"
  | "accentTurquoise"
  | "accentMagenta"
  | "accentBlueGrey"
  | "brand";

interface CardBaseProps {
  /**
   * Apparence visuelle de la carte. Toutes réagissent au survol et à l'appui par leur fond.
   * - "outlined" : surface de la page sous un contour coloré.
   * - "raised"   : surface surélevée neutre, ombre légère constante. Sans `color`.
   * - "subtle"   : fond discret de la couleur, contour discret.
   * - "bold"     : fond appuyé de la couleur. Textes, icônes et séparateurs neutres posés
   *   dessus prennent une seule couleur lisible : la hiérarchie passe par la taille et la
   *   graisse. Un contrôle posé dessus porte son propre fond (`Button` `contained`, `Tag`).
   * @default "outlined"
   */
  appearance?: CardAppearance;
  /**
   * Couleur de la carte : contour (outlined) ou fond (subtle, bold). Elle classe ou
   * distingue un contenu. Pour un message de statut, utiliser SectionMessage. Refusée avec
   * `appearance="raised"`.
   * @default "neutral"
   */
  color?: CardColor;
  /**
   * Rend la carte entière cliquable comme un **lien** (`<a>`). Prioritaire sur `onPress`.
   * Le lien couvre la carte sans envelopper son contenu : titres et listes gardent leur
   * sémantique, et un bouton ou un lien posé dans la carte reste utilisable.
   */
  href?: string;
  /** Cible du lien (`href`). */
  target?: string;
  /** Relation du lien (`href`), par exemple `"noopener noreferrer"` avec `target="_blank"`. */
  rel?: string;
  /**
   * Rend la carte entière cliquable comme un **bouton** (clic, Enter, Espace). Le bouton
   * couvre la carte sans envelopper son contenu, comme pour `href`.
   */
  onPress?: () => void;
  /**
   * Valeur de la carte dans un `CardGroup` sélectionnable. La carte devient alors une
   * case à cocher (`selectionMode="multiple"`) ou un bouton radio (`"single"`), et ne
   * contient aucun élément interactif.
   */
  value?: string;
  /**
   * Nom accessible de la carte actionnable ou sélectionnable. Sans lui ni `aria-labelledby`,
   * une carte lien ou bouton prend le nom de son premier titre, à défaut de tout son contenu.
   */
  "aria-label"?: string;
  /** Identifiant de l'élément qui nomme la carte actionnable, en général son titre. */
  "aria-labelledby"?: string;
  /**
   * Position de la poignée de glissement. Une carte déplaçable n'est pas actionnable
   * (`href` et `onPress` sont ignorés) : la poignée est sa seule cible.
   * @default "none"
   */
  drag?: CardDrag;
  /**
   * Données transportées pendant le glissement (format React Aria `DragItem`).
   * @default [{ "text/plain": "card" }]
   */
  dragItems?: DragItem[];
  /** Début du glissement (souris, tactile ou clavier). */
  onDrag?: (e: DragStartEvent) => void;
  /** Fin du glissement, avec l'opération de dépôt retenue. */
  onDragEnd?: (e: DragEndEvent) => void;
  /** Nom accessible de la poignée de glissement, à traduire. @default "Déplacer la carte" */
  dragLabel?: string;
  /**
   * Désactive la carte : estompée par opacité, plus d'interaction au pointeur ni au clavier,
   * y compris pour les boutons et les liens qu'elle contient. Ils restent atteignables par
   * Tab et lisibles par un lecteur d'écran. @default false
   */
  isDisabled?: boolean;
  /**
   * Affiche un **état de chargement** : le contenu est remplacé par des squelettes, la
   * carte n'est ni actionnable ni déplaçable et porte `aria-busy`. @default false
   */
  isLoading?: boolean;
  /** Nom accessible de l'état de chargement, à traduire. @default "Chargement…" */
  loadingLabel?: string;
  /**
   * Squelette affiché pendant le chargement, à la forme du contenu attendu, pour que la
   * carte ne change pas de taille à l'arrivée des données. Composer des `Skeleton`
   * `decorative`. Par défaut, trois lignes.
   */
  skeleton?: ReactNode;
  /**
   * Contenu de la carte, rogné sur son arrondi : rien n'en dépasse. Ignoré si `isLoading`.
   * L'espacement intérieur se pose sur le contenu, pas sur la carte.
   */
  children?: ReactNode;
  /**
   * Élément posé par-dessus la carte, **hors rognage** : il peut dépasser du bord (pastille à
   * cheval sur un coin, ruban). Il se positionne lui-même en `position: absolute` par rapport
   * à la carte et ne prend pas de place dans la mise en page.
   */
  decoration?: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

/**
 * La carte `raised` est neutre : elle n'accepte pas de `color`. Le type le refuse à la
 * compilation, au lieu d'ignorer la couleur en silence.
 */
type CardAppearanceRule =
  { appearance?: Exclude<CardAppearance, "raised"> } | { appearance: "raised"; color?: never };

export type CardProps = CardBaseProps & CardAppearanceRule;

// -----------------------------------------------------------------------
// Sous-éléments

const DEFAULT_DRAG_ITEMS: DragItem[] = [{ "text/plain": "card" }];

const HEADING_SELECTOR = 'h1, h2, h3, h4, h5, h6, [role="heading"]';
const FOCUSABLE_SELECTOR =
  'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

function DefaultSkeleton(): ReactElement {
  return (
    <>
      <Skeleton width="55%" height="var(--font-size-ui-m)" decorative />
      <Skeleton height="var(--font-size-ui-xs)" decorative />
      <Skeleton width="80%" height="var(--font-size-ui-xs)" decorative />
    </>
  );
}

function LoadingContent({
  label,
  skeleton,
}: {
  label: string;
  skeleton?: ReactNode;
}): ReactElement {
  if (skeleton !== undefined && skeleton !== null) {
    return (
      <div role="status" aria-label={label}>
        {skeleton}
      </div>
    );
  }
  return (
    <div className={styles.skeleton} role="status" aria-label={label}>
      <DefaultSkeleton />
    </div>
  );
}

/** Case ou bouton radio visible d'une carte sélectionnable. Décoratif : l'état est porté par la carte. */
function SelectionIndicator({
  mode,
  isSelected,
}: {
  mode: "single" | "multiple";
  isSelected: boolean;
}): ReactElement {
  return (
    <span
      aria-hidden="true"
      className={[styles.indicator, mode === "single" ? styles.indicatorRadio : undefined]
        .filter(Boolean)
        .join(" ")}
    >
      {isSelected && <Icon icon="Check" spacing="none" />}
    </span>
  );
}

interface DragHandleProps {
  drag: "top" | "left";
  label: string;
  cardRef: RefObject<HTMLDivElement | null>;
  items: DragItem[];
  onDragStart?: (e: DragStartEvent) => void;
  onDragEnd?: (e: DragEndEvent) => void;
  onDraggingChange: (isDragging: boolean) => void;
}

/** Poignée de glissement : seule cible de la carte déplaçable, utilisable au clavier (Enter). */
function DragHandle({
  drag,
  label,
  cardRef,
  items,
  onDragStart,
  onDragEnd,
  onDraggingChange,
}: DragHandleProps): ReactElement {
  const handleRef = useRef<HTMLDivElement>(null);
  const { dragProps, dragButtonProps } = useDrag({
    getItems: () => items,
    hasDragButton: true,
    onDragStart: (e) => {
      onDraggingChange(true);
      onDragStart?.(e);
    },
    onDragEnd: (e) => {
      onDraggingChange(false);
      onDragEnd?.(e);
    },
  });
  const { buttonProps } = useButton(
    { ...dragButtonProps, elementType: "div", "aria-label": label },
    handleRef
  );
  const { focusProps, isFocusVisible } = useFocusRing();

  // L'image de glissement native est la carte entière, pas la seule poignée.
  function handleNativeDragStart(e: DragEvent<HTMLDivElement>) {
    dragProps.onDragStart?.(e);
    const card = cardRef.current;
    if (card && e.dataTransfer) {
      const handle = e.currentTarget.getBoundingClientRect();
      const box = card.getBoundingClientRect();
      e.dataTransfer.setDragImage(card, handle.left - box.left, handle.top - box.top);
    }
  }

  return (
    <div
      ref={handleRef}
      {...mergeProps(dragProps, buttonProps, focusProps)}
      onDragStart={handleNativeDragStart}
      className={styles.dragArea}
      data-focus-visible={isFocusVisible || undefined}
    >
      <Icon icon="DragIndicator" className={drag === "top" ? styles.dragIconRotated : undefined} />
    </div>
  );
}

// -----------------------------------------------------------------------
// Carte désactivée : le contenu reste lisible et atteignable, plus rien ne s'active.

function blockEvent(e: SyntheticEvent): void {
  e.preventDefault();
  e.stopPropagation();
}

/** Tab reste libre, pour que le focus traverse la carte sans s'y trouver piégé. */
function blockKey(e: ReactKeyboardEvent): void {
  if (e.key !== "Tab") blockEvent(e);
}

const DISABLED_CONTENT_PROPS = {
  onClickCapture: blockEvent,
  onPointerDownCapture: blockEvent,
  onPointerUpCapture: blockEvent,
  onMouseDownCapture: blockEvent,
  onMouseUpCapture: blockEvent,
  onTouchStartCapture: blockEvent,
  onKeyDownCapture: blockKey,
  onKeyUpCapture: blockKey,
};

// -----------------------------------------------------------------------
// Composant

/**
 * Card — Comète Design System
 *
 * Card regroupe un contenu lié dans un bloc délimité, comme un résumé, un aperçu ou une tuile.
 *
 * Pour une suite d’éléments homogènes, utiliser List. Pour un message de statut, utiliser
 * SectionMessage.
 *
 * Quatre usages :
 * - **statique** (par défaut) : peut contenir des boutons et des liens ;
 * - **lien** (`href`) ou **bouton** (`onPress`) : la carte entière est la cible. Le lien ou le
 *   bouton couvre la carte sans envelopper son contenu, qui garde sa sémantique. Un bouton
 *   ou un lien posé dans la carte reste utilisable ;
 * - **sélectionnable** : dans un `CardGroup`, avec `value`. Une case ou un bouton radio
 *   visible montre l'état, en plus du contour ;
 * - **déplaçable** (`drag`) : la poignée est la seule cible, au pointeur comme au clavier.
 *
 * Neutre, la carte est une surface (`outlined`, `raised`). Colorée, elle classe ou distingue
 * un contenu (`subtle`, `bold`).
 *
 * ```tsx
 * <Card appearance="raised" href="/rapports/mars">…</Card>
 * <Card appearance="subtle" color="success">…</Card>
 * <CardGroup selectionMode="single" aria-label="Formule">
 *   <Card value="pro">…</Card>
 * </CardGroup>
 * ```
 *
 * @keywords carte, card, tuile, tile, panneau, conteneur, bloc, encart, surface, sélectionnable
 */
export function Card({
  appearance = "outlined",
  color = "neutral",
  href,
  target,
  rel,
  onPress,
  value,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  drag = "none",
  dragItems = DEFAULT_DRAG_ITEMS,
  onDrag,
  onDragEnd,
  dragLabel = "Déplacer la carte",
  isDisabled = false,
  isLoading = false,
  loadingLabel = "Chargement…",
  skeleton,
  children,
  decoration,
  className,
  style,
}: CardProps): ReactElement {
  const group = useContext(CardGroupContext);
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const contentId = useId();
  const [isDragging, setIsDragging] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [titleId, setTitleId] = useState<string>();

  const isDraggable = drag !== "none" && !isDisabled && !isLoading;
  const isInGroup = group !== null && value !== undefined && !isLoading;
  const isLink = href !== undefined && !isDraggable && !isInGroup && !isLoading;
  const isButton = onPress !== undefined && !isLink && !isDraggable && !isInGroup && !isLoading;
  const isActionable = isLink || isButton;
  const needsTitle = isActionable && ariaLabel === undefined && ariaLabelledBy === undefined;

  const { hoverProps, isHovered } = useHover({ isDisabled: isDisabled || !isActionable });

  // Sans nom fourni, la carte actionnable prend celui de son premier titre.
  useEffect(() => {
    if (!needsTitle) return;
    const heading = contentRef.current?.querySelector(HEADING_SELECTOR);
    if (heading && !heading.id) heading.id = `${contentId}-title`;
    setTitleId(heading?.id);
  }, [needsTitle, contentId, children]);

  // Une carte sélectionnable est un libellé : un élément interactif à l'intérieur le casserait.
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !isInGroup) return;
    if (contentRef.current?.querySelector(FOCUSABLE_SELECTOR)) {
      // eslint-disable-next-line no-console
      console.warn(
        "[Card] Une carte sélectionnable (`value` dans un CardGroup) ne contient pas d'élément interactif : il est imbriqué dans la case ou le bouton radio."
      );
    }
  }, [isInGroup]);

  const classNames = [
    styles.card,
    styles[appearance],
    appearance === "raised" ? undefined : styles[`color-${color}`],
    isDraggable ? (drag === "top" ? styles.dragTop : styles.dragLeft) : undefined,
    isDisabled ? styles.disabled : undefined,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // Le contenu vit dans une couche rognée sur l'arrondi. Poignée, action, anneau de focus et
  // décoration restent hors de cette couche : la carte elle-même ne rogne rien.
  const body = (
    <>
      <div
        ref={contentRef}
        id={contentId}
        className={styles.content}
        {...(isDisabled && !isInGroup ? DISABLED_CONTENT_PROPS : undefined)}
      >
        {isLoading ? <LoadingContent label={loadingLabel} skeleton={skeleton} /> : children}
      </div>
      {decoration !== undefined && decoration !== null && (
        <div className={styles.decoration}>{decoration}</div>
      )}
    </>
  );

  // Élément d'un groupe sélectionnable : case à cocher ou bouton radio React Aria.
  if (isInGroup) {
    const Item = group.selectionMode === "multiple" ? Checkbox : Radio;
    return (
      <Item
        value={value}
        isDisabled={isDisabled}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={classNames}
        style={style}
        data-interactive
      >
        {({ isSelected }: { isSelected: boolean }) => (
          <>
            {body}
            {group.selectionIndicator !== "none" && (
              <SelectionIndicator mode={group.selectionMode} isSelected={isSelected} />
            )}
          </>
        )}
      </Item>
    );
  }

  // Carte lien ou bouton : l'action couvre la carte, à côté du contenu et non autour.
  if (isActionable) {
    const actionProps = {
      className: styles.action,
      isDisabled,
      "aria-label": ariaLabel,
      "aria-labelledby":
        ariaLabel === undefined ? (ariaLabelledBy ?? titleId ?? contentId) : undefined,
      onPressChange: setIsPressed,
    };
    return (
      <div
        {...hoverProps}
        className={classNames}
        style={style}
        data-interactive
        data-hovered={isHovered || undefined}
        data-pressed={isPressed || undefined}
        data-disabled={isDisabled || undefined}
      >
        {isLink ? (
          <Link {...actionProps} href={href} target={target} rel={rel} />
        ) : (
          <AriaButton {...actionProps} onPress={onPress} />
        )}
        {body}
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      className={classNames}
      style={style}
      role={isDisabled ? "group" : undefined}
      aria-disabled={isDisabled || undefined}
      aria-label={isDisabled ? ariaLabel : undefined}
      aria-labelledby={isDisabled ? ariaLabelledBy : undefined}
      aria-busy={isLoading || undefined}
      data-dragging={isDragging || undefined}
    >
      {isDraggable && (
        <DragHandle
          drag={drag}
          label={dragLabel}
          cardRef={cardRef}
          items={dragItems}
          onDragStart={onDrag}
          onDragEnd={onDragEnd}
          onDraggingChange={setIsDragging}
        />
      )}
      {body}
    </div>
  );
}

Card.displayName = "Card";
