// ModalOverlay — Comète Design System (interne)
// Point de passage unique des calques modaux : voile + conteneur modal de React Aria,
// rendus en portail, qui reprennent le thème et la marque du bloc qui les ouvre.
//
// REASON: un calque modal est rendu dans <body>, hors du bloc qui l'ouvre. Brancher
// chaque composant à la main sur le contexte de thème laisse un futur composant
// l'oublier. Tous passent donc par cette enveloppe, et une règle ESLint interdit
// d'importer `ModalOverlay` ou `Modal` de React Aria ailleurs (eslint/index.js).
// C'est le modèle de Radix, Spectrum et Fluent : un seul endroit crée les portails.
import type { CSSProperties, ReactElement, ReactNode } from "react";
import {
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
  type ModalOverlayProps as AriaModalOverlayProps,
} from "react-aria-components";
import { useThemeScopeProps } from "../../contexts/ThemeScopeContext.js";

export interface ModalOverlayProps extends Omit<
  AriaModalOverlayProps,
  "className" | "style" | "children"
> {
  /** Classe du voile, racine du portail. */
  className?: string | undefined;
  /** Style du voile. */
  style?: CSSProperties | undefined;
  /** Classe du conteneur modal, enfant direct du voile. */
  modalClassName?: string | undefined;
  /** Style du conteneur modal. */
  modalStyle?: CSSProperties | undefined;
  children: ReactNode;
}

/**
 * Voile et conteneur modal, thémés comme le bloc qui les ouvre.
 *
 * Interne au DS : les applications utilisent `ModalDialog`, `Drawer`,
 * `QuickActionsMenu` ou `Spotlight`.
 */
export function ModalOverlay({
  className,
  style,
  modalClassName,
  modalStyle,
  children,
  ...ariaProps
}: ModalOverlayProps): ReactElement {
  const themeScope = useThemeScopeProps();
  const classes = [className, themeScope.className].filter(Boolean).join(" ");

  return (
    <AriaModalOverlay
      {...ariaProps}
      {...themeScope.attributes}
      {...(classes ? { className: classes } : {})}
      {...(style ? { style } : {})}
    >
      <AriaModal
        {...(modalClassName ? { className: modalClassName } : {})}
        {...(modalStyle ? { style: modalStyle } : {})}
      >
        {children}
      </AriaModal>
    </AriaModalOverlay>
  );
}
