// Checkbox — Comète Design System
// Case à cocher accessible avec label et description optionnels.
import type React from "react";
import type { ReactElement } from "react";
import {
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  type CheckboxProps as AriaCheckboxProps,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
} from "react-aria-components";
import { FocusRing } from "../FocusRing/FocusRing.js";
import styles from "./Checkbox.module.css";

// -----------------------------------------------------------------------
// Types publics

export interface CheckboxProps extends Omit<
  AriaCheckboxProps,
  "className" | "style" | "children" | "isSelected" | "defaultSelected"
> {
  /** État coché (contrôlé). */
  isChecked?: boolean;
  /** État coché initial (non contrôlé). */
  defaultChecked?: boolean;
  /** Texte du label. */
  label?: string;
  /** Texte d'aide affiché sous le label. */
  description?: string;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

export interface CheckboxGroupProps extends Omit<
  AriaCheckboxGroupProps,
  "className" | "style" | "children"
> {
  /** Checkbox items. */
  children: React.ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Icônes inline — fidèles au design Figma (14×14 dans un viewBox 16×16)

function IconUnchecked() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="13" height="13" rx="1.5" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function IconChecked() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect width="16" height="16" rx="2.5" fill="currentColor" />
      <path
        className={styles.innerMark}
        d="M6.5 11.5L3.5 8.5L4.75 7.25L6.5 9L11.25 4.25L12.5 5.5L6.5 11.5Z"
      />
    </svg>
  );
}

function IconIndeterminate() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect width="16" height="16" rx="2.5" fill="currentColor" />
      <rect className={styles.innerMark} x="4" y="7" width="8" height="2" rx="0.5" />
    </svg>
  );
}

// -----------------------------------------------------------------------
// Composant

/**
 * Checkbox — Comète Design System
 *
 * Checkbox coche ou décoche une option indépendante, prise en compte à la validation du
 * formulaire, ou sélectionne des lignes.
 *
 * Pour un réglage à effet immédiat, utiliser Switch. Pour un choix exclusif, utiliser RadioGroup.
 *
 * ```tsx
 * import { Checkbox } from "@aexae/comete-design-system";
 *
 * <Checkbox label="Accepter les conditions" isRequired />
 * ```
 *
 * @keywords case à cocher, cocher, sélection multiple, option, checkbox
 */
export function Checkbox({
  label,
  description,
  isRequired,
  isChecked,
  defaultChecked,
  className,
  style,
  ...ariaProps
}: CheckboxProps): ReactElement {
  return (
    <AriaCheckbox
      className={[styles.checkbox, className].filter(Boolean).join(" ")}
      style={style}
      isRequired={isRequired}
      isSelected={isChecked}
      defaultSelected={defaultChecked}
      {...ariaProps}
    >
      {({ isSelected, isIndeterminate, isFocusVisible }) => (
        <>
          <span className={styles.indicator}>
            <span className={styles.iconWrapper}>
              {isFocusVisible && <FocusRing borderRadius={3} position="outside" offset={1} />}
              {isIndeterminate ? (
                <IconIndeterminate />
              ) : isSelected ? (
                <IconChecked />
              ) : (
                <IconUnchecked />
              )}
            </span>
          </span>
          {(label !== undefined || description !== undefined) && (
            <span className={styles.labelGroup}>
              {label !== undefined && (
                <span className={styles.labelRow}>
                  <span className={styles.label}>{label}</span>
                  {isRequired && <span className={styles.required}>*</span>}
                </span>
              )}
              {description !== undefined && (
                <span className={styles.description}>{description}</span>
              )}
            </span>
          )}
        </>
      )}
    </AriaCheckbox>
  );
}

Checkbox.displayName = "Checkbox";

/**
 * CheckboxGroup — Comète Design System
 *
 * Groupe de cases à cocher pour choisir plusieurs options non exclusives, validées avec le
 * formulaire. Pas pour un choix unique (RadioGroup) ni un filtre instantané toujours visible
 * (ToggleButtonGroup).
 *
 * ```tsx
 * <CheckboxGroup aria-label="Préférences" value={value} onChange={setValue}>
 *   <Checkbox value="a" label="Option A" />
 *   <Checkbox value="b" label="Option B" />
 * </CheckboxGroup>
 * ```
 */
export function CheckboxGroup({
  children,
  className,
  style,
  ...ariaProps
}: CheckboxGroupProps): ReactElement {
  return (
    <AriaCheckboxGroup
      className={[styles.group, className].filter(Boolean).join(" ")}
      style={style}
      {...ariaProps}
    >
      {children}
    </AriaCheckboxGroup>
  );
}

CheckboxGroup.displayName = "CheckboxGroup";
