import type { ReactElement } from "react";
import type { IllustrationName, IllustrationProps } from "@aexae/comete-illustrations";
import { illustrationRegistry } from "@aexae/comete-illustrations";
import styles from "./Illustration.module.css";

// ----------------------------------------------------------------------

export type { IllustrationName };

export type IllustrationSize = 128 | 256 | 512;

export interface IllustrationComponentProps {
  /** Name of the illustration to render. Must match an export from @aexae/comete-illustrations. */
  illustration: IllustrationName;
  /** Rendered size in pixels (width & height). @default 256 */
  size?: IllustrationSize;
  /**
   * Accessible label. When provided the illustration is exposed to assistive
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
 * Illustration — Comète Design System
 *
 * Image narrative en couleurs, pour un état vide, un succès, une erreur ou un onboarding, souvent
 * dans un InformativeState. Pas pour un pictogramme fonctionnel (Icon) ni une marque (Logo).
 *
 * ```tsx
 * import { Illustration } from "@aexae/comete-design-system";
 *
 * <Illustration illustration="Empty" />
 * <Illustration illustration="ForbiddenAccess" size={128} aria-label="Accès refusé" />
 * ```
 */
export function Illustration({
  illustration,
  size = 256,
  "aria-label": ariaLabel,
  className,
  style,
}: IllustrationComponentProps): ReactElement | null {
  const IllustrationComponent = illustrationRegistry[illustration];

  const illustrationProps: IllustrationProps = { width: size, height: size };

  const classNames = [styles.illustration, className].filter(Boolean).join(" ");

  const ariaProps: Record<string, string | boolean> = ariaLabel
    ? { "aria-label": ariaLabel, role: "img" }
    : { "aria-hidden": true };

  return (
    <span className={classNames} {...ariaProps} style={style}>
      <IllustrationComponent {...illustrationProps} />
    </span>
  );
}

Illustration.displayName = "Illustration";
