import type React from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { forwardRef } from "react";
import type { IconColor, IconName } from "@aexae/comete-icons";
import { Icon } from "../Icon/index.js";
import { Spinner } from "../Spinner/index.js";
import { useInputContext } from "../../contexts/InputContext.js";
import { useDensity, type Density } from "../../contexts/DensityContext.js";
import styles from "./Button.module.css";

// ----------------------------------------------------------------------

export type ButtonAppearance = "contained" | "outlined" | "subtle" | "link" | "link-subtle";
type ButtonCanonicalColor =
  | "default"
  | "subtle"
  | "subtlest"
  | "inverted"
  | "comete"
  | "success"
  | "critical"
  | "warning"
  | "information"
  | "brand"
  | "accentPurple"
  | "accentTeal"
  | "accentTurquoise"
  | "accentMagenta"
  | "accentBlueGrey"
  | "onDarkSurface"
  | "onLightSurface";

/** Couleurs fixes, pour un fond de couleur qui ne change pas avec le thème. Réservées à `link`. */
const SURFACE_COLORS: Partial<Record<ButtonCanonicalColor, ButtonCanonicalColor>> = {
  onDarkSurface: "inverted",
  onLightSurface: "default",
};

/**
 * Ancienne écriture des accents, en kebab-case.
 * @deprecated Écrire `accentPurple`, `accentTeal`, `accentTurquoise`, `accentMagenta` ou
 * `accentBlueGrey`, comme sur Card, Tag, Badge, Avatar, IconTile et Text.
 */
export type ButtonLegacyAccentColor =
  "accent-purple" | "accent-teal" | "accent-turquoise" | "accent-magenta" | "accent-blue-grey";

export type ButtonColor = ButtonCanonicalColor | ButtonLegacyAccentColor;

const LEGACY_ACCENT: Record<ButtonLegacyAccentColor, ButtonCanonicalColor> = {
  "accent-purple": "accentPurple",
  "accent-teal": "accentTeal",
  "accent-turquoise": "accentTurquoise",
  "accent-magenta": "accentMagenta",
  "accent-blue-grey": "accentBlueGrey",
};

const isLegacyAccent = (color: ButtonColor): color is ButtonLegacyAccentColor =>
  color in LEGACY_ACCENT;
export type ButtonShape = "round" | "square";
/**
 * Densité — dimension + padding + radius, échelle partagée avec les champs.
 * - `compact` — hauteur 24 px, radius 4 px, padding 0/4, icône 16 px, Body/S (desktop dense)
 * - `default` — hauteur 32 px, radius 6 px, padding 4/8, icône 24 px, Body/M (desktop standard)
 * - `touch`   — hauteur 48 px, radius 8 px, padding 8/16, icône 32 px, Body/L (mobile / cible tactile)
 *
 * @see {@link Density} et `DensityProvider` pour régler la densité globalement.
 */
export type ButtonDensity = Density;

export interface ButtonProps extends Omit<AriaButtonProps, "className" | "style"> {
  /** Visual appearance. @default "contained" */
  appearance?: ButtonAppearance;
  /**
   * Color scheme. @default "default"
   *
   * `inverted` : bouton posé sur une surface inversée (`surface.inverted`), suit le thème
   * (clair sur encre en thème clair, encre sur blanc en thème sombre).
   *
   * `onDarkSurface` et `onLightSurface` : bouton `link` posé sur un fond de couleur fixe, qui ne
   * change pas avec le thème (Banner, Card bold, image). Clair sur fond foncé, foncé sur fond
   * clair, dans les deux thèmes. Réservées à `appearance="link"` : une autre apparence retombe
   * sur `inverted` ou `default`.
   *
   * Les accents s'écrivent en camelCase (`accentPurple`), comme dans le reste du DS. L'écriture
   * en kebab-case (`accent-purple`) reste acceptée et dépréciée.
   */
  color?: ButtonColor;
  /**
   * Densité — dimension + padding + radius (échelle partagée avec les champs).
   * Si non fournie, hérite d'un `DensityProvider`, sinon `"default"`.
   */
  density?: ButtonDensity;
  /**
   * Composition inline — supprime padding et hauteur minimale, pour un bouton
   * `link`/`link-subtle` inséré dans un paragraphe (évite tout espace
   * disgracieux dans le texte). Ignore `density`. @default false
   */
  isInline?: boolean;
  /** Icon name displayed before the label. Color is automatically resolved from appearance + color. */
  iconBefore?: IconName;
  /** Icon name displayed after the label. Color is automatically resolved from appearance + color. */
  iconAfter?: IconName;
  /**
   * Affiche un spinner et bloque l'appui (état « pending » React Aria). Le bouton
   * garde sa couleur et reste focusable. @default false
   */
  isLoading?: boolean;
  /** État sélectionné/actif — applique un style visuel persistant. @default false */
  isSelected?: boolean;
  /** Étire le bouton sur toute la largeur du parent. @default false */
  isFullWidth?: boolean;
  /**
   * Réduit le bouton en **icône seule** (label masqué) lorsque le conteneur
   * ancêtre le plus proche (`@container`, ex. la `Page`) passe sous `BREAKPOINTS.tablet`.
   * Le label reste dans le DOM (infobulle desktop), mais **un `aria-label` est
   * requis** pour conserver le nom accessible une fois réduit. Nécessite une
   * icône (`iconBefore`/`iconAfter`). @default false
   */
  collapseLabel?: boolean;
  /**
   * Forme du bouton en rendu **icône seule** (icon-only, ou `collapseLabel`
   * réduit). `round` = cercle (défaut) ; `square` = coins arrondis standard de
   * la densité, pour rester aligné avec les boutons à label adjacents (ex.
   * dans une toolbar). Sans effet sur un bouton avec label visible.
   * @default "round"
   */
  shape?: ButtonShape;
  /** Additional CSS class names. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
  /** Label du bouton. Optionnel pour un bouton icon-only. */
  children?: React.ReactNode;
}

