// Helper de story partagé — recette « Filtres option B ». PAS un export du DS
// (rien dans src/components/, rien dans l'index public) : données, logique et
// composants d'UI réutilisés par la story `FiltresOptionB` ET la story
// `Layout/Page/Toolbar`, pour une popup STRICTEMENT identique dans les deux.
//
// Zéro CSS local ici : les deux seules classes non-inlinables (scrollbar fine,
// override d'état d'un Button texte) sont fournies par le consommateur via
// `scrollClassName` / `textActionClassName` — elles vivent dans le module CSS
// des stories, pas dans ce helper (critère D11).
import { useEffect, useRef, useState, type CSSProperties, type ReactElement } from "react";
import { parseDate, Time } from "@internationalized/date";
import {
  Button,
  Badge,
  Avatar,
  Tag,
  type TagStatusColor,
  SearchField,
  TextField,
  Icon,
  Popup,
  Menu,
  MenuTrigger,
  MenuPopover,
  MenuSection,
  MenuItem,
  Checkbox,
  Switch,
  RadioGroup,
  Radio,
  DatePicker,
  TimePicker,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeaderCell,
  TableCell,
  Bleed,
  Divider,
  Drawer,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  List,
  ListHead,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemAvatar,
  ListItemTrailing,
  ListItemSecondaryAction,
} from "@aexae/comete-design-system/components";
import { BREAKPOINTS } from "@aexae/comete-design-system";

// -----------------------------------------------------------------------
// Modèle : facettes + agents (données de la maquette).

type FacetKind = "multi" | "switches" | "dispo";

/** Rôle courant de l'utilisateur (pilote la visibilité déclarative des facettes). */
export type Role = "manager" | "partenaire" | "client";

export interface FacetDef {
  key: string;
  label: string;
  kind: FacetKind;
  /**
   * Rôles qui voient cette facette. Absent = tous les rôles. La visibilité par
   * rôle est ainsi **déclarative sur la facette** : le composant d'affichage
   * filtre `FACET_DEFS` sur ce champ, sans jamais tester `isPartner` /
   * `isManager` en dur (critère du recensement — le masquage vivait surtout
   * dans les filtres).
   */
  roles?: Role[];
}

// Mapping rôle → facettes (canonique, écran Agents) :
// - Manager (11) : toutes ci-dessous.
// - Partenaire (6) : les six facettes « capacité » (Habilitations → Langues).
// - Client : AUCUNE — la page Agents n'existe pas dans sa navigation ; l'élagage
//   déclaratif descend jusqu'à zéro (aucune facette ne liste `client`).
// Réservées au manager : Société/Agence, Secteurs, Voir sous-traitants, Types de
// contrats, Disponibilités. Partagées manager + partenaire : les six capacités.
export const FACET_DEFS: FacetDef[] = [
  { key: "societe", label: "Société / Agence", kind: "multi", roles: ["manager"] },
  { key: "secteur", label: "Secteurs", kind: "multi", roles: ["manager"] },
  { key: "habilitation", label: "Habilitations", kind: "multi", roles: ["manager", "partenaire"] },
  { key: "formalite", label: "Formalités", kind: "multi", roles: ["manager", "partenaire"] },
  { key: "equipement", label: "Équipements", kind: "multi", roles: ["manager", "partenaire"] },
  { key: "diplome", label: "Diplômes", kind: "multi", roles: ["manager", "partenaire"] },
  { key: "emploi", label: "Emplois", kind: "multi", roles: ["manager", "partenaire"] },
  { key: "langue", label: "Langues", kind: "multi", roles: ["manager", "partenaire"] },
  // Voir les agents sous-traitants : interrupteur seul (périmètre) → manager.
  {
    key: "sousTraitants",
    label: "Voir les agents sous-traitants",
    kind: "switches",
    roles: ["manager"],
  },
  // Types de contrats (CDD / CDI / CDI2) : facette multi → manager.
  { key: "contrat", label: "Types de contrats", kind: "multi", roles: ["manager"] },
  { key: "dispo", label: "Disponibilités", kind: "dispo", roles: ["manager"] },
];

/** Facettes visibles pour un rôle (source déclarative, sans littéral de rôle). */
export const facetsForRole = (role?: Role): FacetDef[] =>
  role == null ? FACET_DEFS : FACET_DEFS.filter((d) => !d.roles || d.roles.includes(role));

export const MULTI_KEYS = [
  "societe",
  "secteur",
  "habilitation",
  "formalite",
  "equipement",
  "diplome",
  "emploi",
  "langue",
  "contrat",
] as const;
export type MultiKey = (typeof MULTI_KEYS)[number];

export interface Agent {
  nom: string;
  societe: string;
  secteur: string;
  habilitation: string;
  formalite: string;
  equipement: string;
  diplome: string;
  emploi: string;
  langue: string;
  contrat: string;
  sousTraitant: boolean;
  dispo: "planifies" | "non" | "disponibles";
}

export const AGENTS: Agent[] = (
  [
    [
      "DUPONT Marie",
      "Comète Sécurité",
      "Événementiel",
      "SST",
      "Complètes",
      "Radio",
      "CQP APS",
      "Agent de sécurité",
      "Français",
      "CDI",
      false,
      "planifies",
    ],
    [
      "MARTIN Bob",
      "Comète Sécurité",
      "Industrie",
      "H0B0",
      "Pièce manquante",
      "Véhicule",
      "SSIAP 1",
      "Agent SSIAP",
      "Français",
      "CDI",
      false,
      "non",
    ],
    [
      "CHEN Alice",
      "Comète Sécurité",
      "Événementiel",
      "SST",
      "Complètes",
      "Radio",
      "SSIAP 2",
      "Chef de poste",
      "Anglais",
      "CDI",
      false,
      "disponibles",
    ],
    [
      "CLAIRE Sophie",
      "Agence Lyon",
      "Centres commerciaux",
      "Palpation",
      "Complètes",
      "Chien",
      "CQP APS",
      "Agent cynophile",
      "Français",
      "CDI2",
      false,
      "disponibles",
    ],
    [
      "BARDET Romain",
      "Sous-traitant Vigilis",
      "Logistique / Entrepôts",
      "SST",
      "Pièce manquante",
      "Radio",
      "CQP APS",
      "Agent de sécurité",
      "Espagnol",
      "CDD",
      true,
      "planifies",
    ],
    [
      "BENOIT Armand",
      "Agence Lyon",
      "Tertiaire / Bureaux",
      "H0B0",
      "Complètes",
      "Véhicule",
      "SSIAP 1",
      "Agent SSIAP",
      "Français",
      "CDI",
      false,
      "planifies",
    ],
    [
      "BERNARD Alex",
      "Comète Sécurité",
      "Industrie",
      "SST",
      "Complètes",
      "Radio",
      "CQP APS",
      "Agent de sécurité",
      "Anglais",
      "CDI2",
      false,
      "non",
    ],
    [
      "ORSAL Guillaume",
      "Agence Lyon",
      "Événementiel",
      "SST",
      "Complètes",
      "Véhicule",
      "SSIAP 2",
      "Chef de poste",
      "Français",
      "CDI",
      false,
      "disponibles",
    ],
    [
      "COCHARD Cédric",
      "Sous-traitant Vigilis",
      "Transports",
      "Palpation",
      "Pièce manquante",
      "Radio",
      "CQP APS",
      "Agent de sécurité",
      "Portugais",
      "CDD",
      true,
      "non",
    ],
    [
      "ARMAND Fred",
      "Comète Sécurité",
      "Centres commerciaux",
      "Palpation",
      "Complètes",
      "Chien",
      "CQP APS",
      "Agent cynophile",
      "Français",
      "CDI",
      false,
      "planifies",
    ],
    [
      "BELLANGER Georgie",
      "Agence Lyon",
      "Grande distribution",
      "SST",
      "Complètes",
      "Radio",
      "SSIAP 1",
      "Agent SSIAP",
      "Anglais",
      "CDI2",
      false,
      "disponibles",
    ],
    [
      "ANAIS Alfred",
      "Comète Sécurité",
      "Hôpitaux / Santé",
      "H0B0",
      "Complètes",
      "Véhicule",
      "SSIAP 2",
      "Chef de poste",
      "Français",
      "CDI",
      false,
      "planifies",
    ],
    // Sous-traitants de « Sous-traitant Vigilis » — le périmètre du rôle partenaire
    // (cf. `agentsForRole`). Valeurs variées pour que chaque facette de capacité
    // propose de vraies options. Masqués côté manager tant que l'interrupteur
    // « sous-traitants » n'est pas activé.
    [
      "LEROY Nadia",
      "Sous-traitant Vigilis",
      "Aéroportuaire",
      "SST",
      "Complètes",
      "Radio",
      "SSIAP 1",
      "Agent SSIAP",
      "Français",
      "CDD",
      true,
      "disponibles",
    ],
    [
      "PETIT Karim",
      "Sous-traitant Vigilis",
      "Centres commerciaux",
      "H0B0",
      "Complètes",
      "Véhicule",
      "CQP APS",
      "Agent de sécurité",
      "Anglais",
      "CDI2",
      true,
      "planifies",
    ],
    [
      "ROUX Élodie",
      "Sous-traitant Vigilis",
      "Événementiel",
      "Palpation",
      "Pièce manquante",
      "Chien",
      "CQP APS",
      "Agent cynophile",
      "Français",
      "CDD",
      true,
      "non",
    ],
    [
      "FABRE Lucas",
      "Sous-traitant Vigilis",
      "Industrie",
      "SST",
      "Complètes",
      "Radio",
      "SSIAP 2",
      "Chef de poste",
      "Français",
      "CDI",
      true,
      "disponibles",
    ],
    [
      "MERCIER Inès",
      "Sous-traitant Vigilis",
      "Hôpitaux / Santé",
      "H0B0",
      "Complètes",
      "Véhicule",
      "SSIAP 1",
      "Agent SSIAP",
      "Espagnol",
      "CDD",
      true,
      "planifies",
    ],
    [
      "GAUTIER Paul",
      "Sous-traitant Vigilis",
      "Transports",
      "SST",
      "Pièce manquante",
      "Radio",
      "CQP APS",
      "Agent de sécurité",
      "Anglais",
      "CDD",
      true,
      "disponibles",
    ],
  ] as const
).map((r) => ({
  nom: r[0],
  societe: r[1],
  secteur: r[2],
  habilitation: r[3],
  formalite: r[4],
  equipement: r[5],
  diplome: r[6],
  emploi: r[7],
  langue: r[8],
  contrat: r[9],
  sousTraitant: r[10],
  dispo: r[11],
}));

