// Page — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  Page,
  Bleed,
  Button,
  ButtonGroup,
  Cluster,
  SearchField,
} from "@aexae/comete-design-system/components";
import { expect } from "storybook/test";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { PageGlobalActions } from "./_pageChrome";
import {
  FiltresPanel,
  ActiveFilterTags,
  SavedSearchesMenu,
  emptyFilters,
  useSavedViews,
  type Filters,
} from "./_filtresOptionB";
import css from "./Page.stories.module.css";
import filtresCss from "./FiltresOptionB.stories.module.css";
import { ContentPlaceholder } from "./_stage";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Layout/Page",
  component: Page,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Squelette d’un écran d’application : barre de page, barre d’outils facultative et corps. Pour toutes les pages, avec une largeur de contenu commune. Pas pour un bloc à l’intérieur d’une page : utiliser Stack ou Grid.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Structurer la coquille d'une page applicative (Page.Bar + Page.Body) de façon cohérente.",
                "Quand on veut un gabarit standard réutilisable pour toutes les pages.",
              ]}
              avoid={[
                "Un simple bloc de contenu → Stack/Grid.",
                "La navigation globale → SideNav/Page.Bar (à composer avec Page).",
                "Des exemples de composition complets → voir PageTemplates.",
              ]}
              best={[
                "Composer Page.Bar/Body ; laisser la navigation vivre autour selon le layout.",
                "Réutiliser le même gabarit sur toutes les pages pour la cohérence.",
              ]}
              accessibility={[
                "Structurer avec des repères (`header`, `main`) et un seul `h1`.",
                "Ordre de tabulation cohérent avec la mise en page.",
              ]}
            />
          }
        />
      ),
    },
    layout: "fullscreen",
    design: { type: "figma", url: figmaUrl("4559:6656") },
  },
  argTypes: {
    contentWidth: {
      control: "inline-radio",
      options: ["full", "wide", "medium", "narrow"],
      description:
        "Largeur maximale du contenu (élargit la gouttière, Bar et Body restent alignés).",
      table: { defaultValue: { summary: "full" } },
    },
  },
} satisfies Meta<typeof Page>;

export default meta;
type Story = StoryObj<typeof Page>;

// -----------------------------------------------------------------------
// Helpers

// Hauteur de la Page dans les stories : tout le viewport Storybook (layout fullscreen).
// Une hauteur DÉFINIE (et non `minHeight`) donne au Page.Body (flex 1) une hauteur
// résolue, que le placeholder `fill` peut remplir.
const FULL_HEIGHT = { height: "100vh" } as const;

// -----------------------------------------------------------------------
// Stories

/** Gabarit complet avec header, toolbar et body (cas typique listing). */
export const Default: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("4559:6522") } },
  render: function DefaultPage() {
    // Toolbar « recette Filtres » (option B) : recherche + bouton « Filtres »
    // (slot `filters`, popover deux volets) + « Filtres enregistrés » + actions,
    // et les tags des critères actifs sous la barre. Composant partagé
    // `_filtresOptionB`, identique à Patterns/Filtres et Page/Toolbar.
    const [f, setF] = useState<Filters>(emptyFilters);
    const { views, save, remove } = useSavedViews();
    return (
      <Page globalActions={<PageGlobalActions />} style={FULL_HEIGHT}>
        <Page.Bar title="Agents" />
        <Page.Toolbar
          search={
            <SearchField
              aria-label="Rechercher"
              placeholder="Rechercher un agent"
              value={f.nameQuery}
              onChange={(v) => setF({ ...f, nameQuery: v })}
            />
          }
          filters={
            <FiltresPanel
              filters={f}
              onChange={setF}
              views={views}
              onSaveView={(name) => save(name, f)}
              scrollClassName={filtresCss["scroll"]}
              textActionClassName={filtresCss["textAction"]}
            />
          }
          end={
            <Cluster gap="100">
              <SavedSearchesMenu
                views={views}
                current={f}
                onApply={(v) => setF(v.filters)}
                onDelete={remove}
              />
              <ButtonGroup>
                <Button
                  color="comete"
                  iconBefore="Add"
                  collapseLabel
                  shape="square"
                  aria-label="Nouvel agent"
                >
                  Nouvel agent
                </Button>
                <Button className={css["hideUnderCompact"]}>Exporter</Button>
                <Button shape="square" iconBefore="MoreHoriz" aria-label="Plus d'actions" />
              </ButtonGroup>
            </Cluster>
          }
        />
        {/* Tags des critères actifs, sous la barre. */}
        <div style={{ paddingInline: "var(--page-gutter)" }}>
          <ActiveFilterTags
            filters={f}
            onChange={setF}
            textActionClassName={filtresCss["textAction"]}
          />
        </div>
        <Page.Body>
          <ContentPlaceholder fill />
        </Page.Body>
      </Page>
    );
  },
};

