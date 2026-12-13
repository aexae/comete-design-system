// Card — Comète Design System
// Conteneur de contenu, statique ou actionnable (lien, bouton, élément sélectionnable).
import type { CSSProperties, DragEvent, ReactElement, ReactNode, RefObject } from "react";
import { useContext, useRef, useState } from "react";
import { mergeProps, useButton, useFocusRing, useHover } from "react-aria";
import type { DragEndEvent, DragItem, DragStartEvent } from "react-aria";
import { Checkbox, Link, Radio, useDrag } from "react-aria-components";
import { FocusRing } from "../FocusRing/FocusRing.js";
import { Icon } from "../Icon/index.js";
import { Skeleton } from "../Skeleton/index.js";
import { CardGroupContext } from "./CardGroup.js";
import styles from "./Card.module.css";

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

export interface CardProps {
  /**
   * Apparence visuelle de la carte.
   * - "outlined" : bordure colorée, fond transparent. Survol par l'ombre.
   * - "raised"   : surface surélevée neutre, ombre légère constante. Survol par la couleur.
   *   Ignore `color`.
   * - "subtle"   : fond discret de la couleur. Survol par la couleur.
   * - "bold"     : fond appuyé de la couleur, texte et icônes en blanc (foncé sur warning).
   *   Dans une carte colorée, les contrôles posés dessus sont `inverted` ou `outlined`.
   * @default "outlined"
   */
  appearance?: CardAppearance;
  /**
   * Couleur sémantique : bordure (outlined) ou fond (subtle, bold).
   * @default "neutral"
   */
  color?: CardColor;
  /**
   * Rend la carte entière cliquable comme un **lien** (`<a>`). Prioritaire sur `onPress`.
   * Une carte actionnable ne contient aucun élément interactif.
   */
  href?: string;
  /** Cible du lien (`href`). */
  target?: string;
  /** Relation du lien (`href`), par exemple `"noopener noreferrer"` avec `target="_blank"`. */
  rel?: string;
  /**
   * Rend la carte entière cliquable comme un **bouton** (clic, Enter, Espace).
   * Une carte actionnable ne contient aucun élément interactif.
   */
  onPress?: () => void;
  /**
   * Valeur de la carte dans un `CardGroup` sélectionnable. La carte devient alors une
   * case à cocher (`selectionMode="multiple"`) ou un bouton radio (`"single"`).
   */
  value?: string;
  /** Nom accessible, quand le contenu ne suffit pas à nommer la carte actionnable. */
  "aria-label"?: string;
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
  /** Désactive la carte (estompée par opacité, plus d'interaction). @default false */
  isDisabled?: boolean;
  /**
   * Affiche un **état de chargement** : le contenu est remplacé par des squelettes, la
   * carte n'est ni actionnable ni déplaçable et porte `aria-busy`. @default false
   */
  isLoading?: boolean;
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

// -----------------------------------------------------------------------
// Sous-éléments

const DEFAULT_DRAG_ITEMS: DragItem[] = [{ "text/plain": "card" }];

function LoadingContent(): ReactElement {
  return (
    <div className={styles.skeleton} role="status" aria-label="Chargement…">
      <Skeleton width="55%" height={18} aria-label="" />
      <Skeleton height={14} aria-label="" />
      <Skeleton width="80%" height={14} aria-label="" />
    </div>
  );
}

interface DragHandleProps {
  drag: "top" | "left";
  cardRef: RefObject<HTMLDivElement | null>;
  items: DragItem[];
  onDragStart?: (e: DragStartEvent) => void;
  onDragEnd?: (e: DragEndEvent) => void;
  onDraggingChange: (isDragging: boolean) => void;
}

/** Poignée de glissement : seule cible de la carte déplaçable, utilisable au clavier (Enter). */
function DragHandle({
  drag,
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
    { ...dragButtonProps, elementType: "div", "aria-label": "Déplacer la carte" },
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
    >
      {isFocusVisible && <FocusRing borderRadius={4} position="inside" />}
      <Icon icon="DragIndicator" className={drag === "top" ? styles.dragIconRotated : undefined} />
    </div>
  );
}

// -----------------------------------------------------------------------
// Composant

/**
 * Card — Comète Design System
 *
 * Conteneur d’un contenu lié : résumé, aperçu, tuile. Statique, actionnable en entier,
 * sélectionnable ou réordonnable. Pas pour une liste d’éléments homogènes (List) ni un message de
 * statut (SectionMessage).
 *
 * Conteneur qui regroupe un contenu lié. Quatre usages :
 * - **statique** (par défaut) : peut contenir des boutons et des liens ;
 * - **lien** (`href`) ou **bouton** (`onPress`) : la carte entière est la cible, sans
 *   élément interactif à l'intérieur ;
 * - **sélectionnable** : dans un `CardGroup`, avec `value` ;
 * - **déplaçable** (`drag`) : la poignée est la seule cible, au pointeur comme au clavier.
 *
 * Neutre, la carte est une surface (`outlined`, `raised`). Colorée, c'est un fond
 * (`subtle`, `bold`) qui porte un sens.
 *
 * ```tsx
 * <Card appearance="raised" href="/rapports/mars">…</Card>
 * <Card appearance="subtle" color="success">…</Card>
 * <CardGroup selectionMode="single" aria-label="Formule">
 *   <Card value="pro">…</Card>
 * </CardGroup>
 * ```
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
  drag = "none",
  dragItems = DEFAULT_DRAG_ITEMS,
  onDrag,
  onDragEnd,
  isDisabled = false,
  isLoading = false,
  children,
  decoration,
  className,
  style,
}: CardProps): ReactElement {
  const group = useContext(CardGroupContext);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const isDraggable = drag !== "none" && !isDisabled && !isLoading;
  const isInGroup = group !== null && value !== undefined && !isLoading;
  const isLink = href !== undefined && !isDraggable && !isInGroup && !isLoading;
  const isButton = onPress !== undefined && !isLink && !isDraggable && !isInGroup && !isLoading;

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

  // Le contenu vit dans une couche rognée sur l'arrondi. Poignée, anneau de focus et
  // décoration restent hors de cette couche : la carte elle-même ne rogne rien.
  const content = (
    <>
      {isDraggable && (
        <DragHandle
          drag={drag}
          cardRef={cardRef}
          items={dragItems}
          onDragStart={onDrag}
          onDragEnd={onDragEnd}
          onDraggingChange={setIsDragging}
        />
      )}
      <div className={styles.content}>{isLoading ? <LoadingContent /> : children}</div>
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
        className={classNames}
        style={style}
        data-interactive
      >
        {({ isFocusVisible }: { isFocusVisible: boolean }) => (
          <>
            {isFocusVisible && <FocusRing borderRadius={8} position="outside" offset={2} />}
            {content}
          </>
        )}
      </Item>
    );
  }

  // Carte-lien : la carte entière est un <a>.
  if (isLink) {
    return (
      <Link
        href={href}
        target={target}
        rel={rel}
        isDisabled={isDisabled}
        aria-label={ariaLabel}
        className={classNames}
        style={style}
        data-interactive
      >
        {({ isFocusVisible }) => (
          <>
            {isFocusVisible && <FocusRing borderRadius={8} position="outside" offset={2} />}
            {content}
          </>
        )}
      </Link>
    );
  }

  if (isButton) {
    return (
      <PressableCard
        onPress={onPress}
        isDisabled={isDisabled}
        aria-label={ariaLabel}
        className={classNames}
        style={style}
      >
        {content}
      </PressableCard>
    );
  }

  return (
    <div
      ref={cardRef}
      className={classNames}
      style={style}
      aria-disabled={isDisabled || undefined}
      aria-busy={isLoading || undefined}
      data-dragging={isDragging || undefined}
    >
      {content}
    </div>
  );
}

Card.displayName = "Card";

// -----------------------------------------------------------------------
// Carte-bouton

interface PressableCardProps {
  onPress: () => void;
  isDisabled: boolean;
  "aria-label"?: string;
  className: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** Carte entière en bouton (`role="button"`), états posés en data-attributes comme React Aria. */
function PressableCard({
  onPress,
  isDisabled,
  "aria-label": ariaLabel,
  className,
  style,
  children,
}: PressableCardProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const { buttonProps, isPressed } = useButton(
    { onPress, isDisabled, elementType: "div", "aria-label": ariaLabel },
    ref
  );
  const { hoverProps, isHovered } = useHover({ isDisabled });
  const { focusProps, isFocusVisible } = useFocusRing();

  return (
    <div
      ref={ref}
      {...mergeProps(buttonProps, hoverProps, focusProps)}
      className={className}
      style={style}
      data-interactive
      data-hovered={isHovered || undefined}
      data-pressed={isPressed || undefined}
      data-focus-visible={isFocusVisible || undefined}
      data-disabled={isDisabled || undefined}
    >
      {isFocusVisible && <FocusRing borderRadius={8} position="outside" offset={2} />}
      {children}
    </div>
  );
}