/**
 * Simule le découpage fait par l'API : dans Link, les lignes arrivent DÉJÀ
 * restreintes au périmètre du rôle. Manager (ou rôle absent) = tous les agents ;
 * partenaire = uniquement les sous-traitants de SA société.
 * Aucune logique de rôle dans les composants d'affichage : la story passe ce jeu.
 */
export const PARTENAIRE_SOCIETE = "Sous-traitant Vigilis";
export const agentsForRole = (role?: Role): Agent[] =>
  role === "partenaire"
    ? AGENTS.filter((a) => a.sousTraitant && a.societe === PARTENAIRE_SOCIETE)
    : AGENTS;

export const DISPO_MODES = [
  { id: "tous", label: "Tous" },
  { id: "planifies", label: "Planifiés" },
  { id: "non", label: "Non planifiés" },
  { id: "disponibles", label: "Disponibles" },
] as const;

export const DISPO_TAG: Record<Agent["dispo"], { label: string; color: TagStatusColor }> = {
  planifies: { label: "Planifié", color: "information" },
  non: { label: "Non planifié", color: "warning" },
  disponibles: { label: "Disponible", color: "success" },
};

// -----------------------------------------------------------------------
// État de filtre + logique (comptes vivants).

export interface Filters {
  societe: string[];
  secteur: string[];
  habilitation: string[];
  formalite: string[];
  equipement: string[];
  diplome: string[];
  emploi: string[];
  langue: string[];
  /** Types de contrats (CDD / CDI / CDI2) — facette multi. */
  contrat: string[];
  /** « Voir les agents sous-traitants » — interrupteur. */
  sousTraitants: boolean;
  dispoMode: string;
  nameQuery: string;
}

export function emptyFilters(): Filters {
  const f = { sousTraitants: false, dispoMode: "tous", nameQuery: "" } as Filters;
  MULTI_KEYS.forEach((k) => {
    f[k] = [];
  });
  return f;
}

// Sélection initiale de la maquette — pensée pour exposer les CAS DURS d'emblée :
// - `secteur` = 7 valeurs, la 1re étant le libellé TRÈS LONG → le tag prouve à
//   la fois la troncature (1re valeur) ET l'overflow multi (« +6 ») ;
// - `contrat` (facette « Types de contrats ») + `societe`/`secteur` = réservées
//   au manager : bascule le rôle et ces critères disparaissent des tags ET des
//   résultats. Total = 10 critères (1 société + 7 secteurs + 1 diplôme + 1 contrat).
export function initialFilters(): Filters {
  return {
    ...emptyFilters(),
    societe: ["Comète Sécurité"],
    secteur: [
      "Zone industrialo-portuaire et plateformes logistiques multimodales du Grand Ouest",
      "Événementiel",
      "Industrie",
      "Portuaire",
      "Nucléaire",
      "Aéroportuaire",
      "Ferroviaire",
    ],
    diplome: ["SSIAP 2"],
    contrat: ["CDI"],
  };
}

// `applySousTraitants` : faut-il appliquer l'interrupteur « sous-traitants » ?
// Vrai par défaut. Faux quand le jeu fourni est DÉJÀ restreint en amont (le
// partenaire ne gère pas l'interrupteur : son périmètre est fixé par l'API, pas
// par un filtre). Un simple booléen — aucune chaîne de rôle dans le prédicat.
export function match(a: Agent, f: Filters, applySousTraitants = true): boolean {
  if (applySousTraitants && !f.sousTraitants && a.sousTraitant) return false;
  if (f.dispoMode !== "tous" && a.dispo !== f.dispoMode) return false;
  if (f.nameQuery && !a.nom.toLowerCase().includes(f.nameQuery.toLowerCase())) return false;
  // `contrat` (types de contrats) est une facette multi comme les autres.
  return MULTI_KEYS.every((k) => !f[k].length || f[k].includes(a[k]));
}

export const filteredAgents = (
  f: Filters,
  agents: Agent[] = AGENTS,
  applySousTraitants = true
): Agent[] => agents.filter((a) => match(a, f, applySousTraitants));

// Match en ignorant une facette (comptes qui ne s'effondrent pas quand on
// coche plusieurs valeurs de la même facette).
function matchExcept(a: Agent, f: Filters, skip: MultiKey, applySousTraitants: boolean): boolean {
  if (applySousTraitants && !f.sousTraitants && a.sousTraitant) return false;
  if (f.dispoMode !== "tous" && a.dispo !== f.dispoMode) return false;
  return MULTI_KEYS.every((k) => k === skip || !f[k].length || f[k].includes(a[k]));
}

// ⚠️ POINT UX À MESURER À L'USAGE — « cul-de-sac des options à 0 ».
// Les options dont le compte vivant tombe à 0 sont désactivées (`n === 0 && !checked`,
// voir les volets). C'est arithmétiquement correct — ces valeurs ne ramèneraient
// aucun agent dans le périmètre courant — mais avec de VRAIES données un filtre
// très sélectif (ex. une agence précise) peut faire passer presque toute une
// facette à 0 : l'utilisateur voit alors une liste quasi entièrement grisée et
// peut croire l'app cassée. À surveiller : si ce cas est fréquent, envisager un
// signal explicite (« aucune valeur compatible avec vos filtres ») plutôt qu'une
// simple désactivation silencieuse. Ne pas « corriger » à l'aveugle : à trancher
// sur données réelles.
export const optionCount = (
  f: Filters,
  key: MultiKey,
  value: string,
  agents: Agent[] = AGENTS,
  applySousTraitants = true
): number =>
  agents.filter((a) => a[key] === value && matchExcept(a, f, key, applySousTraitants)).length;

// Secteurs d'activité — CAS DUR « facette à ~60 options » : liste longue (bien
// au-delà des valeurs réellement portées par les agents) → le volet droit
// défile et la mini-recherche du popover devient indispensable pour retrouver
// une option. Les secteurs sans agent correspondant ressortent à 0 (option
// désactivée), comme n'importe quelle option morte. Inclut un libellé TRÈS LONG
// (cas dur « troncature du tag »).
const SECTEURS = [
  "Administrations publiques",
  "Aéroportuaire",
  "Agroalimentaire",
  "Ambassades / Consulats",
  "Assurances",
  "Automobile",
  "Banque / Finance",
  "Bijouterie / Joaillerie",
  "BTP / Chantiers",
  "Câbles et réseaux",
  "Centres commerciaux",
  "Centres de données",
  "Chimie / Pétrochimie",
  "Cinémas / Théâtres",
  "Cliniques privées",
  "Collectivités territoriales",
  "Concerts / Festivals",
  "Data centers",
  "Défense / Armement",
  "Distribution / Retail",
  "Édition / Presse",
  "Énergie / Utilities",
  "Enseignement supérieur",
  "Entrepôts frigorifiques",
  "Événementiel",
  "Ferroviaire",
  "Grande distribution",
  "Hôpitaux / Santé",
  "Hôtellerie / Restauration",
  "Immobilier / Property",
  "Industrie",
  "Industrie pharmaceutique",
  "Laboratoires de recherche",
  "Logistique / Entrepôts",
  "Luxe / Boutiques",
  "Maritime / Croisières",
  "Mines / Carrières",
  "Musées / Culture",
  "Nucléaire",
  "Parcs d'attractions",
  "Ports de plaisance",
  "Portuaire",
  "Sièges sociaux",
  "Sites classés Seveso",
  "Sites pétroliers et gaziers",
  "Stades / Arénas",
  "Stations d'épuration",
  "Télécommunications",
  "Tertiaire / Bureaux",
  "Transports",
  "Transports en commun urbains",
  "Universités / Écoles",
  "Zones commerciales",
  "Zones franches",
  "Zone industrialo-portuaire et plateformes logistiques multimodales du Grand Ouest",
];

// Domaines (valeurs proposées par facette) dérivés d'un jeu d'agents ; `secteur`
// garde la liste longue SECTEURS (cas dur « ~60 options »), indépendante du jeu.
export const domainsOf = (agents: Agent[]): Record<MultiKey, string[]> =>
  MULTI_KEYS.reduce(
    (acc, key) => {
      acc[key] =
        key === "secteur"
          ? SECTEURS
          : [...new Set(agents.map((a) => a[key]))].sort((x, y) => x.localeCompare(y, "fr"));
      return acc;
    },
    {} as Record<MultiKey, string[]>
  );

export const DOMAINS = domainsOf(AGENTS);

/**
 * Jeu de données d'une recette : les agents (déjà découpés par l'API), les
 * domaines proposés et le drapeau d'application de l'interrupteur sous-traitants.
 * UNE seule prop pour les composants ; défaut = le jeu global (tout le monde).
 */
export interface FiltresDataset {
  agents: Agent[];
  domains: Record<MultiKey, string[]>;
  applySousTraitants: boolean;
}

export const DEFAULT_DATASET: FiltresDataset = {
  agents: AGENTS,
  domains: DOMAINS,
  applySousTraitants: true,
};

const optionCountIn = (f: Filters, key: MultiKey, value: string, ds: FiltresDataset): number =>
  optionCount(f, key, value, ds.agents, ds.applySousTraitants);

export function facetCount(f: Filters, key: string): number {
  if (key === "sousTraitants") return f.sousTraitants ? 1 : 0;
  if (key === "dispo") return f.dispoMode === "tous" ? 0 : 1;
  return (f[key as MultiKey] ?? []).length;
}

