// Scène de présentation partagée par les stories BottomNav, Page.Bar et Page.Toolbar,
// calquée sur les cadres de présentation Figma : le composant est posé, à largeur fixe,
// sur un voile arrondi et centré dans le viewport Storybook (`layout: "centered"`).
import type { ReactElement, ReactNode } from "react";
import type { Decorator } from "@storybook/react-vite";
import css from "./_stage.module.css";

/**
 * Largeur du composant dans la scène.
 * - `phone` — 336 px (largeur Figma de la BottomNav), sous `BREAKPOINTS.tablet` :
 *   la Page y prend sa variante compacte.
 * - `mobile` — 400 px (largeur Figma de la toolbar compacte), sous `BREAKPOINTS.tablet`.
 * - `desktop` — 608 px, au-dessus de `BREAKPOINTS.tablet` : variante large.
 * - `wide` — 768 px, pour une toolbar complète.
 */
export type StageWidth = "phone" | "mobile" | "desktop" | "wide";

/** Cadre de présentation façon Figma : voile `surface/mask`, padding 32, rayon 16, élévation. */
export function ComponentStage({
  width,
  children,
}: {
  width: StageWidth;
  children: ReactNode;
}): ReactElement {
  return (
    <div className={css["frame"]}>
      <div className={`${css["content"]} ${css[width]}`}>{children}</div>
    </div>
  );
}

/**
 * Placeholder du contenu d'une page : remplace les exemples de contenu dans les stories
 * de gabarit, pour que la story montre la mise en page et non un contenu inventé.
 */
export function ContentPlaceholder({
  label = "Contenu de la page",
  fill = false,
}: {
  label?: string;
  /** Occupe presque toute la hauteur du viewport (page plein écran). */
  fill?: boolean;
}): ReactElement {
  return <div className={`${css["placeholder"]} ${fill ? css["fill"] : ""}`}>{label}</div>;
}

/**
 * Décorateur des stories « Layout » : padding vertical seulement. À combiner avec
 * `layout: "fullscreen"` pour que le composant touche les bords gauche et droit du
 * viewport, comme dans une page (le `padded` de Storybook ajoute 1rem sur les 4 côtés).
 */
export const withBlockPadding: Decorator = (Story) => (
  <div className={css["blockPadding"]}>
    <Story />
  </div>
);
