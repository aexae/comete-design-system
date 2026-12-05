import type { ReactElement } from "react";
import type { IconColor, IconName, IconProps, IconSpacing, IconVariant } from "@aexae/comete-icons";
import { iconRegistry } from "@aexae/comete-icons";
import styles from "./Icon.module.css";

// ----------------------------------------------------------------------

export type { IconName };

export type IconAppearance = IconVariant;

export interface IconComponentProps {
  /** Name of the icon to render. Must match an export from @aexae/comete-icons. */
  icon: IconName;
  /** Icon style appearance. @default "outlined" */
  appearance?: IconAppearance;
  /** Semantic color mapped to design tokens. @default "default" */
  color?: IconColor;
  /** Rendered size in pixels. @default 24 */
  size?: number;
  /**
   * Internal spacing of the SVG (viewBox).
   * - "default" — icon with padding (viewBox 0 0 24 24)
   * - "none" — icon without padding (viewBox 0 0 16 16)
   * @default "default"
   */
  spacing?: IconSpacing;
  /**
   * Accessible label. When provided the icon is exposed to assistive
   * technologies via `aria-label`; otherwise it is treated as decorative
   * (`aria-hidden="true"`).
   */
  "aria-label"?: string;
  /** Additional CSS class applied to the wrapper `<span>`. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// ----------------------------------------------------------------------

/**
 * Icon — Comète Design System
 *
 * Pictogramme de la bibliothèque Comète, qui renforce une action, un statut ou un libellé. Pas
 * pour une icône mise en avant sur une tuile (IconTile), une image narrative (Illustration) ou une
 * marque (Logo).
 *
 * ```tsx
 * import { Icon } from "@aexae/comete-design-system";
 *
 * <Icon icon="Check" color="success" />
 * <Icon icon="Warning" appearance="filled" size={16} aria-label="Attention" />
 * ```
 */
export function Icon({
  icon,
  appearance = "outlined",
  color,
  size = 24,
  spacing = "default",
  "aria-label": ariaLabel,
  className,
  style,
}: IconComponentProps): ReactElement | null {
  const IconComponent = iconRegistry[icon];

  // Couleur explicite > "default". Dans un champ désactivé, l'icône garde sa
  // couleur : InputContainer estompe tout le champ par opacité.
  const resolvedColor: IconColor = color ?? "default";

  const iconProps: IconProps = { variant: appearance, color: resolvedColor, size, spacing };

  const classNames = [styles.icon, className].filter(Boolean).join(" ");

  const ariaProps: Record<string, string | boolean> = ariaLabel
    ? { "aria-label": ariaLabel, role: "img" }
    : { "aria-hidden": true };

  return (
    <span className={classNames} {...ariaProps} style={style}>
      <IconComponent {...iconProps} />
    </span>
  );
}

Icon.displayName = "Icon";