export const totalActive = (f: Filters): number =>
  FACET_DEFS.reduce((n, d) => n + facetCount(f, d.key), 0);

/**
 * Filtres EFFECTIFS pour un rôle : les facettes que le rôle ne gère pas ne
 * sont **pas appliquées** — ni dans le popover, ni en tag, ni dans les
 * résultats. (On ne masque jamais un filtre appliqué : ce serait une liste
 * filtrée sans explication ni moyen de l'enlever.) `nameQuery` (la recherche)
 * n'est pas une facette et reste toujours actif.
 */
export function effectiveFilters(f: Filters, role?: Role): Filters {
  const visible = new Set(facetsForRole(role).map((d) => d.key));
  const out: Filters = { ...f };
  MULTI_KEYS.forEach((k) => {
    if (!visible.has(k)) out[k] = [];
  });
  // Remise à l'état INACTIF (comme les clés multi) : sans elle, un interrupteur
  // activé par un manager resterait compté (facetCount = 1) et ferait apparaître
  // un tag fantôme après bascule en partenaire. Ce `false` est inoffensif pour le
  // périmètre : un jeu déjà restreint se passe avec `applySousTraitants = false`.
  if (!visible.has("sousTraitants")) out.sousTraitants = false;
  if (!visible.has("dispo")) out.dispoMode = "tous";
  return out;
}

interface ActiveGroup {
  key: string;
  facet: string;
  values: string;
  count: number;
  clear: () => void;
}

export interface SavedView {
  id: string;
  name: string;
  filters: Filters;
}

// Groupes de valeurs actives (sert aux tags des filtres appliqués).
function groupsOf(f: Filters): { key: string; facet: string; values: string; count: number }[] {
  const out: { key: string; facet: string; values: string; count: number }[] = [];
  MULTI_KEYS.forEach((k) => {
    if (!f[k].length) return;
    const d = FACET_DEFS.find((x) => x.key === k)!;
    out.push({ key: k, facet: d.label, values: f[k].join(", "), count: f[k].length });
  });
  if (f.sousTraitants)
    out.push({ key: "sousTraitants", facet: "Sous-traitants", values: "Inclus", count: 1 });
  if (f.dispoMode !== "tous") {
    const m = DISPO_MODES.find((x) => x.id === f.dispoMode)!;
    out.push({ key: "dispo", facet: "Disponibilité", values: m.label, count: 1 });
  }
  return out;
}

// Deux jeux de filtres identiques ? (sert à marquer une recherche déjà
// enregistrée — icône bookmark pleine.)
export function sameFilters(a: Filters, b: Filters): boolean {
  if (a.sousTraitants !== b.sousTraitants || a.dispoMode !== b.dispoMode) return false;
  return MULTI_KEYS.every((k) => {
    const x = [...a[k]].sort();
    const y = [...b[k]].sort();
    return x.length === y.length && x.every((v, i) => v === y[i]);
  });
}

export const INITIAL_VIEWS: SavedView[] = [
  {
    id: "v-seed-1",
    name: "SSIAP 2 disponibles",
    filters: { ...emptyFilters(), diplome: ["SSIAP 2"], dispoMode: "disponibles" },
  },
  {
    id: "v-seed-2",
    name: "Cynophiles secteur Nord et Est",
    filters: { ...emptyFilters(), secteur: ["Nord", "Est"], emploi: ["Agent cynophile"] },
  },
  {
    id: "v-seed-3",
    name: "Formalités incomplètes",
    filters: { ...emptyFilters(), formalite: ["Pièce manquante"] },
  },
];

export const initialsOf = (nom: string): string =>
  nom
    .split(/\s+/)
    .map((w) => w[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();

// -----------------------------------------------------------------------
// Contrôles d'options d'une facette (volet droit du popover / de la feuille).

interface OptionRef {
  key: MultiKey;
  value: string;
}

// « Tout sélectionner / Tout désélectionner » : UNE seule case à cocher posée en tête de la
// liste d'options, au même endroit, qui change de rôle selon l'état — « Tout sélectionner »
// (décochée, ou tiret si la sélection est partielle : la cocher coche toutes les options
// SÉLECTIONNABLES affichées ; celles à 0 résultat, grisées, restent décochées), puis « Tout
// désélectionner » (cochée) une fois tout sélectionné, qui vide la sélection. Elle agit sur
// les options AFFICHÉES (`items`) — le domaine d'une facette dans le volet droit, le résultat
// d'une recherche locale dans la feuille, les correspondances d'une recherche transversale
// dans le popover — et n'est désactivée que s'il n'y a rien à cocher ni à décocher.
//
// `tall` (feuille mobile, cibles tactiles) : la ligne a la MÊME hauteur qu'une ligne de liste
// du DS (24 px de texte + 2 × `--space125`) — homogène avec « Filtres enregistrés ».
function ClearAllRow({
  items,
  filters,
  onChange,
  dataset,
  tall = false,
  withDivider = false,
  tightTop = false,
}: {
  items: OptionRef[];
  filters: Filters;
  onChange: (f: Filters) => void;
  dataset: FiltresDataset;
  tall?: boolean;
  /** Pose le filet de séparation sous la case : 8 px de blanc entre le TEXTE et le filet, et
   *  8 px entre le filet et la première option (voir le calcul ci-dessous). */
  withDivider?: boolean;
  /** Case posée en TÊTE de la vue (aucun champ de recherche avant elle) : annule le padding haut
   *  de la ligne haute (`tall`) pour que le TEXTE soit à 12 px du filet de l'en-tête (8 px du
   *  filet qui le suit). */
  tightTop?: boolean;
}): ReactElement {
  const isOn = (i: OptionRef): boolean => filters[i.key].includes(i.value);
  const selectable = items.filter(
    (i) => isOn(i) || optionCountIn(filters, i.key, i.value, dataset) > 0
  );
  const hasSelection = items.some(isOn);
  const allSelected = selectable.length > 0 && selectable.every(isOn);
  const clear = () => {
    const next: Filters = { ...filters };
    MULTI_KEYS.forEach((k) => {
      const drop = items.filter((i) => i.key === k).map((i) => i.value);
      if (drop.length) next[k] = filters[k].filter((v) => !drop.includes(v));
    });
    onChange(next);
  };
  const selectAll = () => {
    const next: Filters = { ...filters };
    MULTI_KEYS.forEach((k) => {
      const add = selectable
        .filter((i) => i.key === k && !filters[k].includes(i.value))
        .map((i) => i.value);
      if (add.length) next[k] = [...filters[k], ...add];
    });
    onChange(next);
  };
  const toggle = (
    <Checkbox
      isChecked={allSelected}
      isIndeterminate={hasSelection && !allSelected}
      isDisabled={selectable.length === 0}
      onChange={allSelected ? clear : selectAll}
      label={allSelected ? "Tout désélectionner" : "Tout sélectionner"}
    />
  );
  const row = tall ? (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        boxSizing: "border-box",
        minHeight: "calc(var(--size300) + 2 * var(--space125))",
      }}
    >
      {toggle}
    </div>
  ) : (
    toggle
  );
  if (!withDivider) return row;
  // Blanc autour du filet = 8 px (--space100) de chaque côté, composé de la marge de 4 px du
  // `Divider` (--space050) et d'un second palier de 4 px :
  // - au-dessus : `gap` de 4 px entre la case et le filet ; la ligne haute (`tall`) annule en plus
  //   son padding bas (--space125) par une marge négative → texte → filet = 8 px ;
  // - au-dessous : le `gap` de 4 px de la colonne parente s'ajoute à la marge du filet →
  //   filet → première option = 8 px ;
  // - en tête de vue (`tightTop`, facette sans recherche) : 4 px séparent déjà le filet de l'en-tête
  //   du corps du Drawer ; on annule le padding haut de la ligne (--space125) et on en garde 8 px
  //   de plus → 12 px entre le filet de l'en-tête et le texte (les autres écarts restent à 8 px).
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--space050)",
        ...(tall && tightTop ? { marginTop: "calc(-1 * var(--space125) + var(--space100))" } : {}),
      }}
    >
      <div style={tall ? { marginBottom: "calc(-1 * var(--space125))" } : undefined}>{row}</div>
      <Divider />
    </div>
  );
}

