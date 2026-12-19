// Page.Bar — stories isolées du sous-composant
//
// Barre de page unifiée (remplace TopNav + Page.Header). En usage réel, le
// consommateur ne passe QUE `title` — la variante (large/compact) est choisie
// par la largeur de la Page (container query). Présentation façon Figma (nœud
// 21140:1244) : la barre posée sur le voile de présentation, centrée. Une story par
// « sticker » Figma (nœud 18638:10881).
import type { Meta, StoryObj } from "@storybook/react-vite";
import { within, expect } from "storybook/test";
import { Page, Button, Logo } from "@aexae/comete-design-system/components";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/PageBar.usage";
import usageSource from "./usage/PageBar.usage.tsx?raw";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { PageGlobalActions } from "./_pageChrome";
import { ComponentStage } from "./_stage";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

const meta = {
  title: "Layout/Page/Bar",
  component: Page,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Barre en haut de chaque page : retour ou menu, titre, sous-titre, actions globales. Se compacte sous le breakpoint tablet. Pas pour la navigation latérale (SideNav) ni un fil d’Ariane, qu’elle ne porte pas.\n\nLa barre de page unifie le titre, la navigation et les actions globales dans un seul bandeau en haut de la page. Elle bascule automatiquement entre une variante large et une variante compacte épinglée selon la largeur de la Page qui la contient (container query, sous le breakpoint `tablet`), et non celle de l'écran ni de la fenêtre. Elle remplace l'ancien duo TopNav + Page.Header.",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <GuidelinesFlat
              when={[
                "Barre de page unifiée (titre + navigation + actions), remplace TopNav + Page.Header.",
                "Quand une barre responsive unique (large ⇄ compacte épinglée) est souhaitée.",
              ]}
              avoid={[
                "Un en-tête de titre seul → `Page.Bar` sans `leading` (pas de composant séparé).",
                "La navigation latérale → SideNav.",
                "Un fil d'Ariane dans la barre : `Page.Bar` n'en porte pas, le `leading` est la seule affordance de navigation.",
                "Prendre le trio d'actions globales des stories (et celui que le layout injecte par défaut) pour une spécification : c'est un placeholder, chaque app branche les siennes via `Page globalActions`.",
              ]}
              best={[
                "Ne passer que `title` en usage réel ; laisser le gabarit choisir la variante selon la largeur de la Page (container query), pas celle du viewport.",
                "Une seule affordance de navigation dans `leading` (ouverture de la nav LeftPanelOpen ou retour).",
                "Ne pas confondre largeur et pointeur : la barre bascule sur la largeur de la Page, alors que la mise en page tactile (cibles, densité) se décide sur le type de pointeur, jamais sur la largeur.",
              ]}
              accessibility={[
                "Le titre porte le `h1`.",
                "Un titre tronqué garde un nom accessible complet par construction : le `<h1>` contient le texte entier et seul `text-overflow: ellipsis` le coupe visuellement. Rien de spécifique n'est implémenté pour ça.",
                "Manque connu : aucun attribut `title` ni infobulle sur le titre. Un utilisateur voyant ne peut pas lire un titre tronqué, sans recours : garder les titres courts.",
                "Les actions `trailing` icône seule ont un `aria-label`.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("21140:1244") },
  },
} satisfies Meta<typeof Page>;

export default meta;
type Story = StoryObj<typeof Page>;

// -----------------------------------------------------------------------
// Helpers

const BACK = <Button appearance="subtle" iconBefore="ChevronLeft" aria-label="Retour" />;
const NAV_OPEN = (
  <Button appearance="subtle" iconBefore="LeftPanelOpen" aria-label="Ouvrir la navigation" />
);
const stickerDesign = (nodeId: string) => ({ design: { type: "figma", url: figmaUrl(nodeId) } });

// -----------------------------------------------------------------------
// Stories — une par « sticker » Figma (nœud 18638:10881)

/**
 * **Large** : titre 32 px + actions globales (recherche, notifications, avatar).
 * Variante desktop et tablette, sans affordance de navigation (SideNav visible).
 */
export const Large: Story = {
  parameters: stickerDesign("18638:10882"),
  render: () => (
    <ComponentStage width="desktop">
      <Page globalActions={<PageGlobalActions />}>
        <Page.Bar size="large" title="Titre de la page" />
      </Page>
    </ComponentStage>
  ),
  // Le titre est rendu dans un `<h1>` unique (repère de titre de page).
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const h1s = canvas.getAllByRole("heading", { level: 1 });
    await expect(h1s).toHaveLength(1);
    await expect(h1s[0]).toHaveTextContent("Titre de la page");
  },
};

/**
 * **Avec retour** : page de détail. Le bouton retour occupe `leading`, seule
 * affordance de navigation de la barre.
 */
export const WithBack: Story = {
  name: "With back",
  parameters: stickerDesign("18638:10885"),
  render: () => (
    <ComponentStage width="desktop">
      <Page globalActions={<PageGlobalActions />}>
        <Page.Bar size="large" title="Titre de la page" leading={BACK} />
      </Page>
    </ComponentStage>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Retour" })).toBeInTheDocument();
  },
};

