// Drawer — Comète Design System
// Panneau qui glisse depuis un bord : modal (overlay) ou dans la mise en page (inline).
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { AnimationEvent, CSSProperties, ReactElement, ReactNode } from "react";
import { Dialog as AriaDialog, Heading as AriaHeading } from "react-aria-components";
import { Button } from "../Button/Button.js";
import { ScrollArea } from "../ScrollArea/ScrollArea.js";
import { useDrawerStack } from "./DrawerContext.js";
import type { DrawerPlacement } from "./DrawerContext.js";
import { ModalOverlay } from "../_overlay/ModalOverlay.js";
import styles from "./Drawer.module.css";

// `process` n'est pas typé ici (le DS build avec `types: []`, sans @types/node).
// Le bundler du consommateur remplace `process.env.NODE_ENV` à la compilation.
declare const process: { env: { NODE_ENV?: string } };

// -----------------------------------------------------------------------
// Types publics

export type DrawerSize = "narrow" | "medium" | "wide" | "extended" | "full" | "auto";

/** `overlay` : dialog modal sur un voile. `inline` : panneau dans la mise en page. */
export type DrawerMode = "overlay" | "inline";

export type { DrawerPlacement };

export interface DrawerProps {
  /** État ouvert/fermé (contrôlé). */
  isOpen: boolean;
  /** Callback au changement d'état. */
  onOpenChange: (isOpen: boolean) => void;
  /**
   * Côté d'apparition. `right` pour une tâche ou un détail, `left` pour la navigation,
   * `bottom` pour une feuille du bas. `top` est déprécié.
   * @default "right"
   */
  placement?: DrawerPlacement;
  /**
   * Largeur (hauteur en `bottom` / `top`) : `narrow`, `medium`, `wide` (tokens `--drawer-size-*`),
   * `extended` (90 %), `full`, `auto` (taille du contenu, ex. une SideNav) ou une valeur CSS.
   * Sous `BREAKPOINTS.tablet`, un drawer latéral passe en pleine largeur, sauf `auto`.
   * @default "medium"
   */
  size?: DrawerSize | (string & {});
  /**
   * - `overlay` (défaut) : dialog modal React Aria. Voile, piège à focus, Échap et clic
   *   extérieur, retour du focus au déclencheur. Plusieurs drawers ouverts s'empilent.
   * - `inline` : panneau dans le flux (une `region` étiquetée par son titre), sans voile ni piège
   *   à focus. Le consommateur le place dans un conteneur flex ou grid. Il s'ouvre et se replie
   *   en largeur. Seulement en `left` / `right` (repli en overlay sinon).
   * @default "overlay"
   */
  mode?: DrawerMode;
  /**
   * Ferme au clic sur le voile (overlay). À désactiver quand le drawer contient un formulaire
   * non enregistré : la fermeture passe alors par un bouton qui peut demander confirmation.
   * @default true
   */
  isDismissable?: boolean;
  /** Désactive la fermeture par Échap (overlay). @default false */
  isKeyboardDismissDisabled?: boolean;
  /**
   * Poignée en haut d'un drawer `bottom` : la tirer vers le bas (≥ 40 px, souris ou tactile)
   * le ferme. Sans effet sur les autres placements. @default false
   */
  swipeable?: boolean;
  /** Contenu du drawer. */
  children: ReactNode;
  /** Label accessible, requis sans `DrawerHeader` à titre texte. */
  "aria-label"?: string;
  /** `id` du panneau, à relier au déclencheur par `aria-controls` en mode inline. */
  id?: string;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

// -----------------------------------------------------------------------
// Contexte interne : nom et description accessibles, mode du panneau

interface DrawerLabelContextValue {
  isModal: boolean;
  titleId: string;
  subtitleId: string;
  setHasTitle: (has: boolean) => void;
  setHasSubtitle: (has: boolean) => void;
}

const DrawerLabelContext = createContext<DrawerLabelContextValue>({
  isModal: true,
  titleId: "",
  subtitleId: "",
  setHasTitle: () => {},
  setHasSubtitle: () => {},
});

// -----------------------------------------------------------------------
// Tailles

const SIZE_PRESETS = new Set<string>(["narrow", "medium", "wide", "extended", "full", "auto"]);

/** Valeur CSS de `--_size` pour une taille prédéfinie (`auto` à part, sans calc). */
const PRESET_SIZE: Record<Exclude<DrawerSize, "auto">, string> = {
  narrow: "var(--drawer-size-narrow)",
  medium: "var(--drawer-size-medium)",
  wide: "var(--drawer-size-wide)",
  extended: "90%",
  full: "100%",
};

// -----------------------------------------------------------------------
// Swipe : fermeture par glissé de la poignée d'un drawer bottom

/** Glissé (px) au-delà duquel relâcher la poignée ferme le drawer. */
const SWIPE_CLOSE_THRESHOLD = 40;

/**
 * Verrou de la page partagé par les drawers modals ouverts : nombre de drawers qui
 * le tiennent et `padding-right` de <html> à rendre quand le dernier se ferme.
 */
const pageLock = { count: 0, paddingRight: "" };

// -----------------------------------------------------------------------
// Composant

/**
 * Drawer — Comète Design System
 *
 * Panneau qui glisse depuis un bord, pour une tâche secondaire sans quitter la page : détails,
 * filtres, édition. Pas pour une décision courte et bloquante (ModalDialog) ni un complément ancré
 * (Popover).
 *
 * ```tsx
 * import {
 *   Drawer, DrawerHeader, DrawerBody, DrawerFooter, ButtonGroup, Button,
 * } from "@aexae/comete-design-system";
 *
 * <Drawer isOpen={isOpen} onOpenChange={setIsOpen}>
 *   <DrawerHeader subtitle="12 résultats" onClose={() => setIsOpen(false)}>Filtres</DrawerHeader>
 *   <DrawerBody>Contenu défilant</DrawerBody>
 *   <DrawerFooter>
 *     <ButtonGroup aria-label="Actions">
 *       <Button appearance="subtle">Annuler</Button>
 *       <Button>Appliquer</Button>
 *     </ButtonGroup>
 *   </DrawerFooter>
 * </Drawer>
 * ```
 */
export function Drawer({
  isOpen,
  onOpenChange,
  placement = "right",
  size = "medium",
  mode = "overlay",
  isDismissable = true,
  isKeyboardDismissDisabled = false,
  swipeable = false,
  children,
  "aria-label": ariaLabel,
  id,
  className,
  style,
}: DrawerProps): ReactElement | null {
  const uid = useId();
  const titleId = `${uid}-title`;
  const subtitleId = `${uid}-subtitle`;
  const [hasTitle, setHasTitle] = useState(false);
  const [hasSubtitle, setHasSubtitle] = useState(false);
  const { stack, register, unregister } = useDrawerStack();

  // Le mode inline ne concerne que les panneaux latéraux : en top/bottom un panneau
  // persistant n'a pas de sens, repli en overlay.
  const inline = mode === "inline" && (placement === "left" || placement === "right");
  const canSwipe = swipeable && placement === "bottom" && !inline;

  if (process.env.NODE_ENV !== "production") {
    if (placement === "top") {
      // eslint-disable-next-line no-console
      console.warn(
        'Drawer : `placement="top"` est déprécié. Utiliser "bottom" pour une feuille, ' +
          'ou "right" pour un panneau.'
      );
    }
    if (mode === "inline" && !inline) {
      // eslint-disable-next-line no-console
      console.warn(
        `Drawer : \`mode="inline"\` n'a de sens qu'en placement "left"/"right" ` +
          `(reçu "${placement}"), repli en overlay.`
      );
    }
    if (swipeable && !canSwipe) {
      // eslint-disable-next-line no-console
      console.warn(
        "Drawer : `swipeable` ne s'applique qu'au drawer `placement=\"bottom\"` en overlay."
      );
    }
  }

  // Inscription dans la pile (effet synchrone). Le mode inline vit dans le flux et ne
  // participe pas à la pile modale (voile partagé, retrait des drawers recouverts).
  useLayoutEffect(() => {
    if (!inline && isOpen) {
      register({ id: uid, placement });
    } else {
      unregister(uid);
    }
    return () => unregister(uid);
  }, [inline, isOpen, uid, placement, register, unregister]);

  // React Aria verrouille le défilement de la page en posant, sur <html>,
  // `overflow: hidden` ET `scrollbar-gutter: stable` : le couloir de la barre de
  // défilement reste réservé, mais le voile (`position: fixed; inset: 0`) s'arrête
  // avant lui, d'où une bande non voilée à droite. On libère ce couloir tant qu'un
  // drawer modal est ouvert, et on rend sa largeur en `padding-right` sur <html> :
  // sans cette compensation, la barre disparaît et la page s'élargit d'autant (son
  // contenu se décale). L'effet du parent s'exécute après ceux des enfants (donc
  // après React Aria) : le couloir réservé se mesure alors entre la fenêtre et <html>.
  // Seul le premier drawer modal ouvert compense, les suivants trouvent la page déjà
  // verrouillée. Au nettoyage on ne retire que nos valeurs.
  useLayoutEffect(() => {
    if (inline || !isOpen || typeof document === "undefined") return undefined;
    const root = document.documentElement;
    if (pageLock.count === 0) {
      const gutter = Math.max(0, window.innerWidth - root.getBoundingClientRect().width);
      pageLock.paddingRight = root.style.paddingRight;
      root.style.setProperty("scrollbar-gutter", "auto");
      if (gutter > 0) {
        root.style.paddingRight = pageLock.paddingRight
          ? `calc(${pageLock.paddingRight} + ${gutter}px)`
          : `${gutter}px`;
      }
    }
    pageLock.count += 1;
    return () => {
      pageLock.count -= 1;
      if (pageLock.count > 0) return;
      if (root.style.getPropertyValue("scrollbar-gutter") === "auto") {
        root.style.removeProperty("scrollbar-gutter");
      }
      root.style.paddingRight = pageLock.paddingRight;
    };
  }, [inline, isOpen]);

  // Seul le premier drawer de la pile pose le voile.
  const isFirstInStack = stack.length === 0 || stack[0]?.id === uid;

  // Empilement : un drawer recouvert se retire sur ses bords libres et s'assombrit, d'un
  // niveau par drawer posé au-dessus (tokens `--drawer-stack-*`).
  const myIndex = stack.findIndex((e) => e.id === uid);
  const depth = myIndex >= 0 ? stack.length - 1 - myIndex : 0;

  const isPreset = SIZE_PRESETS.has(size);
  const sizeValue =
    size === "auto" ? undefined : isPreset ? PRESET_SIZE[size as keyof typeof PRESET_SIZE] : size;

  const drawerClasses = [
    styles.drawer,
    styles[placement],
    size === "auto" ? styles.auto : undefined,
    size === "full" ? styles.full : undefined,
    inline ? styles.inline : undefined,
    depth > 0 ? styles.covered : undefined,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const drawerStyle = {
    ...(sizeValue ? { "--_size": sizeValue } : {}),
    ...(depth > 0 ? { "--_depth": depth } : {}),
    ...style,
  } as CSSProperties;

  // Glissé de la poignée (pointer events : souris et tactile), vers le bas seulement.
  const dragRef = useRef<{ y: number; dragging: boolean }>({ y: 0, dragging: false });
  const drawerRef = useRef<HTMLElement>(null);

  const handleDragStart = useCallback((e: React.PointerEvent) => {
    dragRef.current = { y: e.clientY, dragging: true };
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const handleDragMove = useCallback((e: React.PointerEvent) => {
    if (!dragRef.current.dragging || !drawerRef.current) return;
    const dist = e.clientY - dragRef.current.y;
    drawerRef.current.style.transition = "none";
    drawerRef.current.style.transform = dist > 0 ? `translateY(${dist}px)` : "";
  }, []);

  const handleDragEnd = useCallback(
    (e: React.PointerEvent) => {
      if (!dragRef.current.dragging || !drawerRef.current) return;
      dragRef.current.dragging = false;
      const dist = e.clientY - dragRef.current.y;
      drawerRef.current.style.transition = "";
      drawerRef.current.style.transform = "";
      if (dist >= SWIPE_CLOSE_THRESHOLD) onOpenChange(false);
    },
    [onOpenChange]
  );

  // Mode inline : le panneau reste monté le temps de se replier.
  const [inlineMounted, setInlineMounted] = useState(isOpen);
  useEffect(() => {
    if (isOpen) setInlineMounted(true);
  }, [isOpen]);
  useLayoutEffect(() => {
    if (!inline || isOpen || !inlineMounted || !drawerRef.current) return;
    // Sans animation (mouvement réduit, environnement de test), démontage immédiat.
    const animation = getComputedStyle(drawerRef.current).animationName;
    if (!animation || animation === "none") setInlineMounted(false);
  }, [inline, isOpen, inlineMounted]);
  const handleInlineAnimationEnd = useCallback(
    (e: AnimationEvent<HTMLElement>) => {
      if (e.target === e.currentTarget && !isOpen) setInlineMounted(false);
    },
    [isOpen]
  );

  const labelContext: DrawerLabelContextValue = {
    isModal: !inline,
    titleId,
    subtitleId,
    setHasTitle,
    setHasSubtitle,
  };
  const labelledBy = !ariaLabel && hasTitle ? titleId : undefined;
  const describedBy = hasSubtitle ? subtitleId : undefined;

  if (inline) {
    if (!isOpen && !inlineMounted) return null;
    // Une largeur en pourcentage se calculerait sur le panneau, pas sur son conteneur :
    // le contenu suit alors la largeur au lieu d'être figé pendant l'animation.
    const freezeContent = sizeValue !== undefined && !sizeValue.includes("%");
    return (
      <DrawerLabelContext.Provider value={labelContext}>
        <section
          ref={drawerRef}
          id={id}
          className={drawerClasses}
          style={drawerStyle}
          data-state={isOpen ? "open" : "closed"}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          onAnimationEnd={handleInlineAnimationEnd}
        >
          <div className={freezeContent ? styles.inlineContent : styles.inlineContentFluid}>
            {children}
          </div>
        </section>
      </DrawerLabelContext.Provider>
    );
  }

  return (
    <DrawerLabelContext.Provider value={labelContext}>
      <ModalOverlay
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        isDismissable={isDismissable}
        isKeyboardDismissDisabled={isKeyboardDismissDisabled}
        className={isFirstInStack ? styles.overlay : styles.overlayTransparent}
        style={{ zIndex: `calc(var(--z-index-overlay) + ${Math.max(myIndex, 0) * 2})` }}
        modalClassName={styles.modal}
        modalStyle={{ zIndex: `calc(var(--z-index-modal) + ${Math.max(myIndex, 0) * 2})` }}
      >
        <AriaDialog
          ref={drawerRef}
          id={id}
          className={drawerClasses}
          style={drawerStyle}
          aria-label={ariaLabel}
          aria-describedby={describedBy}
        >
          {canSwipe && (
            <div
              className={styles.swipeHandle}
              onPointerDown={handleDragStart}
              onPointerMove={handleDragMove}
              onPointerUp={handleDragEnd}
              onPointerCancel={handleDragEnd}
            />
          )}
          {children}
        </AriaDialog>
      </ModalOverlay>
    </DrawerLabelContext.Provider>
  );
}

Drawer.displayName = "Drawer";

// -----------------------------------------------------------------------
// Sous-composants

export interface DrawerHeaderProps {
  /** Titre (texte : il donne son nom au drawer) ou contenu libre (ex. un champ de recherche). */
  children: ReactNode;
  /** Sous-titre sous le titre, relié au drawer par `aria-describedby`. */
  subtitle?: ReactNode;
  /** Affiche un bouton retour avant le titre (navigation interne au drawer). */
  onBack?: () => void;
  /** Libellé accessible du bouton retour. @default "Retour" */
  backLabel?: string;
  /** Actions secondaires, entre le titre et le bouton fermer (boutons `subtle` icône seule). */
  actions?: ReactNode;
  /** Affiche un bouton fermer. */
  onClose?: () => void;
  /** Libellé accessible du bouton fermer. @default "Fermer" */
  closeLabel?: string;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

/**
 * DrawerHeader — En-tête du drawer : retour, titre et sous-titre, actions, fermer.
 */
export function DrawerHeader({
  children,
  subtitle,
  onBack,
  backLabel = "Retour",
  actions,
  onClose,
  closeLabel = "Fermer",
  className,
  style,
}: DrawerHeaderProps): ReactElement {
  const { isModal, titleId, subtitleId, setHasTitle, setHasSubtitle } =
    useContext(DrawerLabelContext);
  const isTextTitle = typeof children === "string";
  const hasSubtitle = subtitle != null && subtitle !== false;

  useLayoutEffect(() => {
    // En overlay, `AriaHeading slot="title"` étiquette déjà le dialog.
    setHasTitle(isTextTitle && !isModal);
    return () => setHasTitle(false);
  }, [isTextTitle, isModal, setHasTitle]);
  useLayoutEffect(() => {
    setHasSubtitle(hasSubtitle);
    return () => setHasSubtitle(false);
  }, [hasSubtitle, setHasSubtitle]);

  const title = isTextTitle ? (
    isModal ? (
      <AriaHeading slot="title" className={styles.title}>
        {children}
      </AriaHeading>
    ) : (
      <h2 id={titleId} className={styles.title}>
        {children}
      </h2>
    )
  ) : (
    children
  );

  return (
    <div className={[styles.header, className].filter(Boolean).join(" ")} style={style}>
      {onBack && (
        <Button
          appearance="subtle"
          iconBefore="ArrowBack"
          aria-label={backLabel}
          onPress={onBack}
          className={styles.headerButton}
        />
      )}
      <div className={styles.titles}>
        {title}
        {hasSubtitle && (
          <p id={subtitleId} className={styles.subtitle}>
            {subtitle}
          </p>
        )}
      </div>
      {actions != null && <div className={styles.actions}>{actions}</div>}
      {onClose && (
        <Button
          appearance="subtle"
          iconBefore="CloseSmall"
          aria-label={closeLabel}
          onPress={onClose}
          className={styles.headerButton}
        />
      )}
    </div>
  );
}

DrawerHeader.displayName = "DrawerHeader";

export interface DrawerBodyProps {
  children: ReactNode;
  /** Classe CSS additionnelle, posée sur la zone défilante, pas sur le contenu. */
  className?: string;
}

/**
 * DrawerBody — Contenu défilant du drawer.
 *
 * La zone défilante est un `ScrollArea` : c'est le composant du DS pour « du
 * contenu qui déborde », on ne le redessine pas ici. Son ascenseur flotte
 * au-dessus du contenu. `visibility="auto"` : le pouce paraît au survol et
 * pendant le défilement, puis s'estompe. Au repos ce sont les ombres de
 * débordement qui disent qu'il reste du contenu, y compris au doigt.
 */
export function DrawerBody({ children, className }: DrawerBodyProps): ReactElement {
  return (
    <ScrollArea
      visibility="auto"
      hasOverflowShadows
      className={[styles.body, className].filter(Boolean).join(" ")}
    >
      {/* Le retrait vit sur le CONTENU : posé sur la racine du `ScrollArea`,
          il serait hors du défileur. */}
      <div className={styles.bodyContent}>{children}</div>
    </ScrollArea>
  );
}

DrawerBody.displayName = "DrawerBody";

export interface DrawerFooterProps {
  children: ReactNode;
  className?: string;
}

/**
 * DrawerFooter — Pied du drawer, toujours visible sous le contenu défilant.
 *
 * Les boutons d'action s'y posent dans un `ButtonGroup`, qui fixe leur écart. En bas d'écran
 * (`placement="bottom"`), `layout="column"` les empile sur toute la largeur, action principale en
 * haut.
 */
export function DrawerFooter({ children, className }: DrawerFooterProps): ReactElement {
  return <div className={[styles.footer, className].filter(Boolean).join(" ")}>{children}</div>;
}

DrawerFooter.displayName = "DrawerFooter";
