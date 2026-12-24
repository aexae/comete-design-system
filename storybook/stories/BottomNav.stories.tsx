// BottomNav — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, type Ref, useEffect, useState } from "react";
import { within, userEvent, expect } from "storybook/test";
import {
  BottomNav,
  BottomNavItem,
  Button,
  Icon,
  List,
  ListHead,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListItemTrailing,
  Page,
} from "@aexae/comete-design-system/components";
import { BREAKPOINTS } from "@aexae/comete-design-system";
import type { IconName } from "@aexae/comete-icons";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/BottomNav.usage";
import usageSource from "./usage/BottomNav.usage.tsx?raw";
import { GuidelinesFlat } from "./_guidelines";
import css from "./BottomNav.stories.module.css";
import { QuickActionsMenuDemo } from "./_quickActionsMenuDemo";
import { ComponentStage } from "./_stage";
import { NAV_SPACES, mobileEntries, plusSections, type NavSpace } from "./_navSpaces";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Meta — la barre complète. Les stories de l'item vivent dans la sous-page
// « Navigation/BottomNav/Item » (BottomNavItem.stories.tsx), comme SideNav / SideNav.Item.

const meta = {
  title: "Navigation/BottomNav",
  component: BottomNav,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Navigation principale de l’application mobile, fixée en bas d’écran : 3 à 5 destinations et une action centrale. Sous le breakpoint tablet uniquement. Au-delà, utiliser SideNav.",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <GuidelinesFlat
              when={[
                "Navigation principale sur mobile : 3 à 5 destinations de premier niveau accessibles au pouce.",
                `Quand l'application est installée sur un téléphone (sous le breakpoint tablet, ${BREAKPOINTS.tablet} px). Dès tablet, tablette portrait comprise, l'application passe à la SideNav.`,
                "Applications web progressives (PWA) ou apps hybrides multi-plateformes.",
              ]}
              avoid={[
                "Un desktop avec navigation riche → SideNav.",
                "Une barre globale marque/compte → Page.Bar.",
                "Plus de 5 destinations → les regrouper dans un item « Plus » (popup ou page). Jamais pour une action de création : c'est le rôle du FAB.",
              ]}
              best={[
                "3 à 5 items avec icône + libellé court ; un seul actif reflétant la vue courante.",
                "Icônes explicites et cohérentes ; réserver le débordement à un menu « Plus ».",
                "Masquer la BottomNav au scroll descendant pour gagner de l'espace, la réafficher au scroll montant.",
                "Avec un bouton d'action central (BottomNav.Action) : exactement 2 items de chaque côté (2 + Action + 2).",
                "« Plus » ≠ FAB. L'item « Plus » regroupe des **destinations** secondaires : il mène quelque part (page) ou garde le contexte (popup), puis se sélectionne ou se referme. Le FAB (`BottomNav.Action`) lance une **action** de création : il ouvre un menu d'actions (`QuickActionsMenu`), ne se sélectionne jamais et n'est pas une destination.",
                "Ne pas mélanger : pas de destinations derrière le FAB, pas d'actions de création derrière « Plus ».",
              ]}
              accessibility={[
                "Chaque item a un libellé (visible ou `aria-label`) ; item courant via `aria-current`.",
                "Cibles tactiles suffisamment grandes ; navigation possible au clavier.",
                "Assurer un contraste suffisant entre l'icône active et les icônes inactives.",
              ]}
              doExample={{
                example: (
                  <div style={{ width: "100%" }}>
                    <BottomNav>
                      <BottomNavItem label="Accueil" icon="Home" isSelected />
                      <BottomNavItem label="Ma fiche" icon="Assignment" />
                      <BottomNavItem label="Planning" icon="CalendarMonth" />
                    </BottomNav>
                  </div>
                ),
                caption: "Libellés courts : lisibles d'un coup d'œil.",
              }}
              dontExample={{
                example: (
                  <div style={{ width: "100%" }}>
                    <BottomNav>
                      <BottomNavItem label="Accueil" icon="Home" isSelected />
                      <BottomNavItem label="Rapports et analyses détaillés" icon="Assignment" />
                      <BottomNavItem label="Planning" icon="CalendarMonth" />
                    </BottomNav>
                  </div>
                ),
                caption: "Libellés trop longs : tronqués par « … », illisibles.",
              }}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("2524:18591") },
  },
  decorators: [
    // Cadre de 402px pour les barres complètes ; les stories plein viewport (`noFrame`, ex.
    // recette QuickActionsMenu) s'en passent : un cadre fixe les ferait rétrécir / déborder.
    (Story: () => ReactNode, context: { parameters: { noFrame?: boolean } }) =>
      context.parameters.noFrame ? (
        <Story />
      ) : (
        <div style={{ display: "flex", justifyContent: "center", width: 402 }}>
          <Story />
        </div>
      ),
  ],
} satisfies Meta<typeof BottomNav>;