function OptionControls({
  def,
  filters,
  onChange,
  dataset,
}: {
  def: FacetDef;
  filters: Filters;
  onChange: (f: Filters) => void;
  dataset: FiltresDataset;
}): ReactElement {
  const patch = (p: Partial<Filters>) => onChange({ ...filters, ...p });
  const toggleMulti = (key: MultiKey, value: string) => {
    const has = filters[key].includes(value);
    onChange({
      ...filters,
      [key]: has ? filters[key].filter((v) => v !== value) : [...filters[key], value],
    });
  };
  if (def.kind === "switches") {
    return (
      <Switch isChecked={filters.sousTraitants} onChange={(v) => patch({ sousTraitants: v })}>
        Inclure les sous-traitants
      </Switch>
    );
  }
  if (def.kind === "dispo") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space200)" }}>
        <RadioGroup
          aria-label="Disponibilités"
          value={filters.dispoMode}
          onChange={(v) => patch({ dispoMode: v })}
        >
          {DISPO_MODES.map((m) => (
            <Radio key={m.id} value={m.id} label={m.label} />
          ))}
        </RadioGroup>
        {/* CAS DUR « plage de dates » : une plage Du → Au (deux DatePicker),
            plus une plage horaire début → fin. */}
        <div
          style={{
            display: "flex",
            gap: "var(--space150)",
            flexWrap: "wrap",
            alignItems: "flex-end",
          }}
        >
          <DatePicker aria-label="Du (date de début)" defaultValue={parseDate("2026-08-20")} />
          <DatePicker aria-label="Au (date de fin)" defaultValue={parseDate("2026-08-27")} />
          <TimePicker aria-label="Heure de début" defaultValue={new Time(18, 0)} />
          <TimePicker aria-label="Heure de fin" defaultValue={new Time(23, 0)} />
        </div>
      </div>
    );
  }
  const key = def.key as MultiKey;
  // Options AFFICHÉES : tout le domaine de la facette (pas de filtre local ici).
  const shown = dataset.domains[key];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space050)" }}>
      <ClearAllRow
        items={shown.map((value) => ({ key, value }))}
        filters={filters}
        onChange={onChange}
        dataset={dataset}
        withDivider
      />
      {shown.map((value) => {
        const n = optionCountIn(filters, key, value, dataset);
        const checked = filters[key].includes(value);
        return (
          <div
            key={value}
            style={{ display: "flex", alignItems: "center", gap: "var(--space100)" }}
          >
            <Checkbox
              isChecked={checked}
              isDisabled={n === 0 && !checked}
              onChange={() => toggleMulti(key, value)}
              label={value}
            />
            <span
              style={{
                marginLeft: "auto",
                fontSize: 12,
                color: "var(--text-default-subtlest-default)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {n}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// -----------------------------------------------------------------------
// Bascule popover ↔ feuille : le déclencheur `collapseLabel` du Button se réduit
// en icône seule sous `BREAKPOINTS.tablet` (`@container`), en réagissant au conteneur
// ancêtre le plus proche (ex. la `Page`, qui déclare `container: … / inline-size`).
// On observe CE MÊME conteneur pour rendre, dès que le bouton devient une icône,
// une feuille (bottom sheet) au lieu du popover — comme la recette mobile. Sans
// conteneur ancêtre ou sans ResizeObserver (SSR, tests), on reste en popover.

function useTriggerCollapsed(ref: React.RefObject<HTMLElement | null>, enabled: boolean): boolean {
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    if (!enabled) {
      setCollapsed(false);
      return undefined;
    }
    const start = ref.current;
    if (
      !start ||
      typeof ResizeObserver === "undefined" ||
      typeof getComputedStyle === "undefined"
    ) {
      return undefined;
    }
    // Conteneur ancêtre le plus proche établissant un contexte de requête
    // conteneur (`container-type` ≠ `normal`) — celui que résout le `@container`
    // du Button. Aucun → le bouton ne se replie jamais → on reste en popover.
    let el: HTMLElement | null = start.parentElement;
    let container: HTMLElement | null = null;
    while (el) {
      const ct = getComputedStyle(el).containerType;
      if (ct && ct !== "normal") {
        container = el;
        break;
      }
      el = el.parentElement;
    }
    if (!container) {
      setCollapsed(false);
      return undefined;
    }
    const ro = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      // Le Button se replie sous `BREAKPOINTS.tablet` (largeur de conteneur).
      setCollapsed(width > 0 && width < BREAKPOINTS.tablet);
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [ref, enabled]);
  return collapsed;
}

/**
 * Vrai quand la largeur de l'élément mesuré passe sous `threshold` px
 * (ResizeObserver sur l'élément lui-même, pas le viewport). Sert au repli
 * Table → liste compacte de `ResultsTable` (cf. décision d'audit : sous `BREAKPOINTS.tablet`,
 * le repli téléphone par défaut est la liste, jamais les cartes).
 */
export function useBelowWidth(
  ref: React.RefObject<HTMLElement | null>,
  threshold: number
): boolean {
  const [below, setBelow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      if (w > 0) setBelow(w < threshold);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, threshold]);
  return below;
}

// -----------------------------------------------------------------------
// FiltresPanel — bouton « Filtres » + panneau. Desktop (bouton large) : popover
// à deux volets. Compact (bouton réduit en icône seule) : feuille (bottom sheet)
// en drill-down, comme la recette mobile — MÊME source (`FiltresSheet`). C'EST la
// popup partagée. `scrollClassName` / `textActionClassName` viennent du CSS de
// la story (scrollbar fine + bouton texte sans soulignement).

export function FiltresPanel({
  filters,
  onChange,
  views,
  onSaveView,
  onDeleteView,
  role,
  dataset = DEFAULT_DATASET,
  canSaveViews = true,
  collapseLabel,
  scrollClassName,
  textActionClassName,
  isOpen: isOpenProp,
  onOpenChange: onOpenChangeProp,
  facet: facetProp,
  onFacetChange: onFacetChangeProp,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  views: SavedView[];
  onSaveView: (name: string) => void;
  /** Supprimer un filtre enregistré (croix de la feuille compacte). Absent =
   *  pas de suppression proposée. Sans effet en popover (les vues y vivent
   *  dans l'action `SavedSearchesMenu` voisine). */
  onDeleteView?: (id: string) => void;
  /** Rôle courant : filtre les facettes visibles (déclaratif). Absent = toutes. */
  role?: Role;
  /** Jeu de données (agents déjà découpés par l'API, domaines, drapeau
   *  sous-traitants). Défaut = jeu global. */
  dataset?: FiltresDataset;
  /** Filtres enregistrés disponibles ? Faux = aucun enregistrement : ni la ligne
   *  « Filtres enregistrés » ni « Donner un nom / Enregistrer ces filtres ».
   *  Décidé par l'appelant (un rôle peut ne pas avoir cette fonction). @default true */
  canSaveViews?: boolean;
  /** Replie le déclencheur en icône seule (carré) sous le breakpoint conteneur
   *  — pour les toolbars responsive. L'`aria-label` reste « Filtres ». Dès que
   *  le bouton est réduit en icône, le panneau s'ouvre en feuille (bottom sheet)
   *  au lieu du popover (comme la recette mobile). */
  collapseLabel?: boolean;
  scrollClassName?: string;
  textActionClassName?: string;
  /** Panneau ouvert (mode CONTRÔLÉ, ex. rouvert depuis le corps d'un tag actif). Absent = état interne. */
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Facette affichée (clé de `FACET_DEFS`) — contrôlée, comme `isOpen`. Sur la feuille compacte,
   *  elle ouvre directement la vue détail de cette facette. */
  facet?: string;
  onFacetChange?: (facet: string) => void;
}): ReactElement {
  const [openState, setOpenState] = useState(false);
  const [catState, setCatState] = useState<string>("societe");
  const open = isOpenProp ?? openState;
  const setOpen = (o: boolean) => {
    if (isOpenProp === undefined) setOpenState(o);
    onOpenChangeProp?.(o);
  };
  const cat = facetProp ?? catState;
  const setCat = (k: string) => {
    setCatState(k);
    onFacetChangeProp?.(k);
  };
  const [query, setQuery] = useState("");
  const [savingName, setSavingName] = useState<string | null>(null);
  const rootRef = useRef<HTMLSpanElement>(null);
  // Dès que le déclencheur `collapseLabel` se réduit en icône seule → feuille.
  const collapsed = useTriggerCollapsed(rootRef, !!collapseLabel);

  const toggleMulti = (key: MultiKey, value: string) => {
    const has = filters[key].includes(value);
    onChange({
      ...filters,
      [key]: has ? filters[key].filter((v) => v !== value) : [...filters[key], value],
    });
  };
  const clearAll = () => onChange(emptyFilters());

  // Visibilité par rôle, DÉCLARATIVE : on filtre `FACET_DEFS` sur le champ
  // `roles` de chaque facette — aucun test de rôle codé en dur ici.
  const visibleFacets = facetsForRole(role);
  const visibleMultiKeys = MULTI_KEYS.filter((k) => visibleFacets.some((d) => d.key === k));

  const total = totalActive(filters);
  const resultCount = filteredAgents(filters, dataset.agents, dataset.applySousTraitants).length;
  const isCurrentSaved = total > 0 && views.some((v) => sameFilters(v.filters, filters));
  const curDef = visibleFacets.find((d) => d.key === cat) ?? visibleFacets[0];
  const q = query.trim().toLowerCase();
  const searchHits = q
    ? visibleMultiKeys.flatMap((k) =>
        dataset.domains[k]
          .filter((v) => v.toLowerCase().includes(q))
          .map((v) => ({ key: k, value: v }))
      )
    : [];
  const saveView = () => {
    const name = (savingName ?? "").trim();
    if (!name) return;
    onSaveView(name);
    setSavingName(null);
  };

  const label =
    total > 0
      ? `Filtres, ${total} critère${total > 1 ? "s" : ""} actif${total > 1 ? "s" : ""}`
      : "Filtres";
  // L'apparence encode le RÔLE (secondaire → `outlined`), jamais l'état : le
  // bouton reste `outlined` partout (desktop, replié, mobile) — « Filtres » n'est
  // pas l'action principale de l'écran (c'est « Nouvel agent »). L'état ACTIF est
  // un simple signal : accent comète (bordure + libellé, via `color="comete"` sur
  // outlined) + badge compteur. Jamais de remplissage, qui le promouvrait au rang
  // d'action principale.
  const active = total > 0;
  const iconOnly = !!collapseLabel && collapsed;
  // `managed` = chemin feuille : c'est nous qui ouvrons (onPress) ; en popover
  // c'est le DialogTrigger de Popup qui gère le press.
  const triggerBtn = (managed: boolean): ReactElement => (
    <Button
      appearance="outlined"
      {...(active ? { color: "comete" as const } : {})}
      iconBefore="Tune"
      {...(collapseLabel ? { collapseLabel: true, shape: "square" as const } : {})}
      aria-label={label}
      {...(managed
        ? {
            onPress: () => setOpen(true),
            "aria-haspopup": "dialog" as const,
            "aria-expanded": open,
          }
        : {})}
    >
      Filtres
      {/* Le badge vit dans le même `span` que le libellé (le `gap` du Button ne
          s'y applique pas) : sans marge il colle au texte. `Badge` n'a pas de
          prop `style` → enveloppe dédiée, --space100 entre libellé et badge.
          Masqué en icône seule (le libellé — donc ce badge — disparaît avec
          `collapseLabel`) : il réapparaît en overlay sur l'icône. */}
      {!iconOnly && active && (
        <span style={{ display: "inline-flex", marginLeft: "var(--space100)" }}>
          <Badge label={String(total)} appearance="information" importance="high" />
        </span>
      )}
    </Button>
  );

  // Compact (icône seule) → feuille (bottom sheet), drill-down, comme le mobile.
  if (collapseLabel && collapsed) {
    return (
      <span ref={rootRef} style={{ display: "inline-flex" }}>
        <span style={{ position: "relative", display: "inline-flex" }}>
          {triggerBtn(true)}
          {/* Icône seule : le libellé « Filtres [N] » est masqué → le compteur
              revient en badge overlay sur le coin du bouton pour signaler les
              filtres actifs même replié. `aria-hidden` : le total est déjà porté
              par l'`aria-label` du bouton (pas de double annonce). */}
          {total > 0 && (
            <span
              aria-hidden
              style={{
                position: "absolute",
                top: "calc(-1 * var(--space050))",
                insetInlineEnd: "calc(-1 * var(--space050))",
                pointerEvents: "none",
              }}
            >
              <Badge label={String(total)} appearance="information" importance="high" />
            </span>
          )}
        </span>
        <FiltresSheet
          filters={filters}
          onChange={onChange}
          views={views}
          onSaveView={onSaveView}
          onApplyView={(v) => onChange(v.filters)}
          {...(onDeleteView ? { onDeleteView } : {})}
          role={role}
          dataset={dataset}
          canSaveViews={canSaveViews}
          isOpen={open}
          onOpenChange={setOpen}
          scrollClassName={scrollClassName}
          textActionClassName={textActionClassName}
          {...(facetProp ? { requestedFacet: facetProp } : {})}
        />
      </span>
    );
  }

  return (
    <span ref={rootRef} style={{ display: "inline-flex" }}>
      <Popup
        isOpen={open}
        onOpenChange={setOpen}
        placement="bottom-left"
        // `--popup-padding: 0` → la carte du Popup ne pose AUCUN padding : chaque
        // zone (recherche, volet gauche, volet droit, pied) porte déjà le sien, et
        // les filets de séparation doivent filer d'un bord à l'autre.
        style={
          {
            width: 720,
            maxWidth: "calc(100vw - 32px)",
            maxHeight: "min(calc(100vh - 24px), 520px)",
            overflow: "hidden",
            "--popup-padding": 0,
          } as CSSProperties
        }
        trigger={triggerBtn(false)}
      >
        <div style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
          <div style={{ flex: "none", padding: "var(--space200)" }}>
            <SearchField
              aria-label="Rechercher dans les filtres"
              placeholder="Rechercher une société, un secteur, un diplôme..."
              value={query}
              onChange={setQuery}
            />
          </div>
          {/* Les deux volets : hauteur RAISONNABLE et bornée (jamais tout le
            viewport). Le popover reste à la taille de son contenu ; le
            débordement (facette à ~60 options) défile DANS le volet droit, pas
            dans le popover. S'adapte vers le bas sur petit écran. */}
          <div
            style={{
              display: "flex",
              height: "min(380px, calc(100vh - 220px))",
              borderTop: "1px solid var(--border-neutral-subtlest)",
            }}
          >
            {/* Volet gauche : liste des facettes. */}
            <ul
              aria-label="Facettes"
              className={scrollClassName}
              style={{
                flex: "none",
                width: 232,
                minHeight: 0,
                margin: 0,
                padding: "var(--space100)",
                listStyle: "none",
                overflowY: "auto",
                borderRight: "1px solid var(--border-neutral-subtlest)",
              }}
            >
              {visibleFacets.map((d) => {
                const c = facetCount(filters, d.key);
                const active = !q && d.key === cat;
                return (
                  <li key={d.key}>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setCat(d.key);
                      }}
                      aria-current={active || undefined}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "var(--space100)",
                        width: "100%",
                        padding: "0 var(--space150)",
                        height: 40,
                        border: 0,
                        borderRadius: "var(--radius100)",
                        background: active ? "var(--background-brand-subtlest-default)" : "none",
                        color: active
                          ? "var(--text-brand-bold-default)"
                          : "var(--text-default-boldest-default)",
                        fontSize: 13.5,
                        fontWeight: active ? 600 : 500,
                        textAlign: "left",
                        cursor: "pointer",
                      }}
                    >
                      <span style={{ flex: 1 }}>{d.label}</span>
                      {c > 0 && (
                        <Badge label={String(c)} appearance="information" importance="high" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Volet droit : options de la facette courante, ou résultats de recherche. */}
            <div
              className={scrollClassName}
              style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "var(--space200)" }}
            >
              {q ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space050)" }}>
                  <p
                    style={{
                      margin: "0 0 var(--space100)",
                      fontSize: 12,
                      color: "var(--text-default-subtlest-default)",
                    }}
                  >
                    {searchHits.length} résultat{searchHits.length > 1 ? "s" : ""} pour «{" "}
                    {query.trim()} »
                  </p>
                  {searchHits.length > 0 ? (
                    <ClearAllRow
                      items={searchHits}
                      filters={filters}
                      onChange={onChange}
                      dataset={dataset}
                      withDivider
                    />
                  ) : null}
                  {searchHits.map(({ key, value }) => {
                    const n = optionCountIn(filters, key, value, dataset);
                    const facetLabel = FACET_DEFS.find((d) => d.key === key)!.label;
                    return (
                      <div
                        key={`${key}:${value}`}
                        style={{ display: "flex", alignItems: "center", gap: "var(--space100)" }}
                      >
                        <Checkbox
                          isChecked={filters[key].includes(value)}
                          isDisabled={n === 0 && !filters[key].includes(value)}
                          onChange={() => toggleMulti(key, value)}
                          label={value}
                        />
                        <span
                          style={{ fontSize: 11.5, color: "var(--text-default-subtlest-default)" }}
                        >
                          {facetLabel}
                        </span>
                        <span
                          style={{
                            marginLeft: "auto",
                            fontSize: 12,
                            color: "var(--text-default-subtlest-default)",
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {n}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <OptionControls
                  def={curDef}
                  filters={filters}
                  onChange={onChange}
                  dataset={dataset}
                />
              )}
            </div>
          </div>

          {/* Pied : enregistrer / compteur / réinitialiser. */}
          <div
            style={{
              flex: "none",
              display: "flex",
              alignItems: "center",
              gap: "var(--space150)",
              padding: "var(--space150) var(--space200)",
              borderTop: "1px solid var(--border-neutral-subtlest)",
            }}
          >
            {savingName === null ? (
              <>
                {!canSaveViews ? null : isCurrentSaved ? (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "var(--space075)",
                      padding: "0 var(--space075)",
                      fontSize: 13.5,
                      fontWeight: 600,
                      color: "var(--text-default-boldest-default)",
                    }}
                  >
                    <Icon icon="Bookmark" appearance="filled" size={18} />
                    Filtres enregistrés
                  </span>
                ) : (
                  <Button
                    appearance="subtle"
                    color="comete"
                    className={textActionClassName}
                    onPress={() => setSavingName("")}
                    isDisabled={total === 0}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "var(--space075)",
                      }}
                    >
                      <Icon icon="Bookmark" size={18} />
                      Enregistrer ces filtres
                    </span>
                  </Button>
                )}
                <div style={{ flex: 1 }} />
                <Button
                  appearance="subtle"
                  color="comete"
                  onPress={clearAll}
                  isDisabled={total === 0}
                >
                  Tout effacer
                </Button>
                {/* Filtrage en DIRECT : la table est déjà filtrée derrière. Ce
                    bouton ne fait que FERMER le panneau → apparence SECONDAIRE +
                    libellé informatif (nombre de résultats). Jamais une « porte
                    d'application » (contained primaire), qui annoncerait à tort
                    une validation obligatoire. */}
                <Button appearance="outlined" onPress={() => setOpen(false)}>
                  Voir {resultCount} agent{resultCount > 1 ? "s" : ""}
                </Button>
              </>
            ) : (
              <>
                <div style={{ flex: 1, maxWidth: 260 }}>
                  <TextField
                    aria-label="Nom de l'enregistrement"
                    placeholder="Nom de l'enregistrement"
                    value={savingName}
                    onChange={setSavingName}
                  />
                </div>
                <Button
                  appearance="contained"
                  color="comete"
                  onPress={saveView}
                  isDisabled={!savingName.trim()}
                >
                  Enregistrer
                </Button>
                <Button appearance="subtle" onPress={() => setSavingName(null)}>
                  Annuler
                </Button>
              </>
            )}
          </div>
        </div>
      </Popup>
    </span>
  );
}

// -----------------------------------------------------------------------
// FiltresSheet — panneau de filtres en FEUILLE (bottom sheet), drill-down. C'EST
// la feuille partagée : la recette mobile ET FiltresPanel compact la rendent à
// l'identique (source unique). Ouverture contrôlée (`isOpen` / `onOpenChange`) ;
// le déclencheur est rendu par l'appelant. Zéro CSS local (D11) : seules la
// scrollbar fine (`scrollClassName`) et le bouton texte sans soulignement
// (`textActionClassName`) viennent du CSS de la story ; tout le reste est inline.

export function FiltresSheet({
  filters,
  onChange,
  views,
  onSaveView,
  onApplyView,
  onDeleteView,
  role,
  dataset = DEFAULT_DATASET,
  canSaveViews = true,
  isOpen,
  onOpenChange,
  scrollClassName,
  textActionClassName,
  requestedFacet,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  views: SavedView[];
  onSaveView: (name: string) => void;
  /** Appliquer un filtre enregistré. La feuille se ferme ensuite (choix fait). */
  onApplyView: (view: SavedView) => void;
  /** Supprimer un filtre enregistré. Absent = pas de croix de suppression. */
  onDeleteView?: (id: string) => void;
  /** Rôle courant : filtre les facettes visibles (déclaratif). Absent = toutes. */
  role?: Role;
  /** Jeu de données (agents déjà découpés par l'API, domaines, drapeau
   *  sous-traitants). Défaut = jeu global. */
  dataset?: FiltresDataset;
  /** Filtres enregistrés disponibles ? Faux = aucun enregistrement : ni la ligne
   *  « Filtres enregistrés » ni « Donner un nom / Enregistrer ces filtres ».
   *  Décidé par l'appelant (un rôle peut ne pas avoir cette fonction). @default true */
  canSaveViews?: boolean;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  scrollClassName?: string;
  textActionClassName?: string;
  /** À l'ouverture, descend directement dans cette facette (clé de `FACET_DEFS`) — ex. depuis le
   *  corps d'un tag actif. */
  requestedFacet?: string;
}): ReactElement {
  const [facet, setFacet] = useState<string | null>(null);
  useEffect(() => {
    if (isOpen && requestedFacet) setFacet(requestedFacet);
  }, [isOpen, requestedFacet]);
  const [showViews, setShowViews] = useState(false);
  const [savingName, setSavingName] = useState<string | null>(null);
  // Recherche locale dans une catégorie à liste longue (ex. « Secteurs »).
  const [optionQuery, setOptionQuery] = useState("");

  const visibleFacets = facetsForRole(role);
  const patch = (p: Partial<Filters>) => onChange({ ...filters, ...p });
  const toggleMulti = (key: MultiKey, value: string) => {
    const has = filters[key].includes(value);
    onChange({
      ...filters,
      [key]: has ? filters[key].filter((v) => v !== value) : [...filters[key], value],
    });
  };
  const clearAll = () => onChange(emptyFilters());

  const results = filteredAgents(filters, dataset.agents, dataset.applySousTraitants);
  const total = totalActive(filters);
  // Filtre enregistré actuellement appliqué (si les filtres courants
  // correspondent à un enregistrement) : son nom s'affiche sur la ligne.
  const appliedView = total > 0 ? views.find((v) => sameFilters(v.filters, filters)) : undefined;
  const detailDef = facet ? (visibleFacets.find((d) => d.key === facet) ?? null) : null;
  // Enregistrer : seulement avec des filtres appliqués, non déjà enregistrés.
  const canSave = canSaveViews && total > 0 && !appliedView;

  const openFacet = (key: string) => {
    setOptionQuery("");
    setFacet(key);
  };
  const resetDrill = () => {
    setFacet(null);
    setShowViews(false);
    setSavingName(null);
    setOptionQuery("");
  };
  const applyView = (v: SavedView) => {
    onApplyView(v);
    resetDrill();
    onOpenChange(false);
  };
  const saveView = () => {
    const name = (savingName ?? "").trim();
    if (!name) return;
    onSaveView(name);
    setSavingName(null);
  };

  // En-tête de la feuille : le chevron retour occupe un emplacement réservé dans
  // les vues détail / recherches → le titre part de la même colonne partout.
  const back = () => {
    if (showViews) {
      setShowViews(false);
      setSavingName(null);
    } else {
      setFacet(null);
      setOptionQuery("");
    }
  };
  const sheetTitle = showViews
    ? "Filtres enregistrés"
    : savingName !== null
      ? "Enregistrer ces filtres"
      : detailDef
        ? detailDef.label
        : "Filtres";

  const optionControls = (def: FacetDef): ReactElement => {
    if (def.kind === "switches") {
      return (
        <Switch isChecked={filters.sousTraitants} onChange={(v) => patch({ sousTraitants: v })}>
          Inclure les sous-traitants
        </Switch>
      );
    }
    if (def.kind === "dispo") {
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space200)" }}>
          <RadioGroup
            aria-label="Disponibilités"
            value={filters.dispoMode}
            onChange={(v) => patch({ dispoMode: v })}
          >
            {DISPO_MODES.map((m) => (
              <Radio key={m.id} value={m.id} label={m.label} />
            ))}
          </RadioGroup>
          {/* CAS DUR « plage de dates » : une plage Du → Au (deux DatePicker),
              plus une plage horaire début → fin. */}
          <div
            style={{
              display: "flex",
              gap: "var(--space150)",
              flexWrap: "wrap",
              alignItems: "flex-end",
            }}
          >
            <DatePicker aria-label="Du (date de début)" defaultValue={parseDate("2026-08-20")} />
            <DatePicker aria-label="Au (date de fin)" defaultValue={parseDate("2026-08-27")} />
            <TimePicker aria-label="Heure de début" defaultValue={new Time(18, 0)} />
            <TimePicker aria-label="Heure de fin" defaultValue={new Time(23, 0)} />
          </div>
        </div>
      );
    }
    const key = def.key as MultiKey;
    const domain = dataset.domains[key];
    // Liste longue → barre de recherche pour filtrer les options par texte.
    const searchable = domain.length > 8;
    const query = optionQuery.trim().toLowerCase();
    const shown =
      searchable && query ? domain.filter((v) => v.toLowerCase().includes(query)) : domain;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space150)" }}>
        {searchable ? (
          <SearchField
            aria-label={`Rechercher dans ${def.label}`}
            placeholder="Rechercher"
            value={optionQuery}
            onChange={setOptionQuery}
          />
        ) : null}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space050)" }}>
          <ClearAllRow
            items={shown.map((value) => ({ key, value }))}
            filters={filters}
            onChange={onChange}
            dataset={dataset}
            tall
            withDivider={shown.length > 0}
            tightTop={!searchable}
          />
          {shown.map((value) => {
            const n = optionCountIn(filters, key, value, dataset);
            const checked = filters[key].includes(value);
            return (
              <div
                key={value}
                style={{ display: "flex", alignItems: "center", gap: "var(--space100)" }}
              >
                <span style={{ flex: "1 1 auto", minWidth: 0 }}>
                  <Checkbox
                    isChecked={checked}
                    isDisabled={n === 0 && !checked}
                    onChange={() => toggleMulti(key, value)}
                    label={value}
                  />
                </span>
                <span
                  style={{
                    flex: "none",
                    fontSize: "var(--font-size-ui-xs)",
                    color: "var(--text-default-subtlest-default)",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {n}
                </span>
              </div>
            );
          })}
          {shown.length === 0 ? (
            <p
              style={{
                padding: "var(--space200) 0",
                textAlign: "center",
                color: "var(--text-default-subtlest-default)",
                fontSize: 13,
              }}
            >
              Aucune option ne correspond.
            </p>
          ) : null}
        </div>
      </div>
    );
  };

  const startsWithSelectAll =
    detailDef !== null &&
    detailDef.kind !== "switches" &&
    detailDef.kind !== "dispo" &&
    dataset.domains[detailDef.key as MultiKey].length <= 8;

  const facetValue = (d: FacetDef): string => {
    if (d.kind === "dispo")
      return filters.dispoMode === "tous"
        ? ""
        : (DISPO_MODES.find((m) => m.id === filters.dispoMode)?.label ?? "");
    if (d.kind === "multi" && facetCount(filters, d.key) === 1)
      return filters[d.key as MultiKey][0] ?? "";
    return "";
  };

  // Styles inline (D11) repris des classes de la recette mobile : libellé de
  // facette prioritaire (ne rétrécit pas), valeur en fin de ligne qui se tronque.
  const facetLabelStyle = {
    flex: "none",
    fontFamily: "var(--font-family-primary)",
    fontSize: "var(--font-size-ui-s)",
    lineHeight: "var(--line-height-ui-s)",
    color: "var(--text-default-boldest-default)",
    whiteSpace: "nowrap",
  } as const;
  const facetTrailingStyle = {
    flex: "0 1 auto",
    marginLeft: "auto",
    display: "inline-flex",
    alignItems: "center",
    gap: "var(--space100)",
    minWidth: 0,
    color: "var(--text-default-subtlest-default)",
  } as const;
  const facetValueStyle = {
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontSize: "var(--font-size-ui-s)",
    color: "var(--text-default-subtlest-default)",
  } as const;
  // `textTransform: none` en inline bat le `.head` du DS (capitales) sans classe.
  const sectionTitleStyle = { textTransform: "none" } as const;
  // Les lignes DÉBORDENT sur toute la largeur de la feuille (`Bleed` compense le
  // padding horizontal de `DrawerBody`, --space300) : les états survol / appui /
  // focus vont d'un bord à l'autre. Chaque ligne reprend ce même retrait en
  // padding interne → le texte reste aligné sur le titre. (Pas de `isFlush`, qui
  // collerait l'état de survol au texte.)
  const bleedInset = "var(--space300)";
  const rowInset = { paddingLeft: bleedInset, paddingRight: bleedInset } as const;
  // Ligne avec action secondaire (croix, bouton Touch de 48 px) : le bouton est calé
  // à --space150 du bord pour que l'ICÔNE (centrée, 24 px) tombe sur la même
  // colonne que les chevrons des autres lignes ; le texte réserve la place du bouton.
  const actionOffset = "var(--space150)";
  const rowInsetWithAction = {
    paddingLeft: bleedInset,
    paddingRight: `calc(var(--space600) + ${actionOffset})`,
  } as const;

  return (
    <Drawer
      isOpen={isOpen}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) resetDrill();
      }}
      placement="bottom"
      swipeable
      size="auto"
      style={{ maxHeight: "85dvh" }}
      aria-label="Filtres"
    >
      <DrawerHeader>
        {/* Chevron retour dans les vues détail / recherches (drill-down). */}
        {showViews || detailDef ? (
          <Button
            appearance="subtle"
            density="touch"
            iconBefore="ChevronLeft"
            aria-label="Retour"
            onPress={back}
          />
        ) : null}
        <strong
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: "var(--font-size-ui-m)",
            fontWeight: "var(--font-weight-semibold)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {sheetTitle}
        </strong>
        {!showViews && savingName === null ? (
          <Button
            appearance="subtle"
            color="comete"
            density="touch"
            className={textActionClassName}
            onPress={clearAll}
            isDisabled={total === 0}
          >
            Tout effacer
          </Button>
        ) : null}
      </DrawerHeader>

      <Divider />

      <DrawerBody className={scrollClassName}>
        {showViews ? (
          views.length === 0 ? (
            <p
              style={{
                padding: "var(--space300) 0",
                textAlign: "center",
                color: "var(--text-default-subtlest-default)",
                fontSize: 13,
              }}
            >
              Aucun filtre enregistré.
            </p>
          ) : (
            <Bleed inline="300">
              <List aria-label="Filtres enregistrés">
                {views.map((v) => {
                  const n = totalActive(v.filters);
                  return (
                    <ListItemButton
                      key={v.id}
                      style={rowInsetWithAction}
                      onPress={() => applyView(v)}
                    >
                      <ListItemText
                        primary={v.name}
                        secondary={`${n} filtre${n > 1 ? "s" : ""} appliqué${n > 1 ? "s" : ""}`}
                      />
                      {onDeleteView ? (
                        <ListItemSecondaryAction style={{ right: actionOffset }}>
                          <Button
                            appearance="subtle"
                            density="touch"
                            iconBefore="Close"
                            aria-label={`Supprimer ${v.name}`}
                            onPress={() => onDeleteView(v.id)}
                          />
                        </ListItemSecondaryAction>
                      ) : null}
                    </ListItemButton>
                  );
                })}
              </List>
            </Bleed>
          )
        ) : savingName !== null ? (
          // Enregistrement : vue FOCALISÉE — seuls le champ et ses deux actions
          // sont présents/actifs. Facettes, pied « Voir N » et « Réinitialiser »
          // disparaissent le temps de nommer l'enregistrement.
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "var(--space200)",
              paddingBlock: "var(--space100)",
            }}
          >
            <TextField
              aria-label="Nom de l'enregistrement"
              placeholder="Nom de l'enregistrement"
              value={savingName}
              onChange={setSavingName}
            />
            {/* Expliqué ICI, au moment de nommer — pas en permanence dans le pied. */}
            <p
              style={{
                margin: 0,
                fontSize: "var(--font-size-ui-xxs)",
                lineHeight: "var(--line-height-ui-xxs)",
                color: "var(--text-default-subtlest-default)",
              }}
            >
              Vous les retrouverez ensuite dans vos filtres enregistrés, et vous les réappliquerez
              en un geste.
            </p>
            <div style={{ display: "flex", gap: "var(--space100)" }}>
              <Button
                appearance="contained"
                color="comete"
                density="touch"
                onPress={saveView}
                isDisabled={!savingName.trim()}
                style={{ flex: 1 }}
              >
                Enregistrer
              </Button>
              <Button
                appearance="subtle"
                density="touch"
                onPress={() => setSavingName(null)}
                style={{ flex: 1 }}
              >
                Annuler
              </Button>
            </div>
          </div>
        ) : detailDef ? (
          // Vue détail d'une facette : un peu d'air sous le filet de l'en-tête (le corps du
          // Drawer n'a pas de padding haut) — pour la recherche comme l'interrupteur. Sans champ
          // de recherche, la vue commence par « Tout sélectionner » : son texte est alors à 12 px du
          // filet de l'en-tête (8 px du filet qui le suit) (pas de padding ici, `tightTop` en bas).
          <div style={{ paddingTop: startsWithSelectAll ? 0 : "var(--space150)" }}>
            {optionControls(detailDef)}
          </div>
        ) : (
          // Colonne flex SANS `gap` : l'espace autour du filet entre les deux groupes est
          // celui du `Divider` (marge de 4 px de chaque côté) + le padding de la ligne
          // (--space125) au-dessus et celui du titre « Critères » en dessous — soit ~16 px de
          // blanc de part et d'autre, au lieu des ~33 px d'un `gap` empilé sur la marge du
          // `Divider` et le padding du titre.
          <div style={{ display: "flex", flexDirection: "column" }}>
            {canSaveViews ? (
              <>
                {/* List and filters : accéder aux filtres enregistrés. L'action « donner un nom »
                n'est PAS ici (elle se mélangeait aux critères) : elle vit dans le pied,
                à côté de « Voir N agents ». */}
                <Bleed inline="300">
                  <List aria-label="Filtres enregistrés">
                    <ListItemButton style={rowInset} onPress={() => setShowViews(true)}>
                      <span style={facetLabelStyle}>Filtres enregistrés</span>
                      <span style={facetTrailingStyle}>
                        {appliedView ? (
                          <span style={facetValueStyle}>{appliedView.name}</span>
                        ) : views.length > 0 ? (
                          <Badge
                            label={String(views.length)}
                            appearance="information"
                            importance="medium"
                          />
                        ) : null}
                        <Icon icon="ChevronRight" color="subtlest" />
                      </span>
                    </ListItemButton>
                  </List>
                </Bleed>

                <Divider />
              </>
            ) : null}

            {/* Facettes — libellé prioritaire, valeur en fin de ligne tronquée. */}
            <Bleed inline="300">
              <List aria-label="Critères">
                <ListHead style={{ ...sectionTitleStyle, ...rowInset }}>Critères</ListHead>
                {visibleFacets.map((d) => {
                  const c = facetCount(filters, d.key);
                  const val = facetValue(d);
                  return (
                    <ListItemButton key={d.key} style={rowInset} onPress={() => openFacet(d.key)}>
                      <span style={facetLabelStyle}>{d.label}</span>
                      <span style={facetTrailingStyle}>
                        {val ? (
                          <span style={facetValueStyle}>{val}</span>
                        ) : c > 0 ? (
                          <Badge label={String(c)} appearance="information" importance="high" />
                        ) : null}
                        <Icon icon="ChevronRight" color="subtlest" />
                      </span>
                    </ListItemButton>
                  );
                })}
              </List>
            </Bleed>
          </div>
        )}
      </DrawerBody>

      {/* Pied masqué pendant l'enregistrement : aucun autre élément actif. */}
      {savingName === null ? (
        <DrawerFooter>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "var(--space150)",
              width: "100%",
            }}
          >
            {/* Proposé UNIQUEMENT s'il y a des filtres appliqués qui ne correspondent
                pas déjà à un filtre enregistré. */}
            {canSave ? (
              <Button
                appearance="outlined"
                density="touch"
                iconBefore="Bookmark"
                onPress={() => setSavingName("")}
                style={{ width: "100%" }}
              >
                Donner un nom à ces filtres
              </Button>
            ) : null}
            {/* Filtrage en DIRECT : la liste est déjà filtrée. Ce bouton ne fait
                que FERMER la feuille → secondaire + libellé informatif, pas une
                porte d'application (contained primaire). */}
            <Button
              appearance="outlined"
              density="touch"
              onPress={() => onOpenChange(false)}
              style={{ width: "100%" }}
            >
              Voir {results.length} agent{results.length > 1 ? "s" : ""}
            </Button>
          </div>
        </DrawerFooter>
      ) : null}
    </Drawer>
  );
}

