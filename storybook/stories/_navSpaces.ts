// Menus réels des espaces de Comète Link (comete_webapp, branche mce :
// src/components/layouts/nav/navConfig.js, libellés de locales/fr). Partagés par les
// stories SideNav et BottomNav, et repris tels quels par les menus Figma
// « SideNav / Menu / … » et « BottomNav / Menu / … ». Fichier NON indexé par Storybook.
import type { IconName } from "@aexae/comete-icons";

/** Espace de l'application. */
export type NavSpace = "manager" | "agent" | "client" | "partenaire";

export const NAV_SPACES: readonly NavSpace[] = ["manager", "agent", "client", "partenaire"];

/** Entrée de menu : libellé complet, libellé mobile s'il diffère, icône. */
export interface NavEntry {
  label: string;
  /** Libellé de la BottomNav quand il diffère (`mobileTitle` de navConfig). */
  mobileLabel?: string;
  icon: IconName;
}

/** Section additionnelle, masquable selon les droits de l'utilisateur. */
export interface NavSection {
  title: string;
  /** Intitulé abrégé en rail. */
  shortTitle?: string;
  entries: readonly NavEntry[];
}

export interface NavSpaceDef {
  /** Sous-titre de `SideNav.Header`, jamais un titre de section. */
  label: string;
  /** Destinations de l'espace, section principale sans titre. */
  entries: readonly NavEntry[];
  /** Section MCE (main courante électronique), absente de l'espace partenaire. */
  mce?: NavSection;
  /** Section Administration, absente de l'espace partenaire. */
  admin?: NavSection;
  /** Icône de l'entrée qui regroupe la MCE dans la BottomNav (manager seulement). */
  mobileMce?: NavEntry;
  /** Entrée « Plus » de la BottomNav (agent et client), qui regroupe MCE et Administration. */
  mobilePlus?: NavEntry;
}

const HOME: NavEntry = { label: "Accueil", icon: "Home" };

const ADMIN: NavSection = {
  title: "Administration",
  shortTitle: "Admin",
  entries: [
    { label: "Utilisateurs", icon: "Group" },
    { label: "Droits d’accès", icon: "VisibilityLock" },
  ],
};

const MCE_FIELD: NavSection = {
  title: "MCE",
  entries: [
    { label: "Évènements", icon: "Campaign" },
    { label: "Main courante", icon: "FormEdit" },
    { label: "Formulaires", icon: "FormEdit" },
  ],
};

const PLUS: NavEntry = { label: "Plus", icon: "MoreHoriz" };

export const NAV_SPACE_DEFS: Record<NavSpace, NavSpaceDef> = {
  manager: {
    label: "Espace manager",
    entries: [
      HOME,
      { label: "Agents", icon: "Group" },
      { label: "Sites", icon: "Site" },
      { label: "Pointages", icon: "Clockings" },
      { label: "Statistiques", mobileLabel: "Stats", icon: "Monitoring" },
    ],
    mce: {
      title: "MCE",
      entries: [
        { label: "Main courante", icon: "MenuBook" },
        { label: "Formulaires", icon: "FormEdit" },
        { label: "Rondes", icon: "Patrol" },
        { label: "Évènements", icon: "Campaign" },
      ],
    },
    admin: ADMIN,
    mobileMce: { label: "MCE", icon: "FormEdit" },
  },
  agent: {
    label: "Espace agent",
    entries: [
      HOME,
      { label: "Ma fiche", icon: "Assignment" },
      { label: "Planning", icon: "CalendarMonth" },
      { label: "Demandes", icon: "Forum" },
      { label: "Missions", icon: "Star" },
    ],
    mce: MCE_FIELD,
    admin: ADMIN,
    mobilePlus: PLUS,
  },
  client: {
    label: "Espace client",
    entries: [
      HOME,
      { label: "Sites", icon: "Site" },
      { label: "Devis", icon: "Quote" },
      { label: "Factures", icon: "Invoices" },
      { label: "Prestations mobiles", icon: "DirectionsCar" },
    ],
    mce: MCE_FIELD,
    admin: ADMIN,
    mobilePlus: PLUS,
  },
  partenaire: {
    label: "Espace partenaire",
    entries: [
      HOME,
      { label: "Plannings", icon: "CalendarMonth" },
      { label: "Agents", icon: "Group" },
      { label: "Commandes", icon: "Order" },
    ],
  },
};

/**
 * Entrées de la BottomNav d'un espace : les destinations, puis l'entrée MCE et
 * l'entrée Administration (manager) ou l'entrée « Plus » (agent, client), chacune
 * présente seulement si l'utilisateur a accès à ce qu'elle regroupe.
 */
export function mobileEntries(
  space: NavSpace,
  { mce, admin }: { mce: boolean; admin: boolean }
): NavEntry[] {
  const def = NAV_SPACE_DEFS[space];
  const entries = def.entries.map((e) => ({ ...e, label: e.mobileLabel ?? e.label }));
  if (def.mobileMce && mce) entries.push(def.mobileMce);
  if (def.mobileMce && admin) entries.push({ label: "Admin", icon: "AdminPanelSettings" });
  if (def.mobilePlus && (mce || admin)) entries.push(def.mobilePlus);
  return entries;
}

/**
 * Sections de la page « Plus » (agent, client) : MCE puis Administration, selon les accès.
 * « Plus » est une destination qui mène à cette page, jamais un QuickActionsMenu (réservé au FAB).
 */
export function plusSections(
  space: NavSpace,
  { mce, admin }: { mce: boolean; admin: boolean }
): NavSection[] {
  const def = NAV_SPACE_DEFS[space];
  if (!def.mobilePlus) return [];
  return [...(mce && def.mce ? [def.mce] : []), ...(admin && def.admin ? [def.admin] : [])];
}
