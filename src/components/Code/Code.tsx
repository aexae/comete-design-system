// Code — Comète Design System
// Met en évidence des fragments de code inline dans le texte.
import type { ReactElement, ReactNode } from "react";
import styles from "./Code.module.css";

// -----------------------------------------------------------------------
// Types publics

export interface CodeProps {
  /** Contenu du fragment de code. */
  children: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Composant

/**
 * Code — Comète Design System
 *
 * Fragment technique dans une phrase : nom de variable, valeur, raccourci clavier, identifiant.
 * Pas pour un bloc de code multiligne ni pour simplement mettre en gras : utiliser Text.
 *
 * ```tsx
 * import { Code } from "@aexae/comete-design-system";
 *
 * <p>La propriété <Code>font-size</Code> accepte des valeurs en rem.</p>
 * ```
 */
export function Code({ children, className, style }: CodeProps): ReactElement {
  return (
    <code className={[styles.code, className].filter(Boolean).join(" ")} style={style}>
      {children}
    </code>
  );
}

Code.displayName = "Code";