// ----------------------------------------------------------------------

/**
 * Resolves the icon color token appropriate for a given button appearance + color.
 * Mirrors the Button CSS: bold backgrounds (contained comete, success, critical,
 * information, brand et accents) use inverted text; all other combinations use
 * semantic colors.
 *
 * @param appearance - Button visual appearance
 * @param color      - Button color scheme
 * @returns The matching IconColor token
 */
function resolveIconColor(appearance: ButtonAppearance, color: ButtonCanonicalColor): IconColor {
  // inverted : surface inversée, icône inversée dans toutes les apparences.
  if (color === "inverted") return "inverted";
  // Fond de couleur fixe : l'icône reste fixe, comme le texte.
  if (color === "onDarkSurface") return "on-dark-surface";
  if (color === "onLightSurface") return "on-light-surface";

  if (appearance === "contained") {
    if (color === "subtle" || color === "subtlest") return color;
    // NOTE: warning bold background is light orange — needs dark icons, not white
    if (color === "warning") return "on-light-surface";
    // critical bold stays red 600 in both themes — needs fixed white icons
    if (color === "critical") return "on-dark-surface";
    // brand : même texte clair fixe que le token par défaut. Sous BrandProvider, l'icône suit
    // le texte choisi par contraste (Button.module.css, `.contained.brand .icon > svg`).
    if (color === "brand") return "on-dark-surface";
    // Every other color except default renders a bold background with inverted text
    return color === "default" ? "default" : "inverted";
  }

  // outlined, subtle, link, link-subtle : l'icône suit la couleur sémantique du
  // texte, comme dans Figma (le link-subtle ne force plus `subtle`).
  const semanticColorMap: Record<ButtonCanonicalColor, IconColor> = {
    default: "default",
    subtle: "subtle",
    subtlest: "subtlest",
    inverted: "inverted",
    comete: "comete",
    success: "success",
    critical: "critical",
    warning: "warning",
    information: "information",
    brand: "brand",
    accentPurple: "accentPurple",
    accentTeal: "accentTeal",
    accentTurquoise: "accentTurquoise",
    accentMagenta: "accentMagenta",
    accentBlueGrey: "accentBlueGrey",
    onDarkSurface: "on-dark-surface",
    onLightSurface: "on-light-surface",
  };
  return semanticColorMap[color];
}

// ----------------------------------------------------------------------

