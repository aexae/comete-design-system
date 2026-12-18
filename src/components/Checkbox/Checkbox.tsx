// Checkbox — Comète Design System
// Case à cocher accessible, seule ou en groupe (CheckboxGroup).
import type React from "react";
import { useId, type ReactElement, type ReactNode } from "react";
import {
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  FieldError,
  Label,
  Text,
  type CheckboxProps as AriaCheckboxProps,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
} from "react-aria-components";
import { DensityProvider, useDensity, type Density } from "../../contexts/DensityContext.js";
import { CheckboxIndicator } from "./CheckboxIndicator.js";
import styles from "./Checkbox.module.css";

// -----------------------------------------------------------------------
// Types publics

export type CheckboxDensity = Density;
export type CheckboxGroupOrientation = "vertical" | "horizontal";

export interface CheckboxProps extends Omit<
  AriaCheckboxProps,
  "className" | "style" | "children" | "isSelected" | "defaultSelected"
> {
  /** État coché (contrôlé). */
  isChecked?: boolean;
  /** État coché initial (non contrôlé). */
  defaultChecked?: boolean;
  /**
   * Libellé, cliquable avec la case. Accepte un lien, par exemple « J’accepte les
   * conditions » avec un lien sur « conditions ». Sans libellé visible, fournir `aria-label`.
   */
  label?: ReactNode;
  /** Texte d’aide sous le libellé, relié à la case par `aria-describedby` (hors du nom). */
  description?: ReactNode;
  /** Message affiché sous la case quand `isInvalid` est vrai, relié par `aria-describedby`. */
  errorMessage?: ReactNode;
  /**
   * Densité : taille de la case, de la zone et du libellé. Si non fournie : celle d’un
   * `DensityProvider` ou d’un CheckboxGroup parent, sinon `"default"`.
   */
  density?: CheckboxDensity;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

export interface CheckboxGroupProps extends Omit<
  AriaCheckboxGroupProps,
  "className" | "style" | "children"
> {
  /** Cases du groupe. */
  children: ReactNode;
  /** Légende du groupe, la question posée. Sans légende visible, fournir `aria-label`. */
  label?: ReactNode;
  /** Texte d’aide sous la légende, relié au groupe. */
  description?: ReactNode;
  /** Message affiché sous les cases quand le groupe est invalide, relié au groupe. */
  errorMessage?: ReactNode;
  /** Cases en colonne (par défaut) ou en ligne, pour 2 ou 3 options courtes. */
  orientation?: CheckboxGroupOrientation;
  /** Densité du groupe, transmise aux cases. */
  density?: CheckboxDensity;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

const DENSITY_CLASS: Record<Density, string | undefined> = {
  compact: styles.compact,
  default: styles.default,
  touch: styles.touch,
};

const isPresent = (node: ReactNode): boolean => node !== undefined && node !== null;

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
  errorMessage,
  density,
  isRequired,
  isChecked,
  defaultChecked,
  className,
  style,
  "aria-describedby": ariaDescribedBy,
  ...ariaProps
}: CheckboxProps): ReactElement {
  const resolvedDensity = useDensity(density);
  const id = useId();
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const hasDescription = isPresent(description);
  const showError = ariaProps.isInvalid === true && isPresent(errorMessage);
  const describedBy =
    [ariaDescribedBy, hasDescription ? descriptionId : undefined, showError ? errorId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  // La description et le message sont hors du <label> : le nom accessible de la case reste le
  // seul libellé, la description et l'erreur sont annoncées à part (aria-describedby).
  return (
    <div
      className={[styles.root, DENSITY_CLASS[resolvedDensity], className].filter(Boolean).join(" ")}
      style={style}
      data-disabled={ariaProps.isDisabled === true || undefined}
    >
      <AriaCheckbox
        className={styles.checkbox}
        isRequired={isRequired}
        isSelected={isChecked}
        defaultSelected={defaultChecked}
        aria-describedby={describedBy}
        {...ariaProps}
      >
        {({
          isSelected,
          isIndeterminate,
          isInvalid,
          isReadOnly,
          isHovered,
          isPressed,
          isFocusVisible,
        }) => (
          <>
            <CheckboxIndicator
              appearance={isIndeterminate ? "indeterminate" : isSelected ? "checked" : "unchecked"}
              density={resolvedDensity}
              isInvalid={isInvalid}
              isReadOnly={isReadOnly}
              isHovered={isHovered}
              isPressed={isPressed}
              isFocusVisible={isFocusVisible}
            />
            {isPresent(label) && (
              <span className={styles.label}>
                {label}
                {isRequired === true && (
                  <span className={styles.required} aria-hidden="true">
                    *
                  </span>
                )}
              </span>
            )}
          </>
        )}
      </AriaCheckbox>
      {hasDescription && (
        <span id={descriptionId} className={styles.description}>
          {description}
        </span>
      )}
      {showError && (
        <span id={errorId} className={styles.message}>
          {errorMessage}
        </span>
      )}
    </div>
  );
}

Checkbox.displayName = "Checkbox";

/**
 * CheckboxGroup — Comète Design System
 *
 * CheckboxGroup fait choisir plusieurs options non exclusives, validées avec le formulaire.
 *
 * Pour un choix unique, utiliser RadioGroup. Pour filtrer tout de suite une vue, utiliser
 * ToggleButtonGroup.
 *
 * ```tsx
 * <CheckboxGroup label="Notifications" value={value} onChange={setValue}>
 *   <Checkbox value="email" label="E-mail" />
 *   <Checkbox value="sms" label="SMS" />
 * </CheckboxGroup>
 * ```
 *
 * @keywords groupe de cases à cocher, cases à cocher, choix multiple, checkbox group, options
 */
export function CheckboxGroup({
  children,
  label,
  description,
  errorMessage,
  orientation = "vertical",
  density,
  isRequired,
  className,
  style,
  ...ariaProps
}: CheckboxGroupProps): ReactElement {
  const resolvedDensity = useDensity(density);
  return (
    <AriaCheckboxGroup
      className={[styles.group, DENSITY_CLASS[resolvedDensity], className]
        .filter(Boolean)
        .join(" ")}
      style={style}
      isRequired={isRequired}
      {...ariaProps}
    >
      {isPresent(label) && (
        <Label className={styles.groupLabel}>
          {label}
          {isRequired === true && (
            <span className={styles.required} aria-hidden="true">
              {" *"}
            </span>
          )}
        </Label>
      )}
      {isPresent(description) && (
        <Text slot="description" className={styles.groupDescription}>
          {description}
        </Text>
      )}
      <DensityProvider density={resolvedDensity}>
        <div
          className={[styles.items, orientation === "horizontal" ? styles.horizontal : undefined]
            .filter(Boolean)
            .join(" ")}
        >
          {children}
        </div>
      </DensityProvider>
      {isPresent(errorMessage) && (
        <FieldError className={styles.message}>{errorMessage}</FieldError>
      )}
    </AriaCheckboxGroup>
  );
}

CheckboxGroup.displayName = "CheckboxGroup";
