// EventLogo — Comète Design System
// Cartouche d'un événement Comète, depuis @aexae/comete-logos.
import type { ReactElement } from "react";
import type { EventEntity, EventLogoTheme } from "@aexae/comete-logos";
import { EventLogo as LogosEventLogo } from "@aexae/comete-logos";

// -----------------------------------------------------------------------
// Types publics

export type { EventEntity, EventLogoTheme };

export interface EventLogoProps {
  /** Événement représenté. @default "club" */
  event?: EventEntity;
  /**
   * Fond sur lequel le cartouche est posé, pas le thème de la page : `light` (contour bleu nuit)
   * pour un fond clair, `dark` (pastille bleu nuit) pour un fond sombre. @default "light"
   */
  theme?: EventLogoTheme;
  /** Hauteur en pixels. La largeur s'adapte proportionnellement. @default 69 */
  size?: number;
  /** Label accessible. Quand fourni, le cartouche est exposé aux technologies d'assistance. */
  "aria-label"?: string;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Composant

/**
 * EventLogo — Comète Design System
 *
 * EventLogo affiche le cartouche d’un événement Comète, le Club ou le Café, en version claire ou
 * sombre selon le fond.
 *
 * Pour un logiciel de la gamme, utiliser Logo.
 *
 * Remplace les entités `club` et `cafe` du Logo, dépréciées.
 *
 * ```tsx
 * import { EventLogo } from "@aexae/comete-design-system";
 *
 * <EventLogo event="club" />
 * <EventLogo event="cafe" theme="dark" aria-label="Café Comète" />
 * ```
 *
 * @keywords événement, event, club, café, cartouche, badge
 */
export function EventLogo({
  event = "club",
  theme = "light",
  size = 69,
  "aria-label": ariaLabel,
  className,
  style,
}: EventLogoProps): ReactElement {
  const ariaProps: Record<string, string | boolean> = ariaLabel
    ? { "aria-label": ariaLabel, role: "img" }
    : { "aria-hidden": true };

  return (
    <span className={className} {...ariaProps} style={style}>
      <LogosEventLogo event={event} theme={theme} size={size} />
    </span>
  );
}

EventLogo.displayName = "EventLogo";
