// Avatar — Comète Design System
import React from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import type { IconName } from "@aexae/comete-icons";
import { Icon } from "../Icon/index.js";
import { Badge } from "../Badge/index.js";
import { FocusRing, type FocusRingBorderRadius } from "../FocusRing/index.js";
import styles from "./Avatar.module.css";

// ----------------------------------------------------------------------

export type AvatarSize =
  "xsmall" | "small" | "medium" | "large" | "xlarge" | "xxlarge" | "xxxlarge";

/**
 * Couleurs de l'avatar — **catégorielles**, jamais un statut.
 *
 * Un avatar IDENTIFIE, il ne juge pas : la couleur y distingue une
 * personne, un fil de discussion, une équipe. Elle ne doit jamais dire
 * « tout va bien » ou « attention » — c'est le rôle du `presence`, du
 * `notification` ou d'un `Tag` à côté. Même famille que
 * `TagCategoryColor`, et mêmes jetons de texte que `TextColor` : un nom
 * d'auteur en `accentPurple` tombe exactement sur la couleur de son
 * avatar en `accentPurple`.
 *
 * Voir `docs/adr/0002-semantique-couleurs-statut.md`.
 */
export type AvatarColor =
  | "neutral"
  | "comete"
  | "accentPurple"
  | "accentTeal"
  | "accentTurquoise"
  | "accentMagenta"
  | "accentBlueGrey";

