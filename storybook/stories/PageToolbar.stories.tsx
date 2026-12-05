// Page.Toolbar — stories isolées du sous-composant
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { within, expect } from "storybook/test";
import {
  Page,
  Button,
  ButtonGroup,
  SearchField,
  Cluster,
  Divider,
} from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import {
  FiltresPanel,
  ActiveFilterTags,
  SavedSearchesMenu,
  initialFilters,
  emptyFilters,
  useSavedViews,
  type Filters,
} from "./_filtresOptionB";
import css from "./Page.stories.module.css";
import filtresCss from "./FiltresOptionB.stories.module.css";
import { ComponentStage, ContentPlaceholder } from "./_stage";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

const meta = {
  title: "Layout/Page/Toolbar",
  component: Page,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Barre sous l’en-tête d’une page de liste : recherche, bouton Filtres, vues et actions groupées, sur une seule ligne. Pas pour les actions d’une ligne (Table, List) ni la navigation entre sections (Tabs).\n\nLa barre d'outils regroupe, sous l'en-tête, les commandes agissant sur le contenu de la page : recherche et filtres d'un côté, actions groupées de l'autre. Elle est particulièrement adaptée aux pages de listing (tableaux, collections).",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Barre d'outils sous l'en-tête : recherche (`search`), bouton « Filtres » (`filters`), vues/compteurs (`start`), actions (`end`).",
                "Pour les pages de listing nécessitant recherche, filtres et actions groupées.",
              ]}
              avoid={[
                "Les actions propres à une ligne → actions dans la Table ou la List.",
                "La navigation entre sections → Tabs.",
              ]}
              best={[
                "Mettre la recherche dans `search`, le bouton « Filtres » dans `filters`, les vues dans `start`, les actions dans `end` — tout sur une seule ligne.",
                "Sous le breakpoint, réduire les boutons en icône seule (`collapseLabel`) et laisser la recherche se comprimer — la barre reste sur une seule ligne.",
              ]}
              accessibility={[
                "Chaque champ de recherche a un label (`aria-label`).",
                "Les boutons réduits en icône seule conservent un `aria-label` explicite.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("21140:1786") },
  },
} satisfies Meta<typeof Page>;

export default meta;
type Story = StoryObj<typeof Page>;

// -----------------------------------------------------------------------
// Stories

/**
 * **Toolbar — Complète** : recherche + **bouton « Filtres »** (recette option B,
 * popover deux volets) + actions, **tout sur une seule ligne**. Le bouton vit
 * dans le slot `filters` de `Page.Toolbar` ; les tags des critères actifs se
 * posent sous la barre. La popup est **strictement identique** à la story
 * `Patterns/Filtres` (composant partagé `_filtresOptionB`). Sous le breakpoint
 * du conteneur, l'action primaire se réduit en icône seule et « Exporter » se
 * masque.
 */