export default meta;
type Story = StoryObj<typeof BottomNav>;

// -----------------------------------------------------------------------
// Barres complètes interactives — un contrôle « Item actif » pilote l'item
// sélectionné (cliquer un item l'active aussi ; un seul actif à la fois).

/** Story dont l'unique arg est l'item actif (non lié aux props BottomNavItem). */
type NavStory = StoryObj<{ active: string }>;

interface NavItemDef {
  label: string;
  icon: IconName;
  badge?: string;
}

function InteractiveBottomNav({
  items,
  active,
}: {
  items: NavItemDef[];
  active: string;
}): ReactNode {
  const [selected, setSelected] = useState(active);
  // Le contrôle Storybook « Item actif » repositionne la sélection.
  useEffect(() => {
    setSelected(active);
  }, [active]);
  return (
    <BottomNav>
      {items.map((item) => (
        <BottomNavItem
          key={item.label}
          label={item.label}
          icon={item.icon}
          badge={item.badge}
          isSelected={selected === item.label}
          onClick={() => {
            setSelected(item.label);
          }}
        />
      ))}
    </BottomNav>
  );
}

/**
 * Écran de démo (cadre téléphone) : place la barre en bas d'un fond clair, comme
 * sur mobile. Utilisé par toutes les stories de barre complète pour un contexte
 * cohérent.
 */
function PhoneScreen({
  children,
  screenRef,
}: {
  children: ReactNode;
  /** Ref de l'écran : sert de LIMITE (`boundaryElement`) aux popovers de la barre. */
  screenRef?: Ref<HTMLDivElement>;
}): ReactNode {
  return (
    <div ref={screenRef} className={css["screen"]}>
      {children}
      {/* Home indicator iOS, comme dans la story field tool */}
      <div aria-hidden className={css["homeIndicator"]} />
    </div>
  );
}

/**
 * Présentation façon Figma (nœud 21140:1176) : la barre seule, à la largeur d'un
 * téléphone, posée sur le voile de présentation et centrée dans le viewport. Le home
 * indicator iOS est dessiné dans la safe-area basse de la barre.
 */
function NavStage({ children }: { children: ReactNode }): ReactNode {
  return (
    <ComponentStage width="phone">
      {children}
      <div aria-hidden className={css["homeIndicator"]} />
    </ComponentStage>
  );
}

/** Paramètres communs des barres présentées sur la scène (sans le cadre de 402 px). */
const STAGE_PARAMETERS = {
  noFrame: true,
  layout: "centered",
  design: { type: "figma", url: figmaUrl("21140:1176") },
} as const;

// Destinations RÉELLES de Link (comete_webapp : navConfig.js, locales/fr/mce.json).
// Ces libellés sont plus longs que de simples exemples : ils révèlent la
// troncature à 10 px, et la barre de Link porte jusqu'à SIX emplacements
// (5 destinations + « Plus »).
const MANAGER_ITEMS: NavItemDef[] = [
  { label: "Accueil", icon: "Home" },
  { label: "Agents", icon: "Group" },
  { label: "Sites", icon: "Site" },
  { label: "Pointages", icon: "Clockings" },
];

const AGENT_ITEMS: NavItemDef[] = [
  { label: "Accueil", icon: "Home" },
  { label: "Ma fiche", icon: "Assignment" },
  { label: "Planning", icon: "CalendarMonth" },
  { label: "Demandes", icon: "Forum", badge: "3" },
  { label: "Missions", icon: "Star" },
];