// -----------------------------------------------------------------------
// SavedSearchesMenu — « Filtres enregistrés » (action à droite de la barre).

export function SavedSearchesMenu({
  views,
  current,
  onApply,
  onDelete,
}: {
  views: SavedView[];
  /** Filtres courants — pour marquer l'enregistrement APPLIQUÉ (le cas échéant). */
  current: Filters;
  onApply: (v: SavedView) => void;
  onDelete: (id: string) => void;
}): ReactElement {
  const [open, setOpen] = useState(false);
  // L'enregistrement appliqué = celui dont les filtres correspondent aux filtres
  // courants (sameFilters). Aucun si l'utilisateur a modifié depuis.
  const applied = views.find((v) => sameFilters(v.filters, current));
  return (
    <MenuTrigger isOpen={open} onOpenChange={setOpen}>
      <Button appearance="outlined">
        <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--space075)" }}>
          {/* Bookmark REMPLI quand un enregistrement est appliqué, et son nom
              affiché sur le déclencheur — « lequel est sélectionné » d'un coup d'œil. */}
          <Icon icon="Bookmark" appearance={applied ? "filled" : "outlined"} size={18} />
          {applied ? applied.name : "Filtres enregistrés"}
        </span>
      </Button>
      <MenuPopover width={320}>
        <Menu
          aria-label="Filtres enregistrés"
          onAction={(key) => {
            const v = views.find((x) => x.id === key);
            if (v) onApply(v);
          }}
        >
          <MenuSection title="Filtres enregistrés">
            {views.length === 0 ? (
              <MenuItem id="__empty" isDisabled>
                Aucun filtre enregistré
              </MenuItem>
            ) : (
              views.map((v) => {
                const n = totalActive(v.filters);
                const isApplied = applied?.id === v.id;
                return (
                  <MenuItem
                    key={v.id}
                    id={v.id}
                    // Indicateur d'état : bookmark REMPLI = appliqué, contour = non.
                    elemBefore={
                      <Icon
                        icon="Bookmark"
                        appearance={isApplied ? "filled" : "outlined"}
                        size={18}
                      />
                    }
                    description={
                      isApplied
                        ? `Appliqué · ${n} critère${n > 1 ? "s" : ""}`
                        : `${n} critère${n > 1 ? "s" : ""}`
                    }
                    elemAfter={
                      <Button
                        appearance="subtle"
                        iconBefore="Close"
                        aria-label={`Supprimer ${v.name}`}
                        onPress={() => onDelete(v.id)}
                      />
                    }
                  >
                    {v.name}
                  </MenuItem>
                );
              })
            )}
          </MenuSection>
        </Menu>
      </MenuPopover>
    </MenuTrigger>
  );
}

