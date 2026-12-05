// Blanket — overlay plein écran semi-transparent (derrière modales, drawers, etc.)
import type { ReactElement } from "react";
import styles from "./Blanket.module.css";

// -----------------------------------------------------------------------
// Types publics

export interface BlanketProps {
  /** Callback déclenché lors d'un clic sur l'overlay (ex : fermer la modale). */
  onClick?: () => void;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Composant

/**
 * Blanket — Comète Design System
 *
 * Voile semi-transparent qui couvre la page derrière un calque et capte le clic extérieur. Pour un
 * calque sur mesure. Pas pour ModalDialog ou Drawer, qui ont déjà le leur.
 *
 * ```tsx
 * // Overlay simple
 * <Blanket />
 *
 * // Overlay cliquable (ex : fermer une modale au clic)
 * <Blanket onClick={() => setOpen(false)} />
 * ```
 *
 * @param onClick - Appelé quand l'utilisateur clique sur l'overlay
 */
export function Blanket({ onClick, className, style }: BlanketProps): ReactElement {
  return (
    <div
      className={[styles.blanket, className].filter(Boolean).join(" ")}
      role="presentation"
      onClick={onClick}
      style={style}
    />
  );
}