/** Entrées derrière le « Plus » (popup ou page) — libellés de Link. */
const PLUS_SECTIONS: { title: string; entries: { label: string; icon: IconName }[] }[] = [
  {
    title: "Main courante",
    entries: [
      { label: "Main courante", icon: "MenuBook" },
      { label: "Formulaires d'évènements", icon: "EventNote" },
      { label: "Rondes", icon: "Patrol" },
      { label: "Formulaires", icon: "FormEdit" },
    ],
  },
  {
    title: "Administration",
    entries: [
      { label: "Utilisateurs", icon: "Group" },
      { label: "Droits d'accès", icon: "ManageAccounts" },
    ],
  },
];

/** Quatre items — **Manager** (Accueil, Agents, Sites, Pointages). Contrôle « Item actif ». */
export const FourItems: NavStory = {
  name: "Four items",
  parameters: {
    controls: { include: ["active"] },
    ...STAGE_PARAMETERS,
  },
  argTypes: {
    active: { name: "Item actif", control: "radio", options: MANAGER_ITEMS.map((i) => i.label) },
  },
  args: { active: "Accueil" },
  render: (args) => (
    <NavStage>
      <InteractiveBottomNav items={MANAGER_ITEMS} active={args.active} />
    </NavStage>
  ),
};

/** Cinq items (maximum recommandé) — **Agent**. Contrôle « Item actif ». */
export const FiveItems: NavStory = {
  name: "Five items",
  parameters: {
    controls: { include: ["active"] },
    ...STAGE_PARAMETERS,
  },
  argTypes: {
    active: { name: "Item actif", control: "radio", options: AGENT_ITEMS.map((i) => i.label) },
  },
  args: { active: "Accueil" },
  render: (args) => (
    <NavStage>
      <InteractiveBottomNav items={AGENT_ITEMS} active={args.active} />
    </NavStage>
  ),
};

interface SpaceArgs {
  espace: NavSpace;
  mce: boolean;
  administration: boolean;
}

const SPACE_ARG_TYPES = {
  espace: { name: "Espace", control: "radio", options: NAV_SPACES },
  mce: { name: "Accès MCE", control: "boolean" },
  administration: { name: "Accès Administration", control: "boolean" },
} as const;

/**
 * **Espaces de Link** — la barre réelle de chaque espace (manager, agent, client,
 * partenaire). Le manager ajoute les entrées MCE et Admin, l'agent et le client une
 * entrée « Plus », destination qui mène à la page « Plus » (voir la story suivante),
 * chacune seulement si l'utilisateur y a accès. Mêmes barres que les contenus
 * `BottomNav / Menu / …` de Figma. Avec tous les accès, le manager, l'agent et le client
 * dépassent les 5 entrées recommandées : écart de l'application, consigné.
 */
export const Spaces: StoryObj<SpaceArgs> = {
  name: "Espaces",
  parameters: { ...STAGE_PARAMETERS, controls: { include: ["espace", "mce", "administration"] } },
  args: { espace: "manager", mce: true, administration: true },
  argTypes: SPACE_ARG_TYPES,
  render: ({ espace, mce, administration }) => {
    const items = mobileEntries(espace, { mce, admin: administration });
    return (
      <NavStage>
        <InteractiveBottomNav key={espace} items={items} active={items[0]?.label ?? ""} />
      </NavStage>
    );
  },
};

/** Page « Plus » d'un espace : barre de page avec retour, entrées par section, « Plus » sélectionné. */
function SpacePlusPage({ espace, mce, administration }: SpaceArgs): ReactNode {
  const access = { mce, admin: administration };
  return (
    <PhoneScreen>
      <div className={css["pageFill"]}>
        <Page globalActions={null}>
          <Page.Bar
            size="compact"
            title="Plus"
            leading={<Button appearance="subtle" iconBefore="ChevronLeft" aria-label="Retour" />}
          />
          <Page.Body>
            <List aria-label="Plus">
              {plusSections(espace, access).flatMap((section) => [
                <ListHead key={`head-${section.title}`}>{section.title}</ListHead>,
                ...section.entries.map((entry) => (
                  <ListItemButton key={`${section.title}-${entry.label}`}>
                    <ListItemIcon>
                      <Icon icon={entry.icon} size={24} color="subtle" />
                    </ListItemIcon>
                    <ListItemText primary={entry.label} />
                    <ListItemTrailing>
                      <Icon icon="ChevronRight" size={24} color="subtlest" />
                    </ListItemTrailing>
                  </ListItemButton>
                )),
              ])}
            </List>
          </Page.Body>
        </Page>
      </div>
      <BottomNav>
        {mobileEntries(espace, access).map((item) => (
          <BottomNavItem
            key={item.label}
            label={item.label}
            icon={item.icon}
            isSelected={item.label === "Plus"}
          />
        ))}
      </BottomNav>
    </PhoneScreen>
  );
}