// -----------------------------------------------------------------------
// useFiltresPanelControl — relie la rangée de tags actifs au panneau : le corps d'un tag rouvre
// `FiltresPanel` sur la facette du tag. `panelProps` se répand sur `FiltresPanel`, `openFacet`
// se passe à `ActiveFilterTags` (`onOpenFacet`).

export function useFiltresPanelControl(): {
  panelProps: {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    facet: string | undefined;
    onFacetChange: (facet: string) => void;
  };
  openFacet: (facet: string) => void;
} {
  const [isOpen, setIsOpen] = useState(false);
  const [facet, setFacet] = useState<string | undefined>(undefined);
  return {
    panelProps: {
      isOpen,
      onOpenChange: (open) => {
        setIsOpen(open);
        if (!open) setFacet(undefined);
      },
      facet,
      onFacetChange: setFacet,
    },
    openFacet: (key) => {
      setFacet(key);
      setIsOpen(true);
    },
  };
}

// -----------------------------------------------------------------------
// ActiveFilterTags — tags des filtres actifs, groupés par catégorie, sous la
// barre. Retour à la ligne + bascule « +N ↔ Réduire » au-delà de MAX_CHIPS.
// `textActionClassName` = « Tout effacer » (bouton texte discret).

export function ActiveFilterTags({
  filters,
  onChange,
  textActionClassName,
  onOpenFacet,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  textActionClassName?: string;
  /** Rend le CORPS des tags navigable : l'appelant rouvre le panneau sur la facette du tag
   *  (`useFiltresPanelControl().openFacet`). Absent = tags décoratifs (seule la croix agit). */
  onOpenFacet?: (facet: string) => void;
}): ReactElement | null {
  const [chipsExpanded, setChipsExpanded] = useState(false);
  const setFacet = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const clearAll = () => onChange(emptyFilters());
  const total = totalActive(filters);

  const groups: ActiveGroup[] = groupsOf(filters).map((g) => ({
    ...g,
    clear: () => {
      if (g.key === "sousTraitants") setFacet({ sousTraitants: false });
      else if (g.key === "dispo") setFacet({ dispoMode: "tous" });
      else setFacet({ [g.key]: [] });
    },
  }));

  const MAX_CHIPS = 4;
  // Nombre de chips masqués au repli (indépendant de l'état déplié, pour que la
  // bascule reste rendue une fois dépliée → repli possible).
  const overflowCount = Math.max(0, groups.length - MAX_CHIPS);
  const visibleGroups = chipsExpanded ? groups : groups.slice(0, MAX_CHIPS);

  const renderChip = (g: ActiveGroup): ReactElement => {
    // Format DOCUMENTÉ du tag : la FACETTE est toujours nommée, suivie de sa valeur (1 valeur) ou
    // du seul compteur (≥ 2) — « Secteurs : Nord », « Secteurs : 2 » — jamais « 1re valeur +N », qui ne
    // montrait qu'une valeur sur plusieurs. Le deux-points sépare ; aucune distinction visuelle
    // (même graisse régulière et même couleur pour la facette et la valeur). Le nom de facette ne se tronque pas ; la valeur (ellipsis) cède si
    // elle est longue, et la croix reste toujours visible. La croix EFFACE LA FACETTE entière (toutes
    // ses valeurs), comme l'annonce le tag. Le corps du tag, s'il est navigable (`onOpenFacet`),
    // rouvre le panneau sur cette facette. Le compteur seul étant elliptique à l'oral, le bouton
    // porte un nom accessible explicite (« Secteurs, 2 valeurs »).
    const value = g.count > 1 ? String(g.count) : (g.values.split(", ")[0] ?? "");
    const label = g.count > 1 ? `${g.facet}, ${g.count} valeurs` : `${g.facet}, ${value}`;
    const body = (
      <>
        <span style={{ flex: "none" }}>{g.facet}&nbsp;:</span>
        <span
          style={{
            minWidth: 0,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {value}
        </span>
      </>
    );
    const bodyStyle = {
      display: "inline-flex",
      alignItems: "center",
      gap: "var(--space050)",
      minWidth: 0,
      color: "inherit",
      font: "inherit",
    } as const;
    return (
      <span
        key={g.key}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "var(--space050)",
          height: 28,
          maxWidth: 320,
          padding: "0 var(--space075) 0 var(--space150)",
          borderRadius: "var(--radius-round)",
          background: "var(--background-brand-subtlest-default)",
          color: "var(--text-brand-bold-default)",
          fontSize: 12.5,
          fontWeight: 400,
        }}
      >
        {onOpenFacet ? (
          <button
            type="button"
            onClick={() => onOpenFacet(g.key)}
            aria-haspopup="dialog"
            aria-label={label}
            style={{ ...bodyStyle, padding: 0, border: 0, background: "none", cursor: "pointer" }}
          >
            {body}
          </button>
        ) : (
          <span style={bodyStyle}>{body}</span>
        )}
        <button
          type="button"
          onClick={g.clear}
          aria-label={`Retirer ${g.facet}`}
          style={{
            flex: "none",
            display: "inline-flex",
            padding: 4,
            border: 0,
            background: "none",
            borderRadius: "var(--radius-round)",
            cursor: "pointer",
            color: "inherit",
            opacity: 0.7,
          }}
        >
          <Icon icon="Close" size={12} />
        </button>
      </span>
    );
  };

  if (total === 0) return null;
  return (
    <div
      role="group"
      aria-label="Filtres actifs"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space075)",
        minHeight: 40,
        flexWrap: "wrap",
      }}
    >
      {visibleGroups.map(renderChip)}
      {overflowCount > 0 && (
        <button
          type="button"
          onClick={() => setChipsExpanded((v) => !v)}
          aria-expanded={chipsExpanded}
          aria-label={
            chipsExpanded
              ? "Réduire la liste des filtres actifs"
              : `Afficher ${overflowCount} filtre${overflowCount > 1 ? "s" : ""} de plus`
          }
          style={{
            display: "inline-flex",
            alignItems: "center",
            height: 28,
            padding: "0 var(--space150)",
            borderRadius: "var(--radius-round)",
            border: 0,
            background: "var(--background-brand-subtlest-default)",
            color: "var(--text-brand-bold-default)",
            fontSize: 12.5,
            fontWeight: 500,
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          {chipsExpanded ? "Réduire" : `+${overflowCount}`}
        </button>
      )}
      <Button appearance="subtle" color="comete" className={textActionClassName} onPress={clearAll}>
        Tout effacer
      </Button>
    </div>
  );
}