/** Titre très long — ellipsize proprement. */
export const LongTitle: Story = {
  name: "Long title",
  render: () => (
    <Page globalActions={<PageGlobalActions />} style={FULL_HEIGHT}>
      <Page.Bar title="Un titre de page extrêmement long qui doit être tronqué avec une ellipse quand l'espace disponible n'est pas suffisant" />
      <Page.Body>
        <ContentPlaceholder fill />
      </Page.Body>
    </Page>
  ),
};

// -----------------------------------------------------------------------
// Page complète responsive — le layout porte les actions globales
//
// Changer le viewport (addon Storybook) ou réduire la fenêtre change la largeur de
// la Page : Page.Bar et les boutons `collapseLabel` de Page.Toolbar réagissent à
// cette largeur (container query `page`, seuil `BREAKPOINTS.tablet`), pas au viewport.

/**
 * Page de listing complète. La page **ne passe aucun `trailing`** : le trio
 * global (notifications, réglages, avatar) est injecté par le layout `Page`.
 * `Page.Toolbar` : `start` = recherche + filtres, `end` = action primaire +
 * secondaire + menu débordement. Sous le breakpoint du conteneur : « Filtres »
 * ET l'action **primaire** passent en **icône seule** (`collapseLabel` : « + »
 * pour « Nouvel agent », `aria-label` conservé) et « Exporter » est **masqué**
 * (replié dans « ⋯ »). Les icônes seules de la toolbar sont **squared**
 * (`shape="square"`) pour rester alignées sur les boutons à label.
 * `Page.Body` = placeholder de contenu.
 */
function ListingPage({ leading }: { leading?: React.ReactNode }) {
  const [f, setF] = useState<Filters>(emptyFilters);
  const { views, save, remove } = useSavedViews();
  return (
    <Page globalActions={<PageGlobalActions />} style={FULL_HEIGHT}>
      <Page.Bar title="Agents" leading={leading} />
      <Page.Toolbar
        /* Slot dédié : le layout borne le champ entre
           `--page-toolbar-size-search-min-width` et `-max-width`, le comprime
           quand la place manque et le garde sur la ligne des actions à toutes
           les largeurs (aucun breakpoint) : le placeholder n'est jamais tronqué. */
        search={
          <SearchField
            aria-label="Rechercher"
            placeholder="Rechercher"
            value={f.nameQuery}
            onChange={(v) => setF({ ...f, nameQuery: v })}
          />
        }
        /* Recette « Filtres » (option B) : le déclencheur se replie en icône
           seule (squared) sous compact — comportement responsive conservé —
           mais ouvre le vrai popover deux volets. */
        filters={
          <FiltresPanel
            filters={f}
            onChange={setF}
            views={views}
            onSaveView={(name) => save(name, f)}
            collapseLabel
            scrollClassName={filtresCss["scroll"]}
            textActionClassName={filtresCss["textAction"]}
          />
        }
        end={
          <Cluster gap="100">
            {/* Filtres enregistrés : appliquer / supprimer un jeu de critères. */}
            <SavedSearchesMenu
              views={views}
              current={f}
              onApply={(v) => setF(v.filters)}
              onDelete={remove}
            />
            <ButtonGroup>
              {/* Action primaire — comète (navy) ; en compact, se réduit en
                  icône seule « + » (squared) pour libérer la place */}
              <Button
                color="comete"
                iconBefore="Add"
                collapseLabel
                shape="square"
                aria-label="Nouvel agent"
              >
                Nouvel agent
              </Button>
              {/* Action secondaire — gris ; masquée sous compact (repliée dans « ⋯ ») */}
              <Button className={css["hideUnderCompact"]}>Exporter</Button>
              {/* Menu débordement — gris, icône seule squared (alignée sur les
                  boutons à label de la toolbar, pas ronde) */}
              <Button shape="square" iconBefore="MoreHoriz" aria-label="Plus d'actions" />
            </ButtonGroup>
          </Cluster>
        }
      />
      {/* Tags des critères actifs (façon option B) — vide tant qu'aucun filtre.
          Masqués sous le breakpoint compact : en mobile, les critères sont portés
          par le badge du bouton « Filtres » et la feuille (drill-down). */}
      <div className={css["hideBlockUnderCompact"]} style={{ paddingInline: "var(--page-gutter)" }}>
        <ActiveFilterTags
          filters={f}
          onChange={setF}
          textActionClassName={filtresCss["textAction"]}
        />
      </div>
      <Page.Body>
        <ContentPlaceholder fill />
      </Page.Body>
    </Page>
  );
}

