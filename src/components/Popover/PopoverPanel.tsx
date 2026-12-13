// PopoverPanel — Comète Design System (interne)
// Panneau au style du Popover, rendu sur place plutôt qu'en portail.
import {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type HTMLAttributes,
} from "react";
import surfaceStyles from "./PopoverSurface.module.css";

/** Classe de la surface du Popover, pour un calque qui n'est pas un `PopoverPanel` (Spotlight). */
export const popoverSurfaceClassName: string = surfaceStyles.surface;

/** Mouvement d’entrée du Popover joué au montage, pour un calque qui n’est pas un Popover (Spotlight). */
export const popoverMotionOnMountClassName: string = surfaceStyles.motionOnMount;

/**
 * Fait passer le panneau dans la couche supérieure du navigateur, à l'endroit exact où son CSS
 * le plaçait, et l'y maintient quand la page défile ou change de taille.
 *
 * REASON: le panneau reste à sa place dans le DOM (focus, tabulation, thème du bloc), mais un
 * ancêtre qui rogne son contenu (`Card`, zone défilante) le coupait. La couche supérieure
 * échappe à tout rognage. Sans API Popover (anciens moteurs, jsdom), le panneau reste
 * positionné par son CSS, comme avant.
 */
function useTopLayer(ref: { current: HTMLDivElement | null }): void {
  useLayoutEffect(() => {
    const panel = ref.current;
    if (!panel || typeof panel.showPopover !== "function") return;
    const anchor = panel.offsetParent;
    if (!(anchor instanceof HTMLElement)) return;

    // `offsetLeft` et `offsetTop` ignorent la transformation de l'animation d'entrée,
    // contrairement à `getBoundingClientRect`.
    const offsetX = panel.offsetLeft + anchor.clientLeft;
    const offsetY = panel.offsetTop + anchor.clientTop;
    const gap = offsetY - anchor.offsetHeight;

    const place = (): void => {
      const box = anchor.getBoundingClientRect();
      const width = panel.offsetWidth;
      const height = panel.offsetHeight;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;

      let top = box.top + offsetY;
      const above = box.top - gap - height;
      // Pas la place dessous, mais la place dessus : le panneau s'ouvre vers le haut.
      if (top + height > viewportHeight && above >= 0) top = above;
      const left = Math.max(0, Math.min(box.left + offsetX, viewportWidth - width));

      panel.style.setProperty("--_panel-top", `${top}px`);
      panel.style.setProperty("--_panel-left", `${left}px`);
    };

    panel.setAttribute("popover", "manual");
    panel.setAttribute("data-top-layer", "");
    panel.showPopover();
    place();

    window.addEventListener("scroll", place, { capture: true, passive: true });
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
    };
  }, [ref]);
}

/**
 * Panneau au style du Popover (surface, double contour, rayon, élévation), rendu à sa place dans
 * le DOM. Sert aux sélecteurs en mode éditable : le champ garde le focus pendant la saisie et la
 * touche Tab passe du champ au calendrier, ce qu'un Popover rendu en portail ne permet pas.
 * Il entre avec le même mouvement que le Popover. Le composant qui l'emploie le positionne en
 * CSS par rapport à son parent positionné. Le panneau reprend cette position dans la couche
 * supérieure du navigateur, pour ne pas être rogné par un ancêtre.
 */
export const PopoverPanel = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function PopoverPanel({ className, ...props }, ref) {
    const panelRef = useRef<HTMLDivElement>(null);
    useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(ref, () => panelRef.current);
    useTopLayer(panelRef);

    return (
      <div
        ref={panelRef}
        {...props}
        className={[surfaceStyles.surface, surfaceStyles.motionOnMount, className]
          .filter(Boolean)
          .join(" ")}
      />
    );
  }
);