// -----------------------------------------------------------------------
// AgentsList — liste compacte d'agents : repli téléphone du tableau (sous
// `BREAKPOINTS.tablet`) ET liste de la recette mobile. MÊME liste partout. Décision d'audit
// (Table.stories « Table to cards ») : sous `BREAKPOINTS.tablet`, le repli par défaut est la
// liste compacte, jamais les cartes (une liste de N agents en cartes serait
// inexploitable).

export function AgentsList({ results }: { results: Agent[] }): ReactElement {
  if (results.length === 0) {
    return (
      <p
        style={{
          padding: "var(--space400) var(--space200)",
          textAlign: "center",
          color: "var(--text-default-subtlest-default)",
          fontSize: 13,
        }}
      >
        Aucun agent ne correspond.
      </p>
    );
  }
  return (
    <List aria-label="Liste des agents">
      {results.map((a) => (
        <ListItem key={a.nom}>
          <ListItemAvatar>
            <Avatar initials={initialsOf(a.nom)} alt={a.nom} />
          </ListItemAvatar>
          <ListItemText primary={a.nom} secondary={`${a.societe} · ${a.diplome}`} />
          <ListItemTrailing>
            <Tag
              label={DISPO_TAG[a.dispo].label}
              color={DISPO_TAG[a.dispo].color}
              appearance="subtle"
              shape="rounded"
            />
          </ListItemTrailing>
        </ListItem>
      ))}
    </List>
  );
}

