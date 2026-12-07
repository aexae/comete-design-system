// SideNav — story principale (composition complète)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { within, userEvent, expect, waitFor } from "storybook/test";
import { SideNav, Logo, Page, Button, Drawer } from "@aexae/comete-design-system/components";
import { BREAKPOINTS } from "@aexae/comete-design-system";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import {
  AppShell,
  AppNav,
  DemoPageContent,
  SideNavOnly,
  AppFooterBrand,
  SelectableNavSection,
  type DemoNavItem,
} from "./_appShell";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

const meta: Meta = {
  title: "Navigation/SideNav",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Navigation principale latérale, déployée ou en rail, pour les sections de l’application. Dès le breakpoint laptop sur le web, dès tablet dans l’application. En dessous, utiliser BottomNav ou un Drawer." +
          "**Règles par contexte et largeur** — le DS ne pose aucune media query, l'app choisit le mode. Trois axes **indépendants** (voir plus bas) : ici, le composant de navigation.\n\n" +
          "| Largeur | Web | Application |\n| --- | --- | --- |\n" +
          `| < \`tablet\` (${BREAKPOINTS.tablet} px) | bouton LeftPanelOpen + \`Drawer\` à gauche | **BottomNav** |\n` +
          `| \`tablet\` à \`laptop\` (${BREAKPOINTS.tablet} à ${BREAKPOINTS.laptop} px exclu) | bouton LeftPanelOpen + \`Drawer\` à gauche | **SideNav** |\n` +
          `| ≥ \`laptop\` (${BREAKPOINTS.laptop} px) | **SideNav** persistante, déployée (240 px) ou rail (80 px) | **SideNav** |\n\n` +
          `Le web bascule à **\`laptop\`** (${BREAKPOINTS.laptop} px), l'application à **\`tablet\`** (${BREAKPOINTS.tablet} px) : deux breakpoints différents de \`BREAKPOINTS\`, assumés. L'application branche sa navigation sur \`breakpointUp("tablet")\` et le web sur \`breakpointUp("laptop")\` (aucune valeur en dur). Sur le web, la SideNav n'est persistante qu'en desktop ; en dessous elle s'affiche dans un **\`Drawer\` à gauche**, par-dessus le viewport, et ne pousse jamais le contenu. Elle ne s'agrandit **jamais au survol** : on la déploie par le bouton de bascule ou \`Ctrl/Cmd+Shift+E\`.\n\n` +
          "**Conséquence acceptée** : à 1024 px (un iPad en paysage), l'application affiche une **SideNav** et Safari un **bouton LeftPanelOpen + `Drawer`**. Même appareil, même orientation, deux navigations : c'est la conséquence mécanique de deux seuils, pas un défaut. Si l'écart gêne en usage réel, ce cas concret servira à rouvrir la règle.\n\n" +
          `**Les deux autres axes, indépendants de la navigation.** La variante de \`Page.Bar\` suit la largeur de la **Page** (container query, sous \`tablet\`, ${BREAKPOINTS.tablet} px), pas celle du viewport. La densité et la taille des cibles suivent le **pointeur** (\`pointer: coarse\`), jamais une largeur : « tablette = tactile » ne veut pas dire « tablette = interface de téléphone ».\n\n` +
          "**Écarté** : un rail de 80 px sur mobile web (310 px de contenu à 390 px, 240 px au minimum exigé par WCAG 1.4.10 Reflow) ; décider sur la plateforme seule, ou sur le pointeur seul ; une barre basse sur le web mobile (sur iOS, la barre d'adresse de Safari est déjà en bas).",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                `Navigation principale, sur le côté (sections, rubriques). Sur le WEB, persistante en desktop seulement (≥ laptop, ${BREAKPOINTS.laptop} px) : en dessous, elle devient un Drawer qu'on ouvre. Dans l'APPLICATION, dès tablet (${BREAKPOINTS.tablet} px).`,
                `Quand la hiérarchie de navigation est riche et bénéficie d'un rail réduit (80 px) — web ≥ laptop (${BREAKPOINTS.laptop} px), application ≥ tablet (${BREAKPOINTS.tablet} px).`,
              ]}
              avoid={[
                `Une navigation d'application sous tablet (${BREAKPOINTS.tablet} px) → BottomNav (pas de SideNav sous tablet dans l'application).`,
                `Faire disparaître la navigation sur desktop : elle se réduit en rail de 80 px, jamais complètement. Sur le web sous laptop (${BREAKPOINTS.laptop} px) en revanche, il n'y a pas de nav permanente : bouton LeftPanelOpen + Drawer.`,
                "Un rail de 80 px sur mobile web, ou une barre basse sur le web mobile.",
                "Une barre supérieure globale (marque, compte, actions) → Page.Bar.",
                "Naviguer entre vues d'une même page → Tabs.",
                "Utiliser le titre d'une `SideNav.Section` pour nommer l'espace (manager, agent, client…) : ce titre sert à hiérarchiser les pages par sections, pas à définir un espace.",
              ]}
              best={[
                "Structurer avec SideNavSection/Item ; un seul item actif reflétant la route courante.",
                "Hiérarchiser les pages par sections avec le titre de `SideNav.Section` (ex. « Administration »). L'espace de l'app (« Espace manager ») se lit dans le sous-titre de `SideNav.Header`, jamais dans un titre de section.",
                "Prévoir le rail (80 px : icône + libellé court) ; garder l'ordre stable entre les pages.",
              ]}
              accessibility={[
                "Repère de navigation (`nav`) avec un libellé ; un seul item courant (`aria-current`).",
                "Utilisable au clavier ; en rail, le libellé court reste visible et le libellé complet est en tooltip.",
              ]}
            />
          }
        />
      ),
    },
    layout: "fullscreen",
    design: { type: "figma", url: figmaUrl("4319:15156") },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * **Default** — template applicatif : `Page.Bar` pleine largeur + SideNav permanente
 * (`SideNav.Provider` + `SideNav` : Header + corps + Footer) + contenu de page. La nav
 * est déployée (240 px) et **pousse** le contenu ; le bouton de l'en-tête la réduit en
 * rail (`Ctrl/Cmd+Shift+E`).
 */
