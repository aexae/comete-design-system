// PopoverPanel — Comète Design System (interne)
// Panneau au style du Popover, rendu sur place plutôt qu'en portail.
import { forwardRef, type HTMLAttributes } from "react";
import surfaceStyles from "./PopoverSurface.module.css";

/** Classe de la surface du Popover, pour un calque qui n'est pas un `PopoverPanel` (Spotlight). */
export const popoverSurfaceClassName: string = surfaceStyles.surface;

/**
 * Panneau au style du Popover (surface, double contour, rayon, élévation), rendu à sa place dans
 * le DOM. Sert aux sélecteurs en mode éditable : le champ garde le focus pendant la saisie et la
 * touche Tab passe du champ au calendrier, ce qu'un Popover rendu en portail ne permet pas.
 * Il entre avec le même mouvement que le Popover. Le positionnement reste au composant qui
 * l'emploie.
 */
export const PopoverPanel = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function PopoverPanel({ className, ...props }, ref) {
    return (
      <div
        ref={ref}
        {...props}
        className={[surfaceStyles.surface, surfaceStyles.motionOnMount, className]
          .filter(Boolean)
          .join(" ")}
      />
    );
  }
);