/**
 * Button — Comète Design System
 *
 * Button déclenche une action, comme enregistrer ou supprimer. Son apparence indique l’importance
 * de l’action dans la page.
 *
 * Pour aller vers une autre page, utiliser un lien.
 *
 * ```tsx
 * import { Button } from "@aexae/comete-design-system";
 *
 * <Button color="comete">Enregistrer</Button>
 * <Button appearance="outlined" color="critical" iconBefore="Delete">
 *   Supprimer
 * </Button>
 * ```
 *
 * @keywords bouton, action, CTA, call to action, valider, enregistrer, submit
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      appearance = "contained",
      color: colorProp = "default",
      density,
      isInline = false,
      iconBefore,
      iconAfter,
      isLoading = false,
      isSelected = false,
      isFullWidth = false,
      collapseLabel = false,
      shape = "round",
      className,
      style,
      children,
      ...ariaProps
    },
    ref
  ) => {
    const canonicalColor = isLegacyAccent(colorProp) ? LEGACY_ACCENT[colorProp] : colorProp;
    // Les couleurs fixes n'ont de tokens que pour `link`.
    const color =
      appearance !== "link" && SURFACE_COLORS[canonicalColor]
        ? (SURFACE_COLORS[canonicalColor] ?? canonicalColor)
        : canonicalColor;

    // Hériter isDisabled du InputContext si pas passé explicitement
    const inputCtx = useInputContext();
    const effectiveDisabled = ariaProps.isDisabled ?? inputCtx?.isDisabled ?? false;

    // Map appearance to CSS class (handles kebab-case "link-subtle")
    const appearanceClassMap: Record<ButtonAppearance, string> = {
      contained: styles.contained,
      outlined: styles.outlined,
      subtle: styles.subtle,
      link: styles.link,
      "link-subtle": styles["link-subtle"],
    };
    const appearanceClass = appearanceClassMap[appearance];

    // Map color to CSS class
    const colorClassMap: Record<ButtonCanonicalColor, string> = {
      default: styles.default,
      subtle: styles["color-subtle"],
      subtlest: styles["color-subtlest"],
      inverted: styles.inverted,
      comete: styles.comete,
      success: styles.success,
      critical: styles.critical,
      warning: styles.warning,
      information: styles.information,
      brand: styles.brand,
      accentPurple: styles["accent-purple"],
      accentTeal: styles["accent-teal"],
      accentTurquoise: styles["accent-turquoise"],
      accentMagenta: styles["accent-magenta"],
      accentBlueGrey: styles["accent-blue-grey"],
      onDarkSurface: styles["on-dark-surface"],
      onLightSurface: styles["on-light-surface"],
    };
    const colorClass = colorClassMap[color];

    // Densité → classe CSS (height, padding, radius, icon size).
    // Priorité : prop `density` > contexte (DensityProvider) > "default".
    // `isInline` reste un cas spécial (composition inline sans densité).
    const resolvedDensity = useDensity(density);
    const densityClassMap: Record<Density, string> = {
      compact: styles.densityCompact,
      default: styles.densityDefault,
      touch: styles.densityTouch,
    };
    const spacingClass = isInline ? styles.inline : densityClassMap[resolvedDensity];

    // NOTE: icon-only when icon is present but children is empty/null/undefined
    const isIconOnly =
      (iconBefore !== undefined || iconAfter !== undefined) &&
      (children === null || children === undefined || children === "");

    const classNames = [
      styles.button,
      appearanceClass,
      colorClass,
      spacingClass,
      isIconOnly ? styles.iconOnly : undefined,
      collapseLabel ? styles.collapsible : undefined,
      shape === "square" ? styles.shapeSquare : undefined,
      isLoading ? styles.loading : undefined,
      ariaProps.isDisabled === undefined && inputCtx?.isDisabled
        ? styles.inheritedDisabled
        : undefined,
      isFullWidth ? styles.fullWidth : undefined,
      className,
    ]
      .filter(Boolean)
      .join(" ");

    // L'état sélectionné unifie toutes les apparences/couleurs (puce de fond
    // pleine) : l'icône suit la couleur `selected` plutôt que celle de l'apparence.
    const iconColor = isSelected ? "selected" : resolveIconColor(appearance, color);

    return (
      <AriaButton
        ref={ref}
        className={classNames}
        style={style}
        // isPending (et non isDisabled) : appui et survol bloqués, focus conservé,
        // attente annoncée, mais pas d'aspect désactivé (Figma : couleur pleine).
        isDisabled={effectiveDisabled}
        isPending={isLoading}
        data-selected={isSelected || undefined}
        {...ariaProps}
      >
        {isLoading ? (
          <span className={styles.spinner}>
            <Spinner size="fill" />
          </span>
        ) : (
          <>
            {iconBefore && <Icon icon={iconBefore} color={iconColor} className={styles.icon} />}
            {collapseLabel && children !== null && children !== undefined && children !== "" ? (
              <span className={styles.collapsibleLabel}>{children}</span>
            ) : (
              children
            )}
            {iconAfter && <Icon icon={iconAfter} color={iconColor} className={styles.icon} />}
          </>
        )}
      </AriaButton>
    );
  }
);

Button.displayName = "Button";