export const Default: Story = {
  render: () => <AppShell nav={<AppNav />} />,
};

// Test : jouée par Vitest seulement, absente du menu et de la doc.
export const DefaultTest: Story = {
  ...Default,
  name: "Default (test)",
  tags: ["!dev", "!autodocs"],
  // Navigation clavier : Tab passe d'un item à l'autre, Enter active l'item
  // focalisé. La navigation réelle (href) est interceptée pour ne pas quitter
  // la story.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    let clickedLink: HTMLAnchorElement | null = null;
    const onClickCapture = (e: Event) => {
      const anchor = (e.target as HTMLElement).closest("a");
      if (anchor) {
        clickedLink = anchor;
        e.preventDefault();
      }
    };
    canvasElement.addEventListener("click", onClickCapture, true);
    try {
      // Tab entre dans la nav → d'abord le bouton de bascule de l'en-tête…
      await userEvent.tab();
      await expect(canvas.getByRole("button", { name: "Réduire la navigation" })).toHaveFocus();
      // …puis le premier item.
      await userEvent.tab();
      const accueil = canvas.getByRole("link", { name: "Accueil" });
      await expect(accueil).toHaveFocus();
      // Tab suivant → item suivant (déplacement clavier entre items).
      await userEvent.tab();
      const agents = canvas.getByRole("link", { name: "Agents" });
      await expect(agents).toHaveFocus();
      // Enter active l'item focalisé (clic synthétisé sur le lien).
      await userEvent.keyboard("{Enter}");
      await expect(clickedLink).toBe(agents);
    } finally {
      canvasElement.removeEventListener("click", onClickCapture, true);
    }
    // Nettoyage : retirer le focus clavier pour ne pas laisser d'anneau de
    // focus dans le snapshot visuel (baseline = story au repos).
    (document.activeElement as HTMLElement | null)?.blur();
  },
};

/**
 * **Rail (80 px)** — desktop uniquement (≥ `BREAKPOINTS.laptop`). La navigation se réduit à un rail de
 * 80 px (icône 24 px + libellé court dessous) et ne disparaît jamais. Le rail est
 * **fixe** : il ne s'agrandit pas au survol ; on le déploie par le bouton de
 * bascule de l'en-tête ou `Ctrl/Cmd+Shift+E`.
 */
export const Rail: Story = {
  name: "Rail (80 px, desktop)",
  parameters: { design: { type: "figma", url: figmaUrl("17480:10191") } },
  render: () => <AppShell nav={<AppNav />} mode="rail" />,
};