const NAV_OPEN = (
  <Button appearance="subtle" iconBefore="LeftPanelOpen" aria-label="Ouvrir la navigation" />
);

/**
 * **Full page — responsive.** Une seule story : changer le viewport via la
 * barre d'outils Storybook (desktop / tablette / mobile) fait réagir la vraie
 * page — Page.Bar (`@container` : large ⇄ compacte épinglée) et
 * Page.Toolbar (une seule ligne, « Filtres » et l'action primaire en icône seule,
 * « Exporter » replié dans « ⋯ »), sous `BREAKPOINTS.tablet` de largeur de Page. Le placeholder « Rechercher » n'est jamais
 * tronqué (min-width sur le champ). Le bouton LeftPanelOpen est montré en permanence pour
 * la démo — en contexte réel, l'app ne le rend que SideNav repliée.
 */
export const FullPage: Story = {
  name: "Full page",
  parameters: { controls: { disable: true }, layout: "fullscreen" },
  render: () => <ListingPage leading={NAV_OPEN} />,
};

// -----------------------------------------------------------------------
// Largeur du contenu

/**
 * `contentWidth` plafonne le contenu en élargissant la gouttière (`--page-gutter`) : le titre de
 * la Bar, la Toolbar et le Body partagent le même bord gauche, et `Bleed isFull` (bandeau gris)
 * va toujours d'un bord à l'autre de la Page. `full` (défaut) pour les écrans de données,
 * `wide` pour une page d'accueil, `medium` pour une page de détail, `narrow` pour un formulaire.
 * Élargir la fenêtre au-delà du plafond pour voir les marges grandir.
 */
export const ContentWidth: Story = {
  name: "Content width",
  parameters: { design: { type: "figma", url: figmaUrl("21684:5172") } },
  args: { contentWidth: "wide" },
  render: (args) => (
    <Page {...args} globalActions={<PageGlobalActions />} style={FULL_HEIGHT}>
      <Page.Bar title="Accueil" />
      <Page.Body>
        <Bleed isFull color="subtle">
          <div className={css["bleedBand"]} data-testid="bleed">
            Bandeau pleine largeur (Bleed isFull)
          </div>
        </Bleed>
        <div data-testid="content">
          <ContentPlaceholder label="Contenu plafonné par contentWidth" />
        </div>
      </Page.Body>
    </Page>
  ),
  // Contrat : le contenu du Body commence sur le même bord que le titre de la Bar, et le Bleed
  // isFull couvre toute la largeur de la Page malgré la gouttière élargie.
  play: async ({ canvasElement }) => {
    const title = canvasElement.querySelector<HTMLElement>("h1");
    const content = canvasElement.querySelector<HTMLElement>('[data-testid="content"]');
    const bleed = canvasElement.querySelector<HTMLElement>('[data-testid="bleed"]');
    const page = title?.closest<HTMLElement>("header")?.parentElement;
    await expect(title && content && bleed && page).toBeTruthy();
    if (!title || !content || !bleed || !page) return;
    const pageBox = page.getBoundingClientRect();
    await expect(
      Math.abs(content.getBoundingClientRect().left - title.getBoundingClientRect().left)
    ).toBeLessThan(1);
    await expect(Math.abs(bleed.getBoundingClientRect().left - pageBox.left)).toBeLessThan(1);
    await expect(Math.abs(bleed.getBoundingClientRect().right - pageBox.right)).toBeLessThan(1);
  },
};

