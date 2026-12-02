// CardGroup — Comète Design System
// Groupe de cartes sélectionnables : boutons radio (choix unique) ou cases à cocher (choix multiple).
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { createContext } from "react";
import { CheckboxGroup, RadioGroup } from "react-aria-components";
import styles from "./Card.module.css";

// -----------------------------------------------------------------------
// Types publics

export type CardGroupSelectionMode = "single" | "multiple";

interface CardGroupBaseProps {
  /** Cartes du groupe, chacune avec une `value`. */
  children: ReactNode;
  /** Nom accessible du groupe (obligatoire sans libellé visible relié par `aria-labelledby`). */
  "aria-label"?: string;
  /** Identifiant d'un libellé visible qui nomme le groupe. */
  "aria-labelledby"?: string;
  /** Désactive toutes les cartes du groupe. @default false */
  isDisabled?: boolean;
  /** Classe CSS additionnelle (mise en page : grille, pile…). */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

export interface CardGroupSingleProps extends CardGroupBaseProps {
  /** Choix unique : chaque carte est un bouton radio. */
  selectionMode: "single";
  /** Valeur sélectionnée (contrôlé). */
  value?: string | null;
  /** Valeur sélectionnée au départ (non contrôlé). */
  defaultValue?: string;
  /** Changement de sélection. */
  onChange?: (value: string) => void;
}

export interface CardGroupMultipleProps extends CardGroupBaseProps {
  /** Choix multiple : chaque carte est une case à cocher. */
  selectionMode: "multiple";
  /** Valeurs sélectionnées (contrôlé). */
  value?: string[];
  /** Valeurs sélectionnées au départ (non contrôlé). */
  defaultValue?: string[];
  /** Changement de sélection. */
  onChange?: (value: string[]) => void;
}

export type CardGroupProps = CardGroupSingleProps | CardGroupMultipleProps;

/** Contexte lu par `Card` pour se rendre en bouton radio ou en case à cocher. */
export const CardGroupContext = createContext<{ selectionMode: CardGroupSelectionMode } | null>(
  null
);

// -----------------------------------------------------------------------
// Composant

/**
 * CardGroup — Comète Design System
 *
 * Rend un ensemble de `Card` sélectionnables. En `selectionMode="single"`, le groupe est
 * un groupe de boutons radio (flèches pour naviguer). En `"multiple"`, chaque carte est
 * une case à cocher (Tab pour naviguer, Espace pour cocher). Une carte sélectionnée porte
 * une bordure de sélection, distincte de l'anneau de focus.
 *
 * ```tsx
 * <CardGroup selectionMode="single" aria-label="Formule" defaultValue="pro">
 *   <Card value="essentiel">…</Card>
 *   <Card value="pro">…</Card>
 * </CardGroup>
 * ```
 */
export function CardGroup(props: CardGroupProps): ReactElement {
  const classNames = [styles.group, props.className].filter(Boolean).join(" ");
  const common = {
    "aria-label": props["aria-label"],
    "aria-labelledby": props["aria-labelledby"],
    isDisabled: props.isDisabled,
    className: classNames,
    style: props.style,
  };

  if (props.selectionMode === "single") {
    return (
      <CardGroupContext.Provider value={{ selectionMode: "single" }}>
        <RadioGroup
          {...common}
          value={props.value}
          defaultValue={props.defaultValue}
          onChange={props.onChange}
        >
          {props.children}
        </RadioGroup>
      </CardGroupContext.Provider>
    );
  }

  return (
    <CardGroupContext.Provider value={{ selectionMode: "multiple" }}>
      <CheckboxGroup
        {...common}
        value={props.value}
        defaultValue={props.defaultValue}
        onChange={props.onChange}
      >
        {props.children}
      </CheckboxGroup>
    </CardGroupContext.Provider>
  );
}

CardGroup.displayName = "CardGroup";
