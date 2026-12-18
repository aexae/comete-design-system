// Banner — barre de notification pleine largeur
import type { ReactElement, ReactNode } from "react";
import { Icon } from "../Icon/index.js";
import type { IconName } from "../Icon/index.js";
import styles from "./Banner.module.css";

// -----------------------------------------------------------------------
// Types publics

/** Sévérité / nature du banner. */
export type BannerAppearance = "warning" | "critical" | "announcement" | "success" | "information";

// -----------------------------------------------------------------------
// Mapping appearance → icône contextuelle (aligné sur SectionMessage)

const DEFAULT_ICONS: Record<BannerAppearance, IconName> = {
  warning: "Warning",
  critical: "Report",
  announcement: "New",
  success: "CheckCircle",
  information: "Info",
};

// Rôle ARIA selon l’urgence : `alert` (assertif) interrompt le lecteur d’écran, à réserver à ce
// qui empêche ou dégrade le travail. Le reste est `status` (poli) : annoncé sans couper la parole,
// ce qui évite qu’un bandeau permanent (session ouverte, maintenance) soit crié à chaque page.
const ROLES: Record<BannerAppearance, "alert" | "status"> = {
  critical: "alert",
  warning: "alert",
  success: "status",
  information: "status",
  announcement: "status",
};

export interface BannerProps {
  /** Sévérité du message — détermine le fond coloré et la couleur de l'icône. */
  appearance: BannerAppearance;
  /** Contenu affiché dans la zone message (texte, liens, boutons…). */
  children: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Composant

/**
 * Banner — Comète Design System
 *
 * Message pleine largeur en haut de l’écran, qui concerne toute l’application : maintenance,
 * quota, alerte système. Pas pour une section précise (SectionMessage) ni un retour après action
 * (Snackbar).
 *
 * ```tsx
 * <Banner appearance="warning">Connexion instable. Vos dernières modifications ne sont pas encore enregistrées.</Banner>
 * <Banner appearance="critical">Vous êtes hors connexion. Vos modifications ne sont pas enregistrées.</Banner>
 * <Banner appearance="announcement">Nouveau : export PDF des plannings.</Banner>
 * <Banner appearance="success">De nouveau en ligne.</Banner>
 * <Banner appearance="information">Maintenance prévue dimanche de 2h à 4h. Le service restera accessible.</Banner>
 * ```
 *
 * Pas d’`onDismiss` ni de minuteur : le Banner affiche ce qu’on lui passe, rien de plus.
 * L’application décide quel Banner monter et quand le retirer — par exemple le `success`
 * « De nouveau en ligne » qui laisse place au vide après quelques secondes. La transition
 * (critical → success → disparition) appartient au consommateur, portée par son état (voir
 * la story « Retour en ligne »). Un seul Banner à la fois.
 *
 * Rôle ARIA déduit de l’apparence : `alert` pour `critical` et `warning`, `status` pour
 * `success`, `information` et `announcement`.
 *
 * @param appearance - Nature : "warning" (orange), "critical" (rouge), "announcement"
 *                     (violet, nouveautés et mises à jour majeures), "success" (vert),
 *                     "information" (bleu). L'icône
 *                     est résolue automatiquement selon l'apparence.
 * @param children   - Contenu du message
 */
export function Banner({ appearance, children, className, style }: BannerProps): ReactElement {
  return (
    <div
      className={[styles.banner, styles[appearance], className].filter(Boolean).join(" ")}
      role={ROLES[appearance]}
      style={style}
    >
      <span className={styles.iconSlot}>
        <Icon
          icon={DEFAULT_ICONS[appearance]}
          size={24}
          appearance="filled"
          // Repli si le token --banner-color-<appearance>-icon manque : warning a un
          // fond clair fixe (icône sombre), critical un fond rouge fixe (icône
          // blanche), les autres fonds bold suivent le thème (icône inversée)
          color={
            appearance === "warning"
              ? "on-light-surface"
              : appearance === "critical"
                ? "on-dark-surface"
                : "inverted"
          }
        />
      </span>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