// -----------------------------------------------------------------------
// Contrat de scroll — fige le comportement sticky (régression)

/**
 * Contrat de scroll (variante **compacte** forcée) : seule la `Page.Bar` est
 * épinglée (`position: sticky`) ; la `Page.Toolbar` défile avec le contenu. La
 * play function vérifie ce contrat pour éviter une régression.
 */
export const StickyBarBehaviour: Story = {
  name: "Sticky bar behaviour",
  parameters: { controls: { disable: true } },
  render: () => (
    <Page globalActions={<PageGlobalActions />} style={{ height: 360, overflow: "auto" }}>
      <Page.Bar
        size="compact"
        title="Agents"
        leading={
          <Button
            appearance="subtle"
            iconBefore="LeftPanelOpen"
            aria-label="Ouvrir la navigation"
          />
        }
      />
      <Page.Toolbar
        search={<SearchField aria-label="Rechercher" placeholder="Rechercher…" />}
        end={
          <Button appearance="contained" color="comete" iconBefore="Add">
            Nouvel agent
          </Button>
        }
      />
      <Page.Body>
        {Array.from({ length: 30 }, (_, i) => (
          <p key={i} style={{ margin: "var(--space100) 0" }}>
            Ligne de contenu {i + 1}
          </p>
        ))}
      </Page.Body>
    </Page>
  ),
  play: ({ canvasElement }) => {
    const bar = canvasElement.querySelector("header");
    const toolbar = canvasElement.querySelector<HTMLElement>("[class*='toolbar']");
    void expect(bar).not.toBeNull();
    void expect(toolbar).not.toBeNull();
    if (!bar || !toolbar) return;
    // La barre compacte est épinglée en haut…
    void expect(window.getComputedStyle(bar).position).toBe("sticky");
    // …la toolbar ne l'est pas (elle défile avec le contenu).
    void expect(window.getComputedStyle(toolbar).position).not.toBe("sticky");
  },
};

// -----------------------------------------------------------------------
// Page mobile — boutons sans libellé dans la toolbar

/**
 * **Page mobile** (viewport « Mobile agent ») : barre compacte avec le bouton
 * `LeftPanelOpen`, toolbar en **boutons sans libellé** (icône seule, `aria-label`
 * obligatoire), comme la variante compacte de Figma : recherche, « Filtres » réduit,
 * action primaire « + » et actions secondaires `subtle`.
 */
export const Mobile: Story = {
  globals: { viewport: { value: "cometeMobileAgent", isRotated: false } },
  parameters: { controls: { disable: true }, layout: "fullscreen" },
  render: function MobilePage() {
    const [f, setF] = useState<Filters>(emptyFilters);
    const { views, save } = useSavedViews();
    return (
      <Page globalActions={<PageGlobalActions />} style={FULL_HEIGHT}>
        <Page.Bar title="Agents" leading={NAV_OPEN} />
        <Page.Toolbar
          search={
            <SearchField
              aria-label="Rechercher"
              placeholder="Rechercher"
              value={f.nameQuery}
              onChange={(v) => setF({ ...f, nameQuery: v })}
            />
          }
          filters={
            <FiltresPanel
              filters={f}
              onChange={setF}
              views={views}
              onSaveView={(name) => save(name, f)}
              collapseLabel
              scrollClassName={filtresCss["scroll"]}
              textActionClassName={filtresCss["textAction"]}
            />
          }
          end={
            <Cluster gap="100">
              <Button color="comete" iconBefore="Add" shape="square" aria-label="Nouvel agent" />
              <Button appearance="subtle" iconBefore="Download" aria-label="Exporter" />
              <Button appearance="subtle" iconBefore="MoreHoriz" aria-label="Plus d'actions" />
            </Cluster>
          }
        />
        <Page.Body>
          <ContentPlaceholder fill />
        </Page.Body>
      </Page>
    );
  },
  // Toutes les actions de la toolbar sont des icônes seules, nommées par `aria-label`.
  play: async ({ canvasElement }) => {
    for (const name of ["Nouvel agent", "Exporter", "Plus d'actions"]) {
      const button = canvasElement.querySelector<HTMLElement>(`button[aria-label="${name}"]`);
      await expect(button).not.toBeNull();
      await expect(button?.textContent?.trim() ?? "").toBe("");
    }
  },
};
