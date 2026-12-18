// Code — Comète Design System
// Fragment technique dans une phrase, statique ou cliquable.
import type React from "react";
import type { ReactElement, ReactNode } from "react";
import { Button as AriaButton, type PressEvent } from "react-aria-components";
import { FocusRing } from "../FocusRing/FocusRing.js";
import styles from "./Code.module.css";

// -----------------------------------------------------------------------
// Types publics

export interface CodeProps {
  /** Contenu du fragment de code. */
  children: ReactNode;
  /**
   * Action au clic, comme insérer la rubrique dans une formule. Avec cette prop, Code devient un
   * bouton (survol, clic, focus clavier). Sans elle, il reste un élément `<code>` statique.
   */
  onPress?: (e: PressEvent) => void;
  /**
   * Fragment cliquable marqué actif, comme la rubrique en cours dans une formule. Annoncé comme
   * bouton enfoncé (`aria-pressed`). Sans effet sur un Code statique.
   */
  isSelected?: boolean;
  /** Action indisponible. Sans effet sur un Code statique. */
  isDisabled?: boolean;
  /** Nom accessible du bouton, quand le texte seul ne dit pas l’action. */
  "aria-label"?: string;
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
 * Code met en évidence un fragment technique dans une phrase, comme un nom de variable ou une
 * rubrique de paie.
 *
 * Pour un statut ou une catégorie, utiliser Tag. Pour mettre un mot en valeur, utiliser Text.
 *
 * ```tsx
 * import { Code } from "@aexae/comete-design-system";
 *
 * <p>La propriété <Code>font-size</Code> accepte des valeurs en rem.</p>
 * <Code onPress={() => insert("CP")}>Jours de congé payés</Code>
 * ```
 *
 * @keywords code, inline code, chasse fixe, monospace, variable, identifiant, valeur, rubrique, formule, snippet
 */
export function Code({
  children,
  onPress,
  isSelected,
  isDisabled,
  "aria-label": ariaLabel,
  className,
  style,
}: CodeProps): ReactElement {
  if (onPress === undefined) {
    return (
      <code className={[styles.code, className].filter(Boolean).join(" ")} style={style}>
        {children}
      </code>
    );
  }

  return (
    <AriaButton
      className={[styles.code, styles.interactive, className].filter(Boolean).join(" ")}
      style={style}
      onPress={onPress}
      isDisabled={isDisabled}
      aria-label={ariaLabel}
      aria-pressed={isSelected}
      data-selected={isSelected === true || undefined}
    >
      {({ isFocusVisible }) => (
        <>
          <code className={styles.content}>{children}</code>
          {isFocusVisible && <FocusRing borderRadius={3} />}
        </>
      )}
    </AriaButton>
  );
}

Code.displayName = "Code";