// Test : jouée par Vitest seulement, absente du menu et de la doc.
export const RailInteractions: Story = {
  tags: ["!dev", "!autodocs"],
  render: Rail.render,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const container = () => canvasElement.querySelector("nav")?.parentElement as HTMLElement;
    const nav = () => canvasElement.querySelector("nav") as HTMLElement;
    const main = () => canvasElement.querySelector("main") as HTMLElement;

    await step("rail de 80 px, libellé visible sous l'icône", async () => {
      await expect(Math.round(container().getBoundingClientRect().width)).toBe(80);
      await expect(canvas.getByText("Agents")).toBeVisible();
    });

    await step("ne s'agrandit PAS au survol (le contenu ne bouge pas)", async () => {
      const mainLeft = main().getBoundingClientRect().left;
      await userEvent.hover(nav());
      await new Promise((r) => setTimeout(r, 400));
      await expect(Math.round(container().getBoundingClientRect().width)).toBe(80);
      await expect(Math.round(nav().getBoundingClientRect().width)).toBe(80);
      await expect(main().getBoundingClientRect().left).toBe(mainLeft);
    });

    await step("se déploie par le bouton de bascule", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Déployer la navigation" }));
      // La largeur s'anime (transition) : on attend la valeur finale.
      await waitFor(() => expect(Math.round(container().getBoundingClientRect().width)).toBe(240));
    });
  },
};

/**
 * **Web sous `BREAKPOINTS.laptop` (mobile et tablette en navigateur)** — la SideNav s'affiche dans un **`Drawer` à
 * gauche** : elle passe **par-dessus** le contenu (voile cliquable) et ne le pousse
 * jamais. Le bouton `LeftPanelOpen` de la `Page.Bar` l'ouvre ; elle se referme par le bouton `LeftPanelClose` de son en-tête, au voile, à Échap ou
 * au choix d'une rubrique. Pas de rail sur mobile : `onClose` remplace la bascule de
 * l'en-tête par le bouton `LeftPanelClose`, qui ferme le Drawer. (Dans l'**application** sous `BREAKPOINTS.tablet`, pas de
 * SideNav : la BottomNav porte seule la navigation ; dès `tablet`, c'est la SideNav.)
 */
function MobileWebDemo() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Page globalActions={null} style={{ height: "100vh", overflowY: "auto" }}>
        <Page.Bar
          title="Accueil"
          leading={
            <Button
              appearance="subtle"
              color="subtlest"
              iconBefore="LeftPanelOpen"
              aria-label="Ouvrir la navigation"
              aria-expanded={isOpen}
              onPress={() => setIsOpen(true)}
            />
          }
        />
        <DemoPageContent />
      </Page>
      <Drawer
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement="left"
        size="auto"
        aria-label="Navigation principale"
      >
        <SideNav.Provider>
          {/* Un clic sur une rubrique ferme le Drawer (navigation). Le conteneur
              donne toute la hauteur du Drawer à la nav. */}
          <div
            style={{ height: "100%" }}
            onClickCapture={(e) => {
              if ((e.target as HTMLElement).closest("a")) setIsOpen(false);
            }}
          >
            <SideNav>
              <SideNav.Header
                logo={<Logo entity="cafe" format="icon" />}
                companyName="Pro Sécurité"
                description="Espace manager"
                onClose={() => setIsOpen(false)}
              />
              <AppNav />
              <SideNav.Footer>
                <AppFooterBrand />
              </SideNav.Footer>
            </SideNav>
          </div>
        </SideNav.Provider>
      </Drawer>
    </>
  );
}

/**
 * **Application tablet, landscape** (1024 × 768) — dans l'application, la SideNav prend le
 * relais de la BottomNav dès `BREAKPOINTS.tablet`. Ici en rail (80 px), tablette tournée : c'est un outil
 * de back-office, assis, qui garde la largeur pour le contenu. Navigation seule, sans page
 * autour : la variante de `Page.Bar` selon la largeur de la Page se montre dans la doc de
 * `Page.Bar`.
 */
export const ApplicationTabletLandscape: Story = {
  name: "Application tablet, landscape",
  globals: { viewport: { value: "cometeTabletManager", isRotated: true } },
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <SideNavOnly nav={<AppNav />} mode="rail" />,
};

/**
 * **Application tablet, portrait** (768 × 1024) — dans l'application, la tablette portrait
 * est au-dessus de `BREAKPOINTS.tablet` : elle reçoit la SideNav, ici en rail (80 px) pour
 * laisser la largeur au contenu. La BottomNav reste réservée aux téléphones.
 */
