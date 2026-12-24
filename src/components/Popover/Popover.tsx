// Popover — Comète Design System
// Overlay flottant positionné relativement à un trigger.
import { createContext, useContext } from "react";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import {
  Dialog as AriaDialog,
  DialogTrigger as AriaDialogTrigger,
  Popover as AriaPopover,
  PopoverContext as AriaPopoverContext,
  useSlottedContext,
  type PopoverProps as AriaPopoverProps,
} from "react-aria-components";
import { useThemeScopeProps, useThemeScopeWarning } from "../../contexts/ThemeScopeContext.js";
import { SPACE_PX } from "../../tokens/pixels.js";
import { ScrollArea } from "../ScrollArea/ScrollArea.js";
import styles from "./Popover.module.css";
import surfaceStyles from "./PopoverSurface.module.css";

// -----------------------------------------------------------------------
// Types publics

export interface PopoverProps extends Omit<AriaPopoverProps, "className" | "style" | "children"> {
  /** Contenu affiché dans le popover. */
  children: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Inline styles (ex : CSS custom properties pour la largeur). */
  style?: CSSProperties;
  /** Aligne la largeur du popover sur celle du trigger. @default false */
  matchTriggerWidth?: boolean;
  /**
   * Pose le contenu dans une zone défilante (`ScrollArea`). @default true
   *
   * À passer à `false` quand le contenu DOIT rester son propre défileur.
   * C'est le cas des collections React Aria (`ListBox`, `Menu`) : après
   * avoir amené l'élément focalisé dans la vue, `scrollIntoViewport`
   * RECENTRE la collection dans ses parents défilants. Quand la collection
   * est elle-même le défileur, cette correction sort aussitôt
   * (`scrollView === element`) ; dès que le défileur est un ancêtre, elle
   * s'exécute et repositionne le défilement au milieu de la collection —
   * l'élément focalisé disparaît de l'écran à la flèche bas.
   */
  isScrollable?: boolean;
}

export interface PopoverTriggerProps {
  /** Le déclencheur (un `Button`), puis le `Popover`. */
  children: ReactNode;
  /** État ouvert contrôlé. */
  isOpen?: boolean;
  /** État ouvert initial, non contrôlé. @default false */
  defaultOpen?: boolean;
  /** Appelé à l’ouverture et à la fermeture. */
  onOpenChange?: (isOpen: boolean) => void;
}

// -----------------------------------------------------------------------
// Contexte : un Popover posé dans Popover.Trigger est un dialogue

// Vrai sous Popover.Trigger : le Popover pose alors lui-même le `Dialog` React
// Aria (rôle, focus, fermeture). Remis à faux dans le contenu du Popover, pour
// qu'un Select ou un Menu ouvert depuis ce contenu garde son propre rôle.
const PopoverDialogContext = createContext(false);

// -----------------------------------------------------------------------
// Composant

/**
 * Popover — Comète Design System
 *
 * Panneau flottant ancré à un déclencheur, qui peut contenir des éléments interactifs : détails,
 * mini-formulaire, aide. Pas pour une liste d’actions (Menu) ni une décision bloquante
 * (ModalDialog).
 *
 * ```tsx
 * import { Button, Popover } from "@aexae/comete-design-system";
 *
 * <Popover.Trigger>
 *   <Button>Ouvrir</Button>
 *   <Popover aria-label="Détails">Contenu du popover</Popover>
 * </Popover.Trigger>
 * ```
 *
 * Sous `Popover.Trigger`, le popover est un dialogue : il prend le focus à l’ouverture, se ferme
 * avec Échap et au clic extérieur, et rend le focus au déclencheur. Son `aria-label` (ou
 * `aria-labelledby`) nomme ce dialogue.
 *
 * Le contenu est posé dans un `ScrollArea` : le plafond de hauteur du popover
 * est une sécurité (un overlay ne dépasse jamais du viewport), et c'est la
 * zone défilante qui l'absorbe. En deçà du plafond elle ne défile pas et son
 * ascenseur n'existe pas. Les contenus qui défilent déjà d'eux-mêmes passent
 * `isScrollable={false}` — voir cette prop.
 */
export function Popover({
  children,
  className,
  style,
  offset = SPACE_PX.space050,
  matchTriggerWidth = false,
  isScrollable = true,
  shouldFlip = true,
  containerPadding = SPACE_PX.space100,
  ...ariaProps
}: PopoverProps): ReactElement {
  // Rendu dans <body>, hors du bloc qui l'ouvre : le popover reprend le thème et
  // la marque de ce bloc par contexte (voir ThemeScopeContext).
  const themeScope = useThemeScopeProps();
  const isDialog = useContext(PopoverDialogContext);
  const { "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, ...popoverProps } = ariaProps;
  const content = isDialog ? (
    <AriaDialog aria-label={ariaLabel} aria-labelledby={ariaLabelledBy} className={styles.dialog}>
      {children}
    </AriaDialog>
  ) : (
    children
  );
  // Le déclencheur vient de la prop ou du contexte posé par DialogTrigger, MenuTrigger, Select.
  const contextTriggerRef = useSlottedContext(AriaPopoverContext)?.triggerRef;
  useThemeScopeWarning(ariaProps.triggerRef ?? contextTriggerRef, "Popover");

  return (
    <AriaPopover
      {...(isDialog ? popoverProps : ariaProps)}
      {...themeScope.attributes}
      className={[
        styles.popover,
        surfaceStyles.surface,
        surfaceStyles.motion,
        themeScope.className,
        isScrollable && styles.hasScroll,
        matchTriggerWidth && styles.matchTriggerWidth,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
      offset={offset}
      shouldFlip={shouldFlip}
      // NOTE: containerPadding garantit que le popover reste dans le viewport
      // avec une marge minimale (équivalent du `shift` de Floating UI / Radix).
      // Combiné à shouldFlip, donne le comportement flip+shift attendu sur les
      // sous-menus en cascade : flip à l'opposé puis shift pour rester visible.
      // L'ordre (après le spread) garantit qu'on ne se fait pas écraser par
      // un context Aria parent (SubmenuTrigger).
      containerPadding={containerPadding}
    >
      {/* Le popover ne défile plus lui-même : la zone défilante est un
          `ScrollArea`, comme partout ailleurs dans le DS. Son pouce flotte
          au-dessus du contenu au lieu de lui prendre un couloir de 8px, et
          les ombres de débordement portent le signal quand il s'est estompé. */}
      <PopoverDialogContext.Provider value={false}>
        {isScrollable ? (
          <ScrollArea visibility="auto" hasOverflowShadows className={styles.scroll}>
            {content}
          </ScrollArea>
        ) : (
          content
        )}
      </PopoverDialogContext.Provider>
    </AriaPopover>
  );
}

Popover.displayName = "Popover";

/**
 * Popover.Trigger — relie un déclencheur à son `Popover`.
 *
 * Premier enfant : le déclencheur (un `Button`), qui ouvre et ferme le popover. Second enfant :
 * le `Popover`, rendu comme un dialogue. Ouvert ou non contrôlé, au choix.
 */
function PopoverTrigger({ children, ...props }: PopoverTriggerProps): ReactElement {
  return (
    <AriaDialogTrigger {...props}>
      <PopoverDialogContext.Provider value>{children}</PopoverDialogContext.Provider>
    </AriaDialogTrigger>
  );
}

PopoverTrigger.displayName = "Popover.Trigger";
Popover.Trigger = PopoverTrigger;
