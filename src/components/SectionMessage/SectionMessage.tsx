import type { CSSProperties, ReactElement, ReactNode } from "react";
import { Icon } from "../Icon";
import type { IconComponentProps, IconName } from "../Icon";
import styles from "./SectionMessage.module.css";

// ----------------------------------------------------------------------

export type SectionMessageAppearance =
  | "information"
  | "success"
  | "warning"
  | "critical"
  | "accentPurple"
  | "accentTeal"
  | "accentTurquoise"
  | "accentMagenta"
  | "accentBlueGrey";

export interface SectionMessageProps {
  /**
   * Visual appearance that conveys the intent of the message.
   * @default "information"
   */
  appearance?: SectionMessageAppearance;
  /** Optional title displayed above the content. */
  title?: string;
  /** Body content of the section message. */
  children?: ReactNode;
  /**
   * Actions rendered below the content (typically link-style buttons).
   * Use `<Button appearance="link" density="compact">` for each action.
   */
  actions?: ReactNode;
  /**
   * Custom icon override. Defaults to an icon matching the appearance.
   * Pass `null` to hide the icon entirely.
   */
  icon?: ReactNode | null;
  /** Additional CSS class. */
  className?: string;
  /** Inline styles. */
  style?: CSSProperties;
}

// ----------------------------------------------------------------------

const DEFAULT_ICONS: Record<SectionMessageAppearance, IconName> = {
  information: "Info",
  success: "CheckCircle",
  warning: "Warning",
  critical: "Report",
  accentPurple: "Help",
  accentTeal: "Help",
  accentTurquoise: "Help",
  accentMagenta: "Help",
  accentBlueGrey: "Help",
};

const ICON_COLORS: Record<SectionMessageAppearance, IconComponentProps["color"]> = {
  information: "information",
  success: "success",
  warning: "warning",
  critical: "critical",
  accentPurple: "accentPurple",
  accentTeal: "accentTeal",
  accentTurquoise: "accentTurquoise",
  accentMagenta: "accentMagenta",
  accentBlueGrey: "accentBlueGrey",
};

// ----------------------------------------------------------------------

/**
 * SectionMessage — Comète Design System
 *
 * SectionMessage signale une aide, un avertissement, une erreur ou un succès, à côté de la section
 * ou du formulaire concerné.
 *
 * Pour un message qui concerne toute l’application, utiliser Banner. Pour confirmer une action,
 * utiliser Snackbar.
 *
 * ```tsx
 * <SectionMessage appearance="warning" title="Attention">
 *   Vérifiez les informations avant de continuer.
 * </SectionMessage>
 * ```
 *
 * @keywords alerte, encart, callout, notice, avertissement, inline alert, message
 */
export function SectionMessage({
  appearance = "information",
  title,
  children,
  actions,
  icon,
  className,
  style,
}: SectionMessageProps): ReactElement {
  const resolvedIcon =
    icon === undefined ? (
      <Icon icon={DEFAULT_ICONS[appearance]} color={ICON_COLORS[appearance]} appearance="filled" />
    ) : (
      icon
    );

  return (
    <div
      className={[styles.sectionMessage, styles[appearance], className].filter(Boolean).join(" ")}
      style={style}
      role="group"
    >
      {resolvedIcon && <div className={styles.icon}>{resolvedIcon}</div>}
      <div className={styles.container}>
        {title && <div className={styles.title}>{title}</div>}
        {children && <div className={styles.content}>{children}</div>}
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </div>
  );
}