/**
 * **Compacte** : barre de 56 px épinglée, titre tronqué, bouton `LeftPanelOpen` qui ouvre la
 * navigation. Ici la variante n'est **pas forcée** : la Page fait la largeur d'un téléphone
 * (sous `BREAKPOINTS.tablet`), la barre passe d'elle-même en compacte (container query).
 */
export const Compact: Story = {
  parameters: stickerDesign("18638:10883"),
  render: () => (
    <ComponentStage width="phone">
      <Page globalActions={<PageGlobalActions />}>
        <Page.Bar title="Titre de la page" leading={NAV_OPEN} />
      </Page>
    </ComponentStage>
  ),
  // `leading` (ouverture de la nav) et `trailing` (actions globales injectées par le
  // layout Page) sont rendus de part et d'autre du titre.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Ouvrir la navigation" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Recherche globale" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
    // Variante choisie par la largeur de la Page : barre compacte épinglée.
    const bar = canvasElement.querySelector("header");
    await expect(bar && getComputedStyle(bar).position).toBe("sticky");
    // Métriques Figma (❖ PageBar compact, 18638:10883) : 56 px de haut, padding et filet
    // compris ; gouttière mobile 16 px ; retrait vertical 8 px.
    const style = bar && getComputedStyle(bar);
    await expect(bar?.getBoundingClientRect().height).toBe(56);
    await expect(style?.paddingInline).toBe("16px");
    await expect(style?.paddingBlock).toBe("8px");
  },
};

/**
 * **Avec sous-titre** (compacte) : le titre nomme l'utilisateur connecté, le sous-titre donne le
 * contexte (site actif). Cas de l'outil terrain sur un appareil partagé : pas d'actions
 * globales, une seule action « Quitter » en `trailing`.
 */
export const WithSubtitle: Story = {
  name: "With subtitle",
  parameters: stickerDesign("18638:10858"),
  render: () => (
    <ComponentStage width="phone">
      <Page globalActions={null}>
        <Page.Bar
          title="Karim D."
          subtitle="Tour Horizon"
          trailing={
            <Button appearance="subtle" iconBefore="Logout">
              Quitter
            </Button>
          }
        />
      </Page>
    </ComponentStage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("Karim D.");
    await expect(canvas.getByText("Tour Horizon")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Quitter" })).toBeInTheDocument();
  },
};

/**
 * **Avec logo** : écran sans navigation (kiosque, parcours agent) : le logo du produit
 * tient lieu de titre (son `aria-label` donne le nom du `<h1>`) et une seule action,
 * « Quitter », remplace les actions globales.
 *
 * Écart Figma : le ❖ PageBar a une propriété `logo` ; le code n'a pas de slot dédié, le
 * logo passe par `title`.
 */
export const WithLogo: Story = {
  name: "With logo",
  parameters: stickerDesign("18638:10884"),
  render: () => (
    <ComponentStage width="desktop">
      <Page globalActions={null}>
        <Page.Bar
          size="large"
          title={<Logo entity="mce" format="logo" size={24} aria-label="Comète MCE" />}
          trailing={
            <Button appearance="subtle" iconBefore="Logout">
              Quitter
            </Button>
          }
        />
      </Page>
    </ComponentStage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveAccessibleName("Comète MCE");
    await expect(canvas.getByRole("button", { name: "Quitter" })).toBeInTheDocument();
  },
};

/**
 * **Titre long tronqué** (compacte) : le titre s'ellipse sur une ligne sans pousser les
 * actions.
 *
 * Le nom accessible reste complet par construction (le `<h1>` contient tout le texte), mais
 * aucun attribut `title` n'est posé : un utilisateur voyant ne peut pas lire la fin du titre.
 */
// REASON: le titre doit déborder la boîte du <h1> quelle que soit la largeur de la
// Bar et la métrique de police du navigateur de test. Une longueur très supérieure à
// toute largeur de Bar rend le débordement non ambigu.
const LONG_TITLE =
  "Un titre de page extrêmement long qui doit être tronqué avec une ellipse quand l'espace disponible n'est pas suffisant, et qui continue encore bien au-delà de la largeur de n'importe quelle barre de page afin que le débordement soit garanti quelle que soit la taille de la fenêtre et la métrique de la police";

export const LongTitle: Story = {
  name: "Long title",
  render: () => (
    <ComponentStage width="desktop">
      <Page globalActions={<PageGlobalActions />}>
        <Page.Bar size="compact" title={LONG_TITLE} leading={NAV_OPEN} />
      </Page>
    </ComponentStage>
  ),
  // En compact, le titre long est tronqué (ellipsis sur une ligne) tout en
  // conservant son nom accessible complet.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const h1 = canvas.getByRole("heading", { level: 1 });
    // Contrat de troncature : ellipsis sur une seule ligne.
    const cs = getComputedStyle(h1);
    await expect(cs.textOverflow).toBe("ellipsis");
    await expect(cs.whiteSpace).toBe("nowrap");
    await expect(cs.overflowX).toBe("hidden");
    // Le contenu déborde réellement (titre plus large que la boîte visible).
    await expect(h1.scrollWidth).toBeGreaterThan(h1.clientWidth);
    // Nom accessible complet préservé malgré la coupe visuelle.
    await expect(h1).toHaveTextContent("Un titre de page extrêmement long qui doit être tronqué");
  },
};