/**
 * **Espaces, page « Plus »** — agent et client : « Plus » est une destination. Il mène à
 * une page qui liste les entrées MCE et Administration, et reste sélectionné dans la barre.
 * `QuickActionsMenu` est réservé au bouton d'action central (FAB).
 */
export const SpacesPlusPage: StoryObj<SpaceArgs> = {
  name: "Espaces, page Plus",
  parameters: { layout: "centered", noFrame: true },
  args: { espace: "agent", mce: true, administration: true },
  argTypes: {
    ...SPACE_ARG_TYPES,
    espace: { ...SPACE_ARG_TYPES.espace, options: ["agent", "client"] },
  },
  render: (args) => <SpacePlusPage {...args} />,
};

// Test : jouée par Vitest seulement, absente du menu et de la doc.
export const SpacesPlusPageTest: StoryObj<SpaceArgs> = {
  ...SpacesPlusPage,
  name: "Espaces, page Plus (test)",
  tags: ["!dev", "!autodocs"],
  args: { espace: "client", mce: true, administration: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const plus = within(canvas.getByRole("navigation")).getByRole("button", { name: "Plus" });
    await expect(plus).toHaveAttribute("aria-current");
    await expect(plus).not.toHaveAttribute("aria-expanded");
    const list = within(canvas.getByRole("list", { name: "Plus" }));
    const names = list.getAllByRole("button").map((b) => b.textContent);
    await expect(names).toEqual([
      "Évènements",
      "Main courante",
      "Formulaires",
      "Utilisateurs",
      "Droits d’accès",
    ]);
  },
};

const LONG_LABEL_ITEMS: NavItemDef[] = [
  { label: "Accueil", icon: "Home" },
  { label: "Rapports et analyses détaillés", icon: "Assignment" },
  { label: "Planning des interventions", icon: "CalendarMonth" },
  { label: "Missions", icon: "Star" },
];

/**
 * **Garde-fou** : un libellé trop long est tronqué avec ellipsis. Cas à éviter
 * en production — voir les guidelines, préférer un libellé court. Interactive :
 * cliquer un item l'active (ou via le contrôle « Item actif »).
 */
export const LongLabel: NavStory = {
  parameters: {
    controls: { include: ["active"] },
    ...STAGE_PARAMETERS,
  },
  argTypes: {
    active: { name: "Item actif", control: "radio", options: LONG_LABEL_ITEMS.map((i) => i.label) },
  },
  args: { active: "Accueil" },
  render: (args) => (
    <NavStage>
      <InteractiveBottomNav items={LONG_LABEL_ITEMS} active={args.active} />
    </NavStage>
  ),
};

// -----------------------------------------------------------------------
// « Plus » en page — l'alternative au popup : une destination, pas un calque
//
// Libellés réels de Link (voir PLUS_SECTIONS). Toute la
// structure (écran, zone de page qui défile) passe par le CSS module.

function PlusPageDemo(): ReactNode {
  return (
    <PhoneScreen>
      <div className={css["pageFill"]}>
        <Page globalActions={null}>
          {/* Une seule affordance de navigation dans `leading` : le retour. */}
          <Page.Bar
            size="compact"
            title="Plus"
            leading={<Button appearance="subtle" iconBefore="ChevronLeft" aria-label="Retour" />}
          />
          <Page.Body>
            <List aria-label="Plus">
              {PLUS_SECTIONS.flatMap((section) => [
                <ListHead key={`head-${section.title}`}>{section.title}</ListHead>,
                ...section.entries.map((entry) => (
                  <ListItemButton key={entry.label}>
                    <ListItemIcon>
                      <Icon icon={entry.icon} size={24} color="subtle" />
                    </ListItemIcon>
                    <ListItemText primary={entry.label} />
                    <ListItemTrailing>
                      <Icon icon="ChevronRight" size={24} color="subtlest" />
                    </ListItemTrailing>
                  </ListItemButton>
                )),
              ])}
            </List>
          </Page.Body>
        </Page>
      </div>
      {/* « Plus » est une destination : sélectionné comme ses voisines, jamais
          `isOpen` — pas d'icône de fermeture, rien ne se referme. */}
      <BottomNav>
        {AGENT_ITEMS.map((item) => (
          <BottomNavItem key={item.label} label={item.label} icon={item.icon} badge={item.badge} />
        ))}
        <BottomNavItem label="Plus" icon="MoreHoriz" isSelected />
      </BottomNav>
    </PhoneScreen>
  );
}