export const ApplicationTabletPortrait: Story = {
  name: "Application tablet, portrait",
  globals: { viewport: { value: "cometeTabletManager", isRotated: false } },
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <SideNavOnly nav={<AppNav />} mode="rail" />,
};

/**
 * **Web tablet, landscape** (1024 × 768) — en navigateur, le seuil de la SideNav
 * persistante est `BREAKPOINTS.laptop` : à 1024 px, sous `laptop`, bouton `LeftPanelOpen` + `Drawer`. C'est l'écart assumé avec
 * l'application, où le même iPad en paysage reçoit la SideNav en rail (story
 * « Application tablet, landscape »).
 */
export const WebTabletLandscape: Story = {
  name: "Web tablet, landscape",
  globals: { viewport: { value: "cometeTabletManager", isRotated: true } },
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <MobileWebDemo />,
};

/**
 * **Web tablet, portrait** (768 × 1024) — en navigateur, la tablette portrait n'a pas la
 * largeur d'un rail ET d'un contenu confortable : bouton `LeftPanelOpen` + `Drawer` à gauche, comme sur
 * mobile web.
 */
export const WebTabletPortrait: Story = {
  name: "Web tablet, portrait",
  globals: { viewport: { value: "cometeTabletManager", isRotated: false } },
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <MobileWebDemo />,
};

export const MobileWeb: Story = {
  name: "Mobile and tablet (Drawer left)",
  // Viewport mobile réel : le Drawer (portal + position: fixed) prend la taille d'un téléphone.
  globals: { viewport: { value: "cometeMobileAgent", isRotated: false } },
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <MobileWebDemo />,
};

export const MobileWebInteractions: Story = {
  tags: ["!dev", "!autodocs"],
  globals: { viewport: { value: "cometeMobileAgent", isRotated: false } },
  parameters: { layout: "fullscreen" },
  render: () => <MobileWebDemo />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const openNav = () => canvas.getByRole("button", { name: "Ouvrir la navigation" });
    const drawer = () => document.querySelector('[role="dialog"]');

    await step("fermé au départ, contenu visible", async () => {
      await expect(drawer()).toBeNull();
      await expect(canvas.getByRole("heading", { name: "Accueil" })).toBeVisible();
    });

    await step(
      "le bouton LeftPanelOpen ouvre la nav dans un Drawer, par-dessus le contenu",
      async () => {
        await userEvent.click(openNav());
        await waitFor(() => expect(drawer()).not.toBeNull());
        const dialog = within(drawer() as HTMLElement);
        await expect(dialog.getByRole("link", { name: "Agents" })).toBeInTheDocument();
        // Pas de rail dans le Drawer : l'en-tête porte LeftPanelClose (fermer), pas la bascule.
        await expect(dialog.queryByRole("button", { name: "Réduire la navigation" })).toBeNull();
        // Attendre la fin de l'animation d'entrée du Drawer avant de juger la visibilité.
        await waitFor(() =>
          expect(dialog.getByRole("button", { name: "Fermer la navigation" })).toBeVisible()
        );
      }
    );

    await step("se referme par le bouton LeftPanelClose de l'en-tête", async () => {
      const dialog = within(drawer() as HTMLElement);
      await userEvent.click(dialog.getByRole("button", { name: "Fermer la navigation" }));
      await waitFor(() => expect(drawer()).toBeNull());
    });

    await step("se rouvre, puis se referme avec Échap", async () => {
      await userEvent.click(openNav());
      await waitFor(() => expect(drawer()).not.toBeNull());
    });

    await step("Échap ferme le Drawer", async () => {
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(drawer()).toBeNull());
    });

    await step("se referme au choix d'une rubrique", async () => {
      await userEvent.click(openNav());
      await waitFor(() => expect(drawer()).not.toBeNull());
      const link = within(drawer() as HTMLElement).getByRole("link", { name: "Agents" });
      link.addEventListener("click", (e) => e.preventDefault(), { once: true });
      await userEvent.click(link);
      await waitFor(() => expect(drawer()).toBeNull());
    });
  },
};

/**
 * **Chargement** — les rubriques de navigation chargent : la marque
 * (`SideNav.Header`) et le pied restent, seul le corps est en skeleton
 * (un seul groupe, comme la nav de l'espace manager).
 *
 * Sans la page : le sujet est l'état de chargement de la NAV, et un contenu
 * de démonstration à côté ne ferait que détourner le regard.
 */
export const Loading: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <SideNavOnly
      nav={
        <>
          <SideNav.Skeleton count={4} />
        </>
      }
    />
  ),
};

