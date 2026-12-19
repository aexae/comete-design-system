// ButtonGroup — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ButtonGroup } from "@aexae/comete-design-system/components";
import { Button } from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/ButtonGroup.usage";
import usageSource from "./usage/ButtonGroup.usage.tsx?raw";
import { GuidelinesFlat } from "./_guidelines";
import { Labeled } from "./_labeled";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/ButtonGroup",
  component: ButtonGroup,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "ButtonGroup aligne de 2 à 4 boutons liés, comme les actions d’un pied de formulaire ou d’un dialogue.\n\nPour un choix segmenté, utiliser ToggleButtonGroup. Pour une longue liste d’actions, utiliser Menu.",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <GuidelinesFlat
              doExample={{
                example: (
                  <ButtonGroup aria-label="Actions">
                    <Button appearance="subtle">Annuler</Button>
                    <Button appearance="outlined">Brouillon</Button>
                    <Button color="brand">Publier</Button>
                  </ButtonGroup>
                ),
                caption: "2 à 4 actions liées, action principale à droite.",
              }}
              dontExample={{
                example: (
                  <ButtonGroup aria-label="Actions">
                    <Button appearance="subtle">Exporter</Button>
                    <Button appearance="subtle">Partager</Button>
                    <Button appearance="subtle">Dupliquer</Button>
                    <Button appearance="subtle">Archiver</Button>
                    <Button appearance="subtle">Supprimer</Button>
                  </ButtonGroup>
                ),
                caption: "Ne pas aligner une longue liste d'actions.",
              }}
              when={[
                "Regrouper 2 à 4 actions liées d'une même zone (pied de formulaire, barre d'actions, dialogue).",
                "Aligner et espacer des boutons de façon cohérente sans gérer le gap manuellement.",
              ]}
              avoid={[
                "Une longue liste d'actions → préférer un Menu (overflow) plutôt qu'une rangée de boutons.",
                "Des boutons sans lien fonctionnel entre eux → les disposer via un layout (Cluster/Stack).",
                "Une sélection segmentée (un seul actif à la fois) → ToggleButtonGroup.",
              ]}
              best={[
                "Hiérarchie : action principale en `contained` `brand` à droite, secondaire en `outlined` neutre, tertiaire en `subtle` neutre à gauche.",
                "Une seule action principale par groupe. Fournir un `aria-label` décrivant le groupe.",
                "`layout=\"column\"` empile les boutons sur toute la largeur, sous `tablet` ou dans un panneau étroit. Les boutons s'écrivent comme en rangée, action principale en dernier : le groupe la remonte en haut, dans l'ordre du DOM comme à l'écran.",
              ]}
              accessibility={[
                "Fournir un `aria-label` décrivant le groupe d'actions.",
                "Une seule action principale par groupe pour guider la décision.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("4608:17266") },
  },
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof ButtonGroup>;

// -----------------------------------------------------------------------
// Stories

export const OneButton: Story = {
  name: "1 button",
  parameters: { design: { type: "figma", url: figmaUrl("4608:17255") } },
  render: () => (
    <ButtonGroup>
      <Button color="brand">Confirmer</Button>
    </ButtonGroup>
  ),
};

export const TwoButtons: Story = {
  name: "2 buttons",
  parameters: { design: { type: "figma", url: figmaUrl("4608:17267") } },
  render: () => (
    <ButtonGroup aria-label="Actions">
      <Button appearance="outlined">Annuler</Button>
      <Button color="brand">Confirmer</Button>
    </ButtonGroup>
  ),
};

export const ThreeButtons: Story = {
  name: "3 buttons",
  parameters: { design: { type: "figma", url: figmaUrl("4608:17280") } },
  render: () => (
    <ButtonGroup aria-label="Actions du formulaire">
      <Button appearance="subtle">Annuler</Button>
      <Button appearance="outlined">Enregistrer en brouillon</Button>
      <Button color="brand">Publier</Button>
    </ButtonGroup>
  ),
};

export const FourButtons: Story = {
  name: "4 buttons",
  parameters: { design: { type: "figma", url: figmaUrl("19802:18019") } },
  render: () => (
    <ButtonGroup aria-label="Actions du document">
      <Button appearance="subtle">Annuler</Button>
      <Button appearance="subtle">Aperçu</Button>
      <Button appearance="outlined">Enregistrer en brouillon</Button>
      <Button color="brand">Publier</Button>
    </ButtonGroup>
  ),
};

/**
 * Boutons empilés pleine largeur, pour un écran sous `tablet` ou un panneau étroit. Ils s'écrivent
 * comme en rangée, action principale en dernier : le groupe la remonte en haut.
 */
export const Column: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("21999:233") } },
  render: () => (
    <div style={{ width: 320 }}>
      <ButtonGroup aria-label="Actions du formulaire" layout="column">
        <Button appearance="subtle">Annuler</Button>
        <Button appearance="outlined">Enregistrer en brouillon</Button>
        <Button color="brand">Publier</Button>
      </ButtonGroup>
    </div>
  ),
};

export const MixedVariants: Story = {
  name: "Mixed variants",
  parameters: { design: { type: "figma", url: figmaUrl("4608:17266") } },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <Labeled label="outlined · contained" align="flex-start">
        <ButtonGroup>
          <Button appearance="outlined">Annuler</Button>
          <Button appearance="contained" color="comete">
            Confirmer
          </Button>
        </ButtonGroup>
      </Labeled>
      <Labeled label="contained · default · critical" align="flex-start">
        <ButtonGroup>
          <Button appearance="contained" color="default">
            Exporter
          </Button>
          <Button appearance="contained" color="critical">
            Supprimer
          </Button>
        </ButtonGroup>
      </Labeled>
      <Labeled label="subtle" align="flex-start">
        <ButtonGroup>
          <Button appearance="subtle">Ignorer</Button>
          <Button appearance="subtle" color="comete">
            Enregistrer
          </Button>
          <Button appearance="subtle" color="critical">
            Rejeter
          </Button>
        </ButtonGroup>
      </Labeled>
    </div>
  ),
};

/** Toutes les densités de bouton supportées dans un groupe. */
export const AllSpacings: Story = {
  name: "All densities",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
      <Labeled label="default" align="flex-start">
        <ButtonGroup aria-label="Actions default">
          <Button>Annuler</Button>
          <Button color="comete">Confirmer</Button>
        </ButtonGroup>
      </Labeled>
      <Labeled label="compact" align="flex-start">
        <ButtonGroup aria-label="Actions compact">
          <Button density="compact">Annuler</Button>
          <Button density="compact" color="comete">
            Confirmer
          </Button>
        </ButtonGroup>
      </Labeled>
    </div>
  ),
};

/** Groupe avec icônes avant/après le label. */
export const WithIcons: Story = {
  name: "With icons",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
      <ButtonGroup aria-label="Navigation">
        <Button appearance="outlined" iconBefore="ChevronLeft">
          Précédent
        </Button>
        <Button color="comete" iconAfter="ChevronRight">
          Suivant
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Actions">
        <Button appearance="subtle" iconBefore="Download">
          Télécharger
        </Button>
        <Button appearance="subtle" iconBefore="IosShare">
          Partager
        </Button>
        <Button appearance="subtle" color="critical" iconBefore="Delete">
          Supprimer
        </Button>
      </ButtonGroup>
    </div>
  ),
};