/**
 * **Plus page** — l'alternative au popup : « Plus » n'ouvre pas de calque,
 * c'est une **destination** qui mène à un écran (barre de page avec retour,
 * liste en deux sections). Le « Plus » reste **sélectionné** (bleu, comme ses
 * voisines), sans état ouvert ni icône de fermeture.
 *
 * Le popup garde le contexte de la page mais plafonne à quelques entrées ; la
 * page n'a pas de plafond, entre dans l'historique du navigateur et laisse le
 * « Plus » sélectionné.
 */
export const PlusPage: Story = {
  name: "Plus page",
  parameters: { layout: "centered", controls: { disable: true } },
  render: () => <PlusPageDemo />,
};

// Test : jouée par Vitest seulement, absente du menu et de la doc.
export const PlusPageInteractions: Story = {
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "centered" },
  render: () => <PlusPageDemo />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("la barre de page expose le titre « Plus »", async () => {
      await expect(canvas.getByRole("heading", { level: 1, name: "Plus" })).toBeInTheDocument();
    });

    await step("« Retour » est présent et atteignable au clavier", async () => {
      const back = canvas.getByRole("button", { name: "Retour" });
      await userEvent.tab();
      await expect(back).toHaveFocus();
    });

    await step("« Plus » est une destination : sélectionné, sans aria-expanded", async () => {
      const nav = within(canvas.getByRole("navigation"));
      const plus = nav.getByRole("button", { name: "Plus" });
      await expect(plus).not.toHaveAttribute("aria-expanded");
      await expect(plus).toHaveAttribute("aria-current");
    });

    await step("la liste expose les six entrées attendues", async () => {
      const list = within(canvas.getByRole("list", { name: "Plus" }));
      const names = list.getAllByRole("button").map((b) => b.textContent);
      await expect(names).toEqual([
        "Main courante",
        "Formulaires d'évènements",
        "Rondes",
        "Formulaires",
        "Utilisateurs",
        "Droits d'accès",
      ]);
    });
  },
};

// -----------------------------------------------------------------------
// Recette FAB — BottomNav.Action + QuickActionsMenu

/**
 * **Recette FAB** — le bouton d'action central (`BottomNav.Action`) ouvre `QuickActionsMenu` : des
 * **pastilles flottantes** au-dessus d'un voile, une par action rapide (pastille d'icône à
 * gauche, libellé à droite).
 *
 * - **Vocabulaire réel** : les deux actions du FAB de l'agent en MCE (Link) — « Déclarer un
 *   évènement » et « Démarrer une ronde ». Aucune n'est `critical` : MCE n'a aucune notion de
 *   gravité ; ce sont l'icône et le verbe qui distinguent, pas la couleur (ADR 0002 — la
 *   couleur porte la nature, jamais l'identité) ;
 * - une rangée = un libellé et rien d'autre (pas de description : une action qui a besoin
 *   d'être expliquée est une entrée de **tiroir** (`Drawer`)) ;
 * - pas de « Fermer » : le FAB pivote en croix et le voile est touchable ; Échap ferme
 *   aussi, et le focus revient sur le FAB ;
 * - 5 actions au plus.
 *
 * La couche est plein écran : la story tourne en **viewport mobile** pour que voile,
 * pastilles et FAB s'alignent.
 */
export const QuickActionsMenuRecipe: Story = {
  name: "With FAB — quick actions",
  globals: { viewport: { value: "cometeMobileAgent", isRotated: false } },
  parameters: { controls: { disable: true }, layout: "fullscreen", noFrame: true },
  render: () => <QuickActionsMenuDemo />,
};