export interface AvatarProps {
  /** Size. @default "medium" */
  size?: AvatarSize;
  /**
   * Couleur de fond et du contenu, quand l'avatar montre des initiales ou
   * une icône. Sans effet sur une photo, qui couvre le fond.
   *
   * `isSelected` l'emporte : un avatar sélectionné reste sélectionné,
   * quelle que soit sa couleur. @default "neutral"
   */
  color?: AvatarColor;
  /** Photo URL — renders an <img>. Takes priority over initials and icon. */
  src?: string;
  /** Alt text for the photo / accessible label on the container. */
  alt?: string;
  /** 1–2 letters shown when no photo is provided. */
  initials?: string;
  /** Icon name shown when no photo and no initials. Must match an export from @aexae/comete-icons. */
  icon?: IconName;
  /** Disabled state. */
  isDisabled?: boolean;
  /** Selected/highlighted state. */
  isSelected?: boolean;
  /**
   * Notification count — shows a critical badge at the top-right when > 0.
   * En `xsmall`, le compteur ne tient pas : une pastille critical (sans nombre) le remplace.
   */
  notification?: number;
  /** Presence indicator — shows a success dot at the bottom-right. */
  presence?: boolean;
  /**
   * Press handler — makes the avatar interactive (renders as <button>).
   * When omitted the avatar renders as a display-only <div>.
   */
  onPress?: AriaButtonProps["onPress"];
  /**
   * Border colour applied as a box-shadow ring around the avatar.
   * Used by `AvatarGroup` to match the container background. L'épaisseur vient
   * de l'`AvatarGroup` (`--avatar-group-border-width-*`) : hors groupe, pas d'anneau.
   * When omitted no ring is rendered.
   */
  borderColor?: string;
  /** Additional CSS class names. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// ----------------------------------------------------------------------

// ----------------------------------------------------------------------

/**
 * Avatar — Comète Design System
 *
 * Avatar représente une personne ou une entité par une photo, des initiales ou une icône.
 *
 * Pour plusieurs personnes, utiliser AvatarGroup. Pour une marque, utiliser Logo.
 *
 * Displays a user avatar with photo, initials, or icon fallback.
 * Default fallback (no initials, no photo) is the Person icon.
 * When a photo is loading: initials are shown if available, otherwise the Person icon.
 * Interactive when `onPress` is provided (renders as `<button>` via React Aria).
 * Display-only otherwise (renders as `<div role="img">`).
 *
 * ```tsx
 * // Display-only
 * <Avatar initials="AB" />
 * <Avatar src="/photo.jpg" alt="Alice" size="large" />
 *
 * // Interactive
 * <Avatar initials="AB" onPress={() => openProfile()} isSelected={active} />
 * ```
 *
 * @keywords photo de profil, initiales, utilisateur, personne, profil, user
 */
export function Avatar({
  size = "medium",
  color = "neutral",
  src,
  alt,
  initials,
  icon,
  isDisabled = false,
  isSelected = false,
  notification,
  presence,
  onPress,
  borderColor,
  className,
  style,
}: AvatarProps): React.ReactElement {
  const [imageLoaded, setImageLoaded] = React.useState(false);

  React.useEffect(() => {
    setImageLoaded(false);
  }, [src]);

  const classNames = [styles.avatar, styles[size], styles[color], className]
    .filter(Boolean)
    .join(" ");

  const borderStyle: React.CSSProperties | undefined = borderColor
    ? { ...style, boxShadow: `0 0 0 var(--avatar-border-width) ${borderColor}` }
    : style;

  // --- Content resolution ---
  // Default fallback is always the Person icon (or custom icon prop).
  // Photo loading: initials (if available) or icon while image loads.
  // xsmall et small n'affichent qu'une lettre. Un compteur « +N » (débordement
  // de l'AvatarGroup) n'est pas des initiales : il s'affiche en entier.
  const maxInitialsChars = size === "xsmall" || size === "small" ? 1 : 2;
  const initialsText = initials?.startsWith("+")
    ? initials
    : initials?.slice(0, maxInitialsChars).toUpperCase();

  const defaultIcon = (
    <span className={styles.iconSlot}>
      <Icon icon={icon ?? "Person"} appearance="filled" />
    </span>
  );

  let content: React.ReactNode;
  if (src) {
    const placeholder = initials ? (
      <span className={styles.initials} aria-hidden="true">
        {initialsText}
      </span>
    ) : (
      defaultIcon
    );
    content = (
      <>
        {!imageLoaded && placeholder}
        <img
          src={src}
          alt={alt ?? ""}
          className={[styles.photo, !imageLoaded ? styles.photoLoading : undefined]
            .filter(Boolean)
            .join(" ")}
          onLoad={() => setImageLoaded(true)}
        />
      </>
    );
  } else if (initials) {
    content = (
      <span className={styles.initials} aria-hidden="true">
        {initialsText}
      </span>
    );
  } else {
    content = defaultIcon;
  }

  // Exception : une photo chargée cache le fond `selected`, la sélection se lit
  // alors à l'anneau de focus. Sinon l'anneau reste réservé au focus clavier.
  const showSelectedRing = isSelected && Boolean(src) && imageLoaded;

  // Accessible label for the container (only needed when there's no <img> with alt)
  const ariaLabel = src ? undefined : (alt ?? initials);

  // Radius token — avatars are always round
  const focusRadius: FocusRingBorderRadius = "round";

  const hasBadge = (notification != null && notification > 0) || presence;

  // Build the core avatar element
  let avatarElement: React.ReactElement;

  if (onPress !== undefined) {
    // Interactive mode — React Aria Button handles hover/pressed/focus/disabled states
    avatarElement = (
      <AriaButton
        className={classNames}
        style={borderStyle}
        onPress={onPress}
        isDisabled={isDisabled}
        data-selected={isSelected || undefined}
        aria-label={ariaLabel}
      >
        {({ isFocusVisible }) => (
          <>
            {content}
            {(isFocusVisible || showSelectedRing) && (
              <FocusRing borderRadius={focusRadius} position="inside" />
            )}
          </>
        )}
      </AriaButton>
    );
  } else {
    // Display-only mode
    avatarElement = (
      <div
        className={classNames}
        style={borderStyle}
        data-disabled={isDisabled || undefined}
        data-selected={isSelected || undefined}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
      >
        {content}
        {showSelectedRing && <FocusRing borderRadius={focusRadius} position="inside" />}
      </div>
    );
  }

  if (!hasBadge) return avatarElement;

  return (
    <div className={styles.badgeWrapper}>
      {avatarElement}
      {notification != null && notification > 0 && (
        <span className={styles.notificationSlot}>
          {/* NOTE: en xsmall, un compteur serait aussi haut que l'avatar : pastille low à la place. */}
          {size === "xsmall" ? (
            <Badge appearance="critical" importance="low" cutoutBorder isDisabled={isDisabled} />
          ) : (
            <Badge
              appearance="critical"
              importance="high"
              label={String(notification)}
              cutoutBorder
              isDisabled={isDisabled}
            />
          )}
        </span>
      )}
      {presence && (
        <span className={styles.presenceSlot}>
          <Badge appearance="success" importance="low" cutoutBorder isDisabled={isDisabled} />
        </span>
      )}
    </div>
  );
}

Avatar.displayName = "Avatar";