// -----------------------------------------------------------------------
// ResultsTable — tableau des agents filtrés, RESPONSIVE (pattern DS Table → List).
// Seules les colonnes de CONFORT (Diplôme, Contrat) se masquent, sous `laptop` : le
// tableau descend à 4 colonnes (Agent, Société/Agence, Secteur, Disponibilité)
// mais JAMAIS en-dessous — on évite ainsi l'état « 2 colonnes + moitié vide ».
// La recette bascule en liste compacte (`AgentsList`) avant d'arriver là ; le
// repli interne ci-dessous (`tablet`) sert aux usages hors recette.

export function ResultsTable({
  filters,
  dataset = DEFAULT_DATASET,
}: {
  filters: Filters;
  dataset?: FiltresDataset;
}): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  // BREAKPOINTS.tablet : seuil de repli téléphone.
  const narrow = useBelowWidth(ref, BREAKPOINTS.tablet);
  const results = filteredAgents(filters, dataset.agents, dataset.applySousTraitants);
  return (
    <div ref={ref}>
      {narrow ? (
        <AgentsList results={results} />
      ) : (
        <Table responsive aria-label="Agents">
          <TableHead>
            <TableRow>
              <TableHeaderCell>Agent</TableHeaderCell>
              <TableHeaderCell>Société / Agence</TableHeaderCell>
              <TableHeaderCell>Secteur</TableHeaderCell>
              <TableHeaderCell hideBelow="laptop">Diplôme</TableHeaderCell>
              <TableHeaderCell hideBelow="laptop">Contrat</TableHeaderCell>
              <TableHeaderCell>Disponibilité</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody
            columnCount={6}
            isNoResults={results.length === 0}
            noResultsTitle="Aucun agent ne correspond"
            noResultsDescription="Ajustez ou réinitialisez les filtres pour élargir la recherche."
            noResultsAction={
              <Button appearance="outlined" onPress={() => undefined}>
                Tout effacer
              </Button>
            }
          >
            {results.map((a) => (
              <TableRow key={a.nom}>
                <TableCell>{a.nom}</TableCell>
                <TableCell>{a.societe}</TableCell>
                <TableCell>{a.secteur}</TableCell>
                <TableCell hideBelow="laptop">{a.diplome}</TableCell>
                <TableCell hideBelow="laptop">{a.contrat}</TableCell>
                <TableCell>
                  <Tag
                    label={DISPO_TAG[a.dispo].label}
                    color={DISPO_TAG[a.dispo].color}
                    appearance="subtle"
                    shape="rounded"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

// Ref util partagé (compteur de vues sauvegardées) — pratique pour les
// consommateurs qui gèrent l'état `views`.
export function useSavedViews(initial: SavedView[] = INITIAL_VIEWS) {
  const [views, setViews] = useState<SavedView[]>(initial);
  const seq = useRef(0);
  const save = (name: string, filters: Filters) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    seq.current += 1;
    setViews((vs) => [...vs, { id: `v-${seq.current}`, name: trimmed, filters }]);
  };
  const remove = (id: string) => setViews((vs) => vs.filter((v) => v.id !== id));
  return { views, setViews, save, remove };
}
