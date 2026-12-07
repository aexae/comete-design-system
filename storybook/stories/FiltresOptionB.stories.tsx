// Recette « Filtres — option B » (portée depuis la maquette Claude Design
// « Filtres option B »). Panneau unique de filtres :
// - Desktop = recherche + bouton Filtres (popover à deux volets) ; les
//   recherches enregistrées sont une action à droite de la barre ; tags actifs
//   groupés par catégorie (+N) sous la toolbar ; tableau de résultats.
// - Mobile = liste d'agents + panneau de filtres en drill-down (liste des
//   facettes → détail d'une facette).
//
// Transposée 100 % sur les composants + tokens du repo : SearchField, Popup,
// Checkbox, Switch, RadioGroup/Radio, DatePicker, TimePicker, Table, Tag,
// Badge, Button, Icon, Avatar, List (+ItemButton/Text/Avatar/Trailing/
// SecondaryAction). La logique (comptes vivants, mini-recherche, vues
// enregistrées) vient du DCLogic de la maquette.
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactElement } from "react";
import { within, screen, userEvent, waitFor, expect } from "storybook/test";
import { MINIMAL_VIEWPORTS } from "storybook/viewport";
import css from "./FiltresOptionB.stories.module.css";
import { Button, Badge, SearchField } from "@aexae/comete-design-system/components";
import { BREAKPOINTS } from "@aexae/comete-design-system";
import {
  FiltresPanel,
  FiltresSheet,
  SavedSearchesMenu,
  ActiveFilterTags,
  useFiltresPanelControl,
  ResultsTable,
  AgentsList,
  useBelowWidth,
  useSavedViews,
  initialFilters,
  filteredAgents,
  totalActive,
  AGENTS,
  facetsForRole,
  effectiveFilters,
  agentsForRole,
  domainsOf,
  emptyFilters,
  type FiltresDataset,
  type Filters,
  type Role,
} from "./_filtresOptionB";

// -----------------------------------------------------------------------
// Recette — desktop : chrome de page (Page.Bar + Page.Toolbar) composant la
// recette « Filtres » partagée (_filtresOptionB). MÊME popup que la story
// Layout/Page/Toolbar → source unique.

