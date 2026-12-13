// AppIcon — Comète Design System
// Icône d'application d'un logiciel Comète, depuis @aexae/comete-logos.
import type { ReactElement } from "react";
import type { AppIconEntity } from "@aexae/comete-logos";
import { AppIcon as LogosAppIcon } from "@aexae/comete-logos";

// -----------------------------------------------------------------------
// Types publics

export type { AppIconEntity };

export interface AppIconProps {
  /** Logiciel représenté. @default "comete-software" */
  entity?: AppIconEntity;
  /** Côté de la tuile en pixels. Le pictogramme occupe 40/64 de la tuile. @default 64 */
  size?: number;
  /** Label accessible. Quand fourni, l'icône est exposée aux technologies d'assistance. */
  "aria-label"?: string;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Composant

/**
 * AppIcon — Comète Design System
 *
 * AppIcon représente un logiciel Comète par son pictogramme sur une tuile carrée, pour un lanceur,
 * un store ou un en-tête.
 *
 * Pour un onglet ou un favicon, utiliser Logo en format icon.
 *
 * La tuile prend la couleur de surface du thème, le pictogramme garde ses couleurs de marque.
 *
 * ```tsx
 * import { AppIcon } from "@aexae/comete-design-system";
 *
 * <AppIcon entity="ontime" />
 * <AppIcon entity="link" size={40} aria-label="Comète Link" />
 * ```
 *
 * @keywords icône d’application, app icon, tuile, lanceur, store, logiciel
 */
export function AppIcon({
  entity = "comete-software",
  size = 64,
  "aria-label": ariaLabel,
  className,
  style,
}: AppIconProps): ReactElement {
  const ariaProps: Record<string, string | boolean> = ariaLabel
    ? { "aria-label": ariaLabel, role: "img" }
    : { "aria-hidden": true };

  return (
    <span className={className} {...ariaProps} style={style}>
      <LogosAppIcon entity={entity} size={size} />
    </span>
  );
}

AppIcon.displayName = "AppIcon";