export const Full: Story = {
  render: function FullToolbar() {
    // La recette « Filtres » (option B) vit DANS la barre : bouton « Filtres »
    // dans le slot `filters`, recherche + actions sur la même ligne. Tags des
    // critères actifs sous la barre. Popup partagée avec Patterns/Filtres.
    const [f, setF] = useState<Filters>(emptyFilters);
    const { views, save, remove } = useSavedViews();
    return (
      <ComponentStage width="wide">
        <Page globalActions={null}>
          <Page.Toolbar
            search={
              <SearchField
                aria-label="Rechercher un agent"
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
                collapseLabel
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
          {/* Tags des critères actifs, sous la barre (façon option B). */}
          <div style={{ paddingInline: "var(--page-gutter)" }}>
            <ActiveFilterTags
              filters={f}
              onChange={setF}
              textActionClassName={filtresCss["textAction"]}
            />
          </div>
          <Divider />
        </Page>
      </ComponentStage>
    );
  },
};

/**
 * **Toolbar — Recherche + filtres (sans actions)** : recherche et **bouton
 * « Filtres »** (recette option B, popover deux volets) dans le slot `filters`,
 * sans actions à droite. Pour les pages de listing en consultation (main
 * courante, logs…). La popup est la même que la story `Patterns/Filtres`.
 */
export const SearchOnly: Story = {
  name: "Search only",
  render: function SearchOnlyToolbar() {
    const [f, setF] = useState<Filters>(emptyFilters);
    const { views, save } = useSavedViews();
    return (
      <ComponentStage width="desktop">
        <Page globalActions={null}>
          <Page.Toolbar
            search={
              <SearchField
                aria-label="Rechercher"
                placeholder="Rechercher une entrée…"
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
          />
          {/* Tags des critères actifs, sous la barre (façon option B). */}
          <div style={{ paddingInline: "var(--page-gutter)" }}>
            <ActiveFilterTags
              filters={f}
              onChange={setF}
              textActionClassName={filtresCss["textAction"]}
            />
          </div>
          <Divider />
        </Page>
      </ComponentStage>
    );
  },
};

/**
 * **Toolbar — End seul** : actions sans recherche.
 * Pour les pages de détail avec des actions en barre (exporter, modifier…).
 */
export const ActionsOnly: Story = {
  name: "Actions only",
  render: () => (
    <ComponentStage width="desktop">
      <Page globalActions={null}>
        <Page.Toolbar
          end={
            <ButtonGroup>
              <Button color="comete" iconBefore="Add">
                Créer une vacation
              </Button>
              <Button appearance="subtle" iconBefore="Download">
                Exporter PDF
              </Button>
            </ButtonGroup>
          }
        />
        <Divider />
      </Page>
    </ComponentStage>
  ),
};

/**
 * **Toolbar — Absente** : la toolbar est optionnelle. Certaines pages
 * (détail, réglages, formulaire) composent Bar + Body sans `Page.Toolbar`.
 */
export const None: Story = {
  render: () => (
    <ComponentStage width="desktop">
      <Page globalActions={null}>
        <Page.Bar title="Paramètres du compte" />
        <Page.Body>
          <ContentPlaceholder />
        </Page.Body>
      </Page>
    </ComponentStage>
  ),
};

/**
 * **Toolbar — Filtres appliqués** : plusieurs critères déjà posés. Le bouton
 * **« Filtres »** (slot `filters`) passe en accent comète (outlined) + badge
 * compteur quand des filtres sont actifs, et les **tags actifs** sous la barre
 * les rappellent — groupés par catégorie, surplus sous « +N », « Tout effacer »
 * pour tout vider. Même popup (recette option B) que `Patterns/Filtres`.
 */
export const WithActiveFilters: Story = {
  name: "With active filters",
  render: function WithActiveFiltersToolbar() {
    const [f, setF] = useState<Filters>(initialFilters);
    const { views, save, remove } = useSavedViews();
    return (
      <ComponentStage width="wide">
        <Page globalActions={null}>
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
          {/* Tags des critères actifs, sous la barre (façon option B). */}
          <div style={{ paddingInline: "var(--page-gutter)" }}>
            <ActiveFilterTags
              filters={f}
              onChange={setF}
              textActionClassName={filtresCss["textAction"]}
            />
          </div>
          <Divider />
        </Page>
      </ComponentStage>
    );
  },
};

/**
 * **Toolbar — compacte (téléphone)**, comme la variante `size=compact` de Figma : la Page
 * fait la largeur d'un téléphone (sous `BREAKPOINTS.tablet`), la bascule est **automatique**
 * (container query `page`) : « Filtres » et l'action primaire passent en icône seule
 * (`collapseLabel`, `aria-label` conservé). Les actions secondaires sont déjà en icône
 * seule `subtle`, comme dans Figma.
 *
 * Le composant n'a pas de variante compacte propre : seuls les boutons qui portent
 * `collapseLabel` se réduisent. Un bouton à label sans `collapseLabel` garde son label.
 */
export const Compact: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("18874:55916") } },
  render: function CompactToolbar() {
    const [f, setF] = useState<Filters>(initialFilters);
    const { views, save } = useSavedViews();
    return (
      <ComponentStage width="mobile">
        <Page globalActions={null}>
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
                <Button
                  color="comete"
                  iconBefore="Add"
                  collapseLabel
                  shape="square"
                  aria-label="Nouvel agent"
                >
                  Nouvel agent
                </Button>
                <Button appearance="subtle" iconBefore="Image" aria-label="Galerie" />
                <Button appearance="subtle" iconBefore="MoreHoriz" aria-label="Plus d'actions" />
              </Cluster>
            }
          />
        </Page>
      </ComponentStage>
    );
  },
  // Sous `BREAKPOINTS.tablet` de Page, le label de l'action primaire est masqué ; le nom
  // accessible reste celui de l'`aria-label`.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const primary = canvas.getByRole("button", { name: "Nouvel agent" });
    const label = within(primary).getByText("Nouvel agent");
    await expect(getComputedStyle(label).display).toBe("none");
  },
};