// `initial` : filtres de départ. Par défaut la page N'EST PAS filtrée ; les stories
// de test passent `initialFilters()` (cas durs : troncature, +N, rôle).
function FiltresOptionB({ role, initial }: { role?: Role; initial?: Filters }): ReactElement {
  const [f, setF] = useState<Filters>(() => initial ?? emptyFilters());
  const { views, save, remove } = useSavedViews();
  // Le rôle change → on NEUTRALISE (n'applique plus) les facettes qu'il ne gère
  // pas : elles disparaissent des tags ET des résultats, pas seulement du
  // popover. Visible sans ouvrir le panneau.
  useEffect(() => {
    setF((prev) => effectiveFilters(prev, role));
  }, [role]);
  // Jeu de données du rôle : la story SIMULE le découpage fait par l'API (dans
  // Link, les lignes arrivent déjà restreintes au périmètre du rôle). Les
  // composants ne connaissent que ce jeu, jamais le rôle. Le partenaire ne gère
  // pas l'interrupteur « sous-traitants » : son périmètre est déjà fixé en amont.
  const dataset = useMemo<FiltresDataset>(() => {
    const agents = agentsForRole(role);
    return { agents, domains: domainsOf(agents), applySousTraitants: role !== "partenaire" };
  }, [role]);
  // Filtres enregistrés : fonction du manager ; le partenaire n'en a pas.
  const canSaveViews = role !== "partenaire";
  // Le corps d'un tag actif rouvre le panneau sur sa facette.
  const panel = useFiltresPanelControl();
  // Sous `BREAKPOINTS.tablet`, la recette adopte la forme mobile — MÊME écran, aucun saut de
  // layout : la recherche remplit la ligne, le bouton Filtres se replie en icône
  // + feuille (`collapseLabel`), les affordances desktop se masquent (« Filtres
  // enregistrés » vit dans la feuille ; les critères actifs sont portés par le
  // badge du bouton, pas par la rangée de tags) et le corps passe en liste. La
  // densité (padding) s'aligne sur la mobile pour un rendu identique.
  // `container-type` sur la racine : le repli du bouton Filtres s'évalue sur la
  // largeur du conteneur (même seuil que `narrow`).
  const rootRef = useRef<HTMLDivElement>(null);
  const narrow = useBelowWidth(rootRef, BREAKPOINTS.tablet);
  const results = useMemo(
    () => filteredAgents(f, dataset.agents, dataset.applySousTraitants),
    [f, dataset]
  );
  const pad = narrow ? "var(--space200)" : "var(--space400)";
  return (
    <div
      ref={rootRef}
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100dvh",
        fontFamily: "var(--font-family-primary)",
        color: "var(--text-neutral-boldest-default)",
        background: "var(--surface-default)",
        boxSizing: "border-box",
        containerType: "inline-size",
      }}
    >
      {/* Barre : recherche + Filtres (+ tags actifs en desktop). HORS de la zone
          de scroll → elle reste fixe en haut quand le contenu défile. */}
      <div
        style={{
          flex: "none",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space200)",
          padding: `${pad} ${pad} var(--space200)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space100)" }}>
          <div
            style={{
              flex: narrow ? "1 1 auto" : "none",
              width: narrow ? "auto" : 260,
              minWidth: 0,
            }}
          >
            <SearchField
              aria-label="Rechercher un agent"
              placeholder={narrow ? "Rechercher" : "Rechercher un agent"}
              value={f.nameQuery}
              onChange={(v) => setF({ ...f, nameQuery: v })}
            />
          </div>
          <FiltresPanel
            filters={f}
            onChange={setF}
            views={views}
            onSaveView={(name) => save(name, f)}
            role={role}
            dataset={dataset}
            canSaveViews={canSaveViews}
            collapseLabel
            scrollClassName={css["scroll"]}
            textActionClassName={css["textAction"]}
            {...panel.panelProps}
          />
          {!narrow && <div style={{ flex: 1 }} />}
          {!narrow && canSaveViews ? (
            <SavedSearchesMenu
              views={views}
              current={f}
              onApply={(v) => setF(v.filters)}
              onDelete={remove}
            />
          ) : null}
        </div>

        {!narrow && (
          <ActiveFilterTags
            filters={f}
            onChange={setF}
            textActionClassName={css["textAction"]}
            onOpenFacet={panel.openFacet}
          />
        )}
      </div>

      {/* Zone défilante : SEUL le contenu défile, la barre ci-dessus reste fixe. */}
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: `0 ${pad} ${pad}` }}>
        {narrow ? <AgentsList results={results} /> : <ResultsTable filters={f} dataset={dataset} />}
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------
// Recette — mobile (liste + panneau de filtres en drill-down).

function FiltresOptionBMobile({ initial }: { initial?: Filters }): ReactElement {
  const [f, setF] = useState<Filters>(() => initial ?? emptyFilters());
  const [filterOpen, setFilterOpen] = useState(false);
  const { views, save, remove } = useSavedViews();

  const patch = (p: Partial<Filters>) => setF((prev) => ({ ...prev, ...p }));
  const results = useMemo(() => filteredAgents(f), [f]);
  const total = totalActive(f);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100dvh",
        background: "var(--surface-default)",
        color: "var(--text-neutral-boldest-default)",
        fontFamily: "var(--font-family-primary)",
        boxSizing: "border-box",
      }}
    >
      {/* En-tête. */}
      <div style={{ padding: "var(--space300) var(--space200) var(--space150)" }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Agents</h2>
      </div>

      {/* Recherche + Filtres. */}
      <div
        style={{
          display: "flex",
          gap: "var(--space100)",
          padding: "0 var(--space200) var(--space150)",
        }}
      >
        <div style={{ flex: 1 }}>
          <SearchField
            aria-label="Rechercher un agent"
            placeholder="Rechercher"
            value={f.nameQuery}
            onChange={(v) => patch({ nameQuery: v })}
          />
        </div>
        <Button
          appearance="outlined"
          color={total > 0 ? "comete" : undefined}
          iconBefore="Tune"
          aria-label={
            total > 0
              ? `Filtres, ${total} critère${total > 1 ? "s" : ""} actif${total > 1 ? "s" : ""}`
              : "Filtres"
          }
          aria-haspopup="dialog"
          aria-expanded={filterOpen}
          onPress={() => setFilterOpen(true)}
        >
          {total > 0 && <Badge label={String(total)} appearance="information" importance="high" />}
        </Button>
      </div>

      {/* Pas de rangée de tags en mobile : les critères actifs sont portés par le
          badge du bouton Filtres et la feuille (drill-down). La rangée « FILTRES :
          … » est une affordance desktop uniquement. */}

      {/* Liste des agents — MÊME liste compacte que le repli téléphone du
          tableau desktop (ResultsTable → AgentsList). Source unique. */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        <AgentsList results={results} />
      </div>

      {/* Feuille de filtres — MÊME source que FiltresPanel compact (FiltresSheet).
          Bottom sheet swipeable, drill-down facettes + filtres enregistrés. */}
      <FiltresSheet
        filters={f}
        onChange={setF}
        views={views}
        onSaveView={(name) => save(name, f)}
        onApplyView={(v) => setF(v.filters)}
        onDeleteView={remove}
        isOpen={filterOpen}
        onOpenChange={setFilterOpen}
        scrollClassName={css["scroll"]}
        textActionClassName={css["textAction"]}
      />
    </div>
  );
}

// -----------------------------------------------------------------------
// Meta + stories

// Viewports proposés : les presets minimaux du DS + un défaut téléphone
// 390 × 844 (iPhone 12/13/14) sélectionné par les stories mobiles.
const VIEWPORTS = {
  ...MINIMAL_VIEWPORTS,
  phone390: {
    name: "Téléphone (390 × 844)",
    styles: { width: "390px", height: "844px" },
    type: "mobile" as const,
  },
};

const meta = {
  title: "Patterns/Filtres",
  parameters: {
    layout: "fullscreen",
    viewport: { options: VIEWPORTS },
    docs: {
      description: {
        component:
          "Recette « Filtres » (maquette Claude Design). Panneau unique : " +
          "desktop = recherche + bouton Filtres (popover à deux volets), filtres " +
          "enregistrés en action à droite, tags actifs nommés par facette (« Secteurs : 2 ») et " +
          "tableau ; mobile = liste d'agents + panneau de filtres en drill-down (liste des " +
          "facettes → détail, recherche dans les catégories longues). Comptes vivants, " +
          "mini-recherche transversale, filtres enregistrés. 100 % composants + tokens du design system.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

// Stories affichées : sans `play`, pour être utilisables immédiatement à
// l'ouverture (aucune interaction rejouée automatiquement au montage).
export const Desktop: Story = {
  // Rôle courant : filtre les facettes visibles dans le popover (déclaratif).
  // Bascule le contrôle pour voir deux jeux issus des MÊMES définitions —
  // manager (11) voit en plus Société/Agence, Secteurs, Types de contrats, Voir
  // sous-traitants et Disponibilités ; partenaire (6) ne voit que les capacités
  // (Habilitations → Langues, Emplois inclus). Client n'est pas proposé : la
  // page Agents n'existe pas dans sa navigation (aucune facette).
  argTypes: {
    role: { name: "Rôle", control: "inline-radio", options: ["manager", "partenaire"] },
  },
  args: { role: "manager" },
  render: (args) => <FiltresOptionB role={(args as { role?: Role }).role} />,
};

export const Mobile: Story = {
  globals: { viewport: { value: "phone390" } },
  render: () => <FiltresOptionBMobile />,
};

// Stories de test (interactions) : jouées par Vitest seulement, absentes du menu et de la
// doc (tags `!dev` et `!autodocs`). Elles portent les `play` functions pour que les
// interactions ne se rejouent pas à l'ouverture des stories visibles ci-dessus.
export const DesktopInteractions: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <FiltresOptionB initial={initialFilters()} />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const rowCount = () => canvasElement.querySelectorAll("tbody tr").length;

    await step("état initial : panneau fermé, tableau filtré", async () => {
      const filtresBtn = canvas.getByRole("button", { name: /Filtres,/ });
      await expect(filtresBtn).toHaveAttribute("aria-expanded", "false");
      await expect(rowCount()).toBeGreaterThan(0);
      await expect(rowCount()).toBeLessThan(AGENTS.length);
    });

    await step("ouvrir le panneau à deux volets", async () => {
      await userEvent.click(canvas.getByRole("button", { name: /Filtres,/ }));
      await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
      const dialog = within(screen.getByRole("dialog"));
      await expect(dialog.getByRole("button", { name: "Langues" })).toBeInTheDocument();
    });

    await step(
      "cocher une option ACTIVE (compte > 0) réduit ou maintient les résultats",
      async () => {
        const dialog = within(screen.getByRole("dialog"));
        const before = rowCount();
        await userEvent.click(dialog.getByRole("button", { name: "Langues" }));
        // « Anglais » a un compte vivant > 0 sur la sélection initiale (option
        // activée) ; « Français » y ressort à 0 → désactivée, non cochable.
        const cb = dialog.getByRole("checkbox", { name: "Anglais" });
        await userEvent.click(cb);
        await expect(cb).toBeChecked();
        await waitFor(() => expect(rowCount()).toBeLessThanOrEqual(before));
      }
    );

    await step(
      "une seule case « Tout sélectionner / Tout désélectionner » en tête de la liste",
      async () => {
        const dialog = within(screen.getByRole("dialog"));
        const selectAll = () => dialog.getByRole("checkbox", { name: "Tout sélectionner" });
        const clearAll = () => dialog.getByRole("checkbox", { name: "Tout désélectionner" });
        // « Anglais » est la seule option cochable de la facette (« Français » est à 0) : tout est
        // donc sélectionné → la case propose « Tout désélectionner » (cochée) ; l'autre libellé est absent.
        await expect(clearAll()).toBeChecked();
        await expect(dialog.queryByRole("checkbox", { name: "Tout sélectionner" })).toBeNull();
        // La décocher vide la facette → la MÊME case redevient « Tout sélectionner ».
        await userEvent.click(clearAll());
        await waitFor(() => expect(selectAll()).not.toBeChecked());
        await expect(dialog.queryByRole("checkbox", { name: "Tout désélectionner" })).toBeNull();
        // Et la cocher re-sélectionne les options cochables.
        await userEvent.click(selectAll());
        await waitFor(() => expect(clearAll()).toBeChecked());
      }
    );

    await step("fermer le panneau avec Échap", async () => {
      await userEvent.keyboard("{Escape}");
      await waitFor(() =>
        expect(canvas.getByRole("button", { name: /Filtres,/ })).toHaveAttribute(
          "aria-expanded",
          "false"
        )
      );
    });

    await step(
      "tags actifs : facette nommée, compteur franc, corps = rouvre la facette, croix = facette entière",
      async () => {
        const tags = () => within(canvas.getByRole("group", { name: "Filtres actifs" }));
        // La facette est TOUJOURS nommée, suivie de « : » ; ≥ 2 valeurs → le seul compteur « 7 » (pas « 1re valeur +N »).
        const secteurs = tags().getByRole("button", { name: "Secteurs, 7 valeurs" });
        await expect(secteurs).toHaveTextContent(/^Secteurs\s:7$/);
        await expect(tags().getByRole("button", { name: "Diplômes, SSIAP 2" })).toHaveTextContent(
          /^Diplômes\s:SSIAP 2$/
        );
        // Le CORPS du tag rouvre le panneau sur la facette du tag.
        await userEvent.click(secteurs);
        await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
        const dialog = within(screen.getByRole("dialog"));
        await expect(dialog.getByRole("button", { name: /^Secteurs/ })).toHaveAttribute(
          "aria-current",
          "true"
        );
        await expect(dialog.getByRole("checkbox", { name: "Industrie" })).toBeChecked();
        await userEvent.click(dialog.getByRole("button", { name: /^Voir \d+ agents?$/ }));
        await waitFor(() =>
          expect(canvas.getByRole("button", { name: /Filtres,/ })).toHaveAttribute(
            "aria-expanded",
            "false"
          )
        );
        // La CROIX efface la facette ENTIÈRE (les 7 valeurs), comme l'annonce le tag.
        await userEvent.click(tags().getByRole("button", { name: "Retirer Secteurs" }));
        await waitFor(() => expect(tags().queryByRole("button", { name: /^Secteurs/ })).toBeNull());
      }
    );

    await step(
      "rôles déclaratifs : deux rôles → deux jeux de facettes, sans littéral",
      async () => {
        // Mêmes définitions FACET_DEFS → jeux différents selon le rôle (le point
        // du recensement : le masquage vivait surtout dans les FILTRES).
        const manager = facetsForRole("manager").map((d) => d.key);
        const partenaire = facetsForRole("partenaire").map((d) => d.key);
        await expect(manager).not.toEqual(partenaire);
        await expect(manager.length).toBeGreaterThan(partenaire.length); // 11 > 6
        await expect(manager).toContain("societe"); // Société/Agence réservé manager…
        await expect(partenaire).not.toContain("societe"); // …absent au partenaire
        await expect(partenaire).toContain("emploi"); // Emplois = capacité partagée
        await expect(partenaire).not.toContain("contrat"); // Types de contrats → manager
        // Client : aucune facette (la page n'existe pas dans sa navigation).
        await expect(facetsForRole("client")).toHaveLength(0);
        // Aucun littéral de rôle dans le composant d'AFFICHAGE : la visibilité
        // vient du champ `roles`, jamais d'un test en dur.
        await expect(/isPartner|isManager|role_code/.test(FiltresPanel.toString())).toBe(false);
        await expect(/isPartner|isManager|role_code/.test(FiltresSheet.toString())).toBe(false);
      }
    );

    await step(
      "bascule manager → partenaire : l'interrupteur sous-traitants ne laisse aucun tag fantôme",
      async () => {
        // Un manager active « Voir les agents sous-traitants » ; en repassant en
        // partenaire (qui ne gère pas cet interrupteur), le critère ne doit être ni
        // compté ni affiché. Le périmètre du partenaire vient du jeu de données
        // (`agentsForRole`), pas de ce filtre.
        const asManager: Filters = { ...emptyFilters(), sousTraitants: true };
        await expect(totalActive(asManager)).toBe(1);
        const asPartner = effectiveFilters(asManager, "partenaire");
        await expect(asPartner.sousTraitants).toBe(false);
        await expect(totalActive(asPartner)).toBe(0);
        // Le jeu du partenaire : uniquement les sous-traitants de SA société.
        const partner = agentsForRole("partenaire");
        await expect(partner.length).toBeGreaterThan(0);
        await expect(
          partner.every((a) => a.sousTraitant && a.societe === "Sous-traitant Vigilis")
        ).toBe(true);
        await expect(agentsForRole("manager")).toHaveLength(AGENTS.length);
        await expect(agentsForRole(undefined)).toHaveLength(AGENTS.length);
      }
    );
  },
};

// Rôle partenaire : le périmètre est celui de l'API (sous-traitants de SA société),
// pas un filtre. Régression : la story était inversée (salariés Comète / Agence
// Lyon visibles, zéro sous-traitant Vigilis).
const ROLE_PARTENAIRE: Role = "partenaire";
export const DesktopPartenaireInteractions: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <FiltresOptionB role={ROLE_PARTENAIRE} initial={initialFilters()} />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const rows = () => Array.from(canvasElement.querySelectorAll<HTMLElement>("tbody tr"));

    await step(
      "périmètre partenaire : uniquement des agents de « Sous-traitant Vigilis »",
      async () => {
        // Les critères hérités du manager (société, secteurs, contrat) sont neutralisés,
        // le diplôme « SSIAP 2 » reste : on remet à zéro pour voir tout le périmètre.
        await userEvent.click(canvas.getByRole("button", { name: "Tout effacer" }));
        await waitFor(() => expect(rows().length).toBeGreaterThan(0));
        const texts = rows().map((r) => r.textContent ?? "");
        await expect(texts.every((t) => t.includes("Sous-traitant Vigilis"))).toBe(true);
        // Aucun salarié de Comète Sécurité ni d'Agence Lyon.
        await expect(texts.some((t) => t.includes("Comète Sécurité"))).toBe(false);
        await expect(texts.some((t) => t.includes("Agence Lyon"))).toBe(false);
        await expect(rows()).toHaveLength(agentsForRole("partenaire").length);
        // Un périmètre qui ne se réduit pas à deux lignes : de quoi voir filtrer.
        await expect(rows().length).toBeGreaterThanOrEqual(8);
      }
    );

    await step("aucun tag de critère « Sous-traitants » en rôle partenaire", async () => {
      await expect(canvas.queryByRole("button", { name: /Retirer Sous-traitants/ })).toBeNull();
      await expect(canvas.queryByRole("group", { name: "Filtres actifs" })).toBeNull();
    });
  },
};

export const MobileInteractions: Story = {
  tags: ["!dev", "!autodocs"],
  globals: { viewport: { value: "phone390" } },
  render: () => <FiltresOptionBMobile initial={initialFilters()} />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // Le Drawer est rendu dans un portail (hors canvas) → requêtes via document.
    const drawer = () => within(screen.getByRole("dialog", { name: "Filtres" }));

    await step("ouvrir la feuille de filtres", async () => {
      await userEvent.click(canvas.getByRole("button", { name: /Filtres,/ }));
      await waitFor(() =>
        expect(screen.getByRole("dialog", { name: "Filtres" })).toBeInTheDocument()
      );
    });

    await step(
      "enregistrer les filtres courants (proposé seulement s'ils ne sont pas déjà enregistrés)",
      async () => {
        // Distinct des critères : l'action vit dans le pied, pas dans la liste.
        await expect(
          drawer().queryByRole("button", { name: /^Enregistrer ces filtres/ })
        ).toBeNull();
        // L'explication n'est pas affichée en permanence : seulement à l'étape « nommer ».
        await expect(drawer().queryByText(/Vous les retrouverez ensuite/)).toBeNull();
        await userEvent.click(
          drawer().getByRole("button", { name: /Donner un nom à ces filtres/ })
        );
        await expect(drawer().getByText(/Vous les retrouverez ensuite/)).toBeInTheDocument();
        await userEvent.type(
          drawer().getByRole("textbox", { name: "Nom de l'enregistrement" }),
          "Mes filtres"
        );
        await userEvent.click(drawer().getByRole("button", { name: "Enregistrer" }));
        // De retour à la racine : les filtres courants correspondent désormais à
        // l'enregistrement créé → son nom apparaît sur la ligne « Filtres
        // enregistrés » et l'action d'enregistrement disparaît du pied.
        await waitFor(() => expect(drawer().getByText("Mes filtres")).toBeInTheDocument());
        await expect(
          drawer().queryByRole("button", { name: /Donner un nom à ces filtres/ })
        ).toBeNull();
      }
    );

    await step("drill-down dans une facette puis retour", async () => {
      await userEvent.click(drawer().getByRole("button", { name: /Secteurs/ }));
      await waitFor(() =>
        expect(
          drawer().getByRole("checkbox", { name: /Tout (dés)?sélectionner/ })
        ).toBeInTheDocument()
      );
      // UNE seule case à cocher d'action de masse, au même endroit, qui change de rôle :
      // « Tout sélectionner » tant que tout n'est pas coché (tiret si partiel), puis
      // « Tout désélectionner » une fois tout coché.
      const selectAll = () => drawer().getByRole("checkbox", { name: "Tout sélectionner" });
      const clearAll = () => drawer().getByRole("checkbox", { name: "Tout désélectionner" });
      // Les filtres initiaux peuvent déjà cocher toute la facette : on repart d'un état vide.
      if (drawer().queryByRole("checkbox", { name: "Tout désélectionner" })) {
        await userEvent.click(clearAll());
        await waitFor(() => expect(selectAll()).toBeInTheDocument());
      }
      await expect(selectAll()).toBeEnabled();
      await expect(drawer().queryByRole("button", { name: /Tout (dés)?sélectionner/ })).toBeNull();
      // Cocher une option → sélection partielle : la case reste « Tout sélectionner » (tiret).
      const firstEnabled = drawer()
        .getAllByRole("checkbox")
        .find((c) => !(c as HTMLInputElement).disabled && c !== selectAll());
      await expect(firstEnabled).toBeDefined();
      if (firstEnabled) await userEvent.click(firstEnabled);
      await waitFor(() => expect((selectAll() as HTMLInputElement).indeterminate).toBe(true));
      // Tout sélectionner → la même case devient « Tout désélectionner ».
      await userEvent.click(selectAll());
      await waitFor(() => expect(clearAll()).toBeChecked());
      await expect(drawer().queryByRole("checkbox", { name: "Tout sélectionner" })).toBeNull();
      // Tout désélectionner → retour à « Tout sélectionner ».
      await userEvent.click(clearAll());
      await waitFor(() => expect(selectAll()).not.toBeChecked());
      await userEvent.click(drawer().getByRole("button", { name: "Retour" }));
      await waitFor(() =>
        expect(drawer().getByRole("button", { name: /Secteurs/ })).toBeInTheDocument()
      );
    });

    await step("« Voir N agents » ferme la feuille", async () => {
      await userEvent.click(drawer().getByRole("button", { name: /Voir \d+ agent/ }));
      await waitFor(() => expect(screen.queryByRole("dialog", { name: "Filtres" })).toBeNull());
    });
  },
};
