// CheckboxIndicator — Comète Design System
// Case seule, sans libellé, partagée par Checkbox et par l'option multiple du Menu.
import type { ReactElement } from "react";
import type { Density } from "../../contexts/DensityContext.js";
import { FocusRing } from "../FocusRing/FocusRing.js";
import { Icon } from "../Icon/Icon.js";
import styles from "./CheckboxIndicator.module.css";

export type CheckboxIndicatorAppearance = "unchecked" | "checked" | "indeterminate";

export interface CheckboxIndicatorProps {
  appearance: CheckboxIndicatorAppearance;
  density: Density;
  isInvalid?: boolean;
  isReadOnly?: boolean;
  isHovered?: boolean;
  isPressed?: boolean;
  isFocusVisible?: boolean;
  className?: string;
}

const DENSITY_CLASS: Record<Density, string | undefined> = {
  compact: styles.compact,
  default: styles.default,
  touch: styles.touch,
};

/**
 * Rendu de la case (contour, fond, coche ou tiret, halo de survol), piloté par les tokens
 * `--checkbox-*`. Décoratif (`aria-hidden`) : l'état est porté par l'élément interactif parent.
 * Équivaut à `Code parts / <CheckboxIndicator>` dans Figma.
 */
export function CheckboxIndicator({
  appearance,
  density,
  isInvalid = false,
  isReadOnly = false,
  isHovered = false,
  isPressed = false,
  isFocusVisible = false,
  className,
}: CheckboxIndicatorProps): ReactElement {
  // Une case en lecture seule ne réagit ni au survol ni au clic.
  const interactive = !isReadOnly;
  return (
    <span
      aria-hidden="true"
      className={[styles.indicator, DENSITY_CLASS[density], className].filter(Boolean).join(" ")}
      data-appearance={appearance}
      data-invalid={isInvalid || undefined}
      data-readonly={isReadOnly || undefined}
      data-hovered={(interactive && isHovered) || undefined}
      data-pressed={(interactive && isPressed) || undefined}
    >
      <span className={styles.box}>
        {isFocusVisible && <FocusRing borderRadius={2} position="outside" offset={1} />}
        {appearance !== "unchecked" && (
          <Icon
            icon={appearance === "checked" ? "Check" : "Remove"}
            spacing="none"
            className={styles.mark}
          />
        )}
      </span>
    </span>
  );
}