/**
 * **Vide** — aucune rubrique n'est accessible : la marque et le pied restent,
 * le corps affiche l'état vide (`SideNav.Empty`).
 *
 * Sans la page, pour la même raison que la story de chargement.
 */
export const Empty: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <SideNavOnly
      nav={
        <SideNav.Empty
          icon="Search"
          title="Aucune rubrique"
          description="Aucune rubrique n'est accessible pour votre profil."
        />
      }
    />
  ),
};

const SCROLL_NAV_ITEMS: readonly DemoNavItem[] = [
  { label: "Accueil", icon: "Home", href: "/" },
  { label: "Agents", icon: "Agent", href: "/agents" },
  { label: "Sites", icon: "Site", href: "/sites" },
  { label: "Pointages", icon: "Clockings", href: "/pointages" },
  { label: "Plannings", icon: "CalendarMonth", href: "/plannings" },
  { label: "Vacations", icon: "EventAvailable", href: "/vacations" },
  { label: "Équipes", icon: "Group", href: "/equipes" },
  { label: "Secteurs", icon: "LocationOn", href: "/secteurs" },
  { label: "Contrats", icon: "Description", href: "/contrats" },
  { label: "Absences", icon: "EventBusy", href: "/absences" },
  { label: "Remplacements", icon: "SwapVert", href: "/remplacements" },
  { label: "Astreintes", icon: "Alarm", href: "/astreintes" },
  { label: "Utilisateurs", icon: "Group", href: "/users" },
  { label: "Droits", icon: "ManageAccounts", href: "/permissions" },
  { label: "Licences", icon: "Key", href: "/licences" },
  { label: "Facturation", icon: "Payments", href: "/billing" },
  { label: "Intégrations", icon: "Extension", href: "/integrations" },
  { label: "Journaux", icon: "Description", href: "/logs" },
  { label: "Paramètres", icon: "Settings", href: "/settings" },
  { label: "Import", icon: "UploadFile", href: "/import" },
  { label: "Export", icon: "Download", href: "/export" },
  { label: "Archives", icon: "Archive", href: "/archives" },
  { label: "Audit", icon: "FolderManaged", href: "/audit" },
  { label: "Notifications", icon: "Notifications", href: "/notifications" },
  { label: "Modèles", icon: "Category", href: "/modeles" },
];

/**
 * **Défilement interne** — beaucoup d'entrées : seul le corps (sections +
 * items) défile, tandis que le header (marque) et le footer (comète link)
 * restent épinglés. La nav prend toute la hauteur de l'écran.
 */
export const Scrollable: Story = {
  name: "Scroll (long content)",
  parameters: { controls: { disable: true } },
  render: () => (
    // Pleine hauteur de l'écran, comme la nav réelle. Pour que l'ascenseur paraisse
    // même sur un grand écran, les entrées sont nombreuses (35, soit bien plus qu'un
    // écran de 1080 px) : le pouce est court et le défilement porte sur une vraie
    // distance, ce qui est le propos.
    //
    // Hauteur portée par le GABARIT et non par un décorateur : sinon la nav garde sa
    // hauteur et se fait rogner, pied compris.
    <AppShell nav={<SelectableNavSection items={SCROLL_NAV_ITEMS} />} />
  ),
};

// Test : jouée par Vitest seulement, absente du menu et de la doc.
export const ScrollableTest: Story = {
  ...Scrollable,
  name: "Scroll (long content) (test)",
  tags: ["!dev", "!autodocs"],
  // Contenu long : le premier ET le dernier item restent focusables au clavier
  // (aucun item n'est piégé hors de l'ordre de tabulation par le défilement).
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const links = canvas.getAllByRole("link");
    const first = links[0];
    const last = links[links.length - 1];
    first.focus();
    await expect(first).toHaveFocus();
    await expect(first).toHaveTextContent("Accueil");
    last.focus();
    await expect(last).toHaveFocus();
    await expect(last).toHaveTextContent("Modèles");
    // Nettoyage : rendre le focus et remettre le défilement en haut pour ne
    // pas altérer le snapshot visuel (baseline = liste non défilée).
    (document.activeElement as HTMLElement | null)?.blur();
    let scroller: HTMLElement | null = last;
    while (scroller && scroller.scrollHeight <= scroller.clientHeight) {
      scroller = scroller.parentElement;
    }
    if (scroller) scroller.scrollTop = 0;
  },
};
