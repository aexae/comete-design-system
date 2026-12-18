// Kbd — Comète Design System
// Touche ou raccourci clavier dans une phrase.
import type React from "react";
import type { ReactElement, ReactNode } from "react";
import styles from "./Kbd.module.css";

// -----------------------------------------------------------------------
// Types publics

/** Taille de la touche, un cran sous le texte voisin : `s` pour 12 px, `m` pour 14 px, `l` pour 16 px. */
export type KbdSize = "s" | "m" | "l";

export interface KbdProps {
  /** Nom de la touche, tel qu’il est inscrit sur le clavier (Ctrl, Maj, Échap, S). */
  children: ReactNode;
  /**
   * Taille de la touche, à choisir d’après le texte qui l’entoure : `s` dans un texte de 12 px,
   * `m` dans un texte de 14 px, `l` dans un texte de 16 px.
   * @default "m"
   */
  size?: KbdSize;
  /** Nom accessible, quand la touche est un symbole seul comme ⌘ ou ⇧. */
  "aria-label"?: string;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

const SIZE_CLASS: Record<KbdSize, string | undefined> = {
  s: styles.sizeS,
  m: styles.sizeM,
  l: styles.sizeL,
};

// -----------------------------------------------------------------------
// Composant

/**
 * Kbd — Comète Design System
 *
 * Kbd affiche une touche ou un raccourci clavier dans une phrase, comme Ctrl + S.
 *
 * Pour une valeur ou un identifiant, utiliser Code.
 *
 * ```tsx
 * import { Kbd } from "@aexae/comete-design-system";
 *
 * <p>Appuyez sur <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd> pour enregistrer.</p>
 * ```
 *
 * @keywords kbd, touche, raccourci clavier, raccourci, keyboard, shortcut, hotkey, clavier
 */
export function Kbd({
  children,
  size = "m",
  "aria-label": ariaLabel,
  className,
  style,
}: KbdProps): ReactElement {
  return (
    <kbd
      className={[styles.kbd, SIZE_CLASS[size], className].filter(Boolean).join(" ")}
      style={style}
      aria-label={ariaLabel}
    >
      {children}
    </kbd>
  );
}

Kbd.displayName = "Kbd";
