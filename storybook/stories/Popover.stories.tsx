// Popover — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Popover, Stack, Text } from "@aexae/comete-design-system/components";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/Popover.usage";
import usageSource from "./usage/Popover.usage.tsx?raw";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Popover",
  component: Popover,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Panneau flottant ancré à un déclencheur, qui peut contenir des éléments interactifs : détails, mini-formulaire, aide. Pas pour une liste d’actions (Menu) ni une décision bloquante (ModalDialog).",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <GuidelinesFlat
              doExample={{
                example: (
                  <Popover.Trigger>
                    <Button>Détails</Button>
                    <Popover aria-label="Détails" style={{ maxWidth: 240 }}>
                      <Stack padding="200">
                        <Text>Complément d’information court et ciblé.</Text>
                      </Stack>
                    </Popover>
                  </Popover.Trigger>
                ),
                caption: "Complément contextuel court, ancré au déclencheur.",
              }}
              dontExample={{
                example: (
                  <Popover.Trigger>
                    <Button>Ouvrir</Button>
                    <Popover aria-label="Formulaire" style={{ maxWidth: 240 }}>
                      <Stack padding="200">
                        <Text>Un formulaire long ou une liste d’actions n’a pas sa place ici.</Text>
                      </Stack>
                    </Popover>
                  </Popover.Trigger>
                ),
                caption: "Ne pas y loger un formulaire long ou une liste d'actions.",
              }}
              when={[
                "Afficher un complément contextuel riche ancré à un déclencheur (détails, mini-formulaire, aide).",
                "Quand le contenu peut être interactif et se ferme au clic extérieur (via Popover.Trigger).",
              ]}
              avoid={[
                "Une liste d'actions → Menu.",
                "Une décision bloquante → ModalDialog ; un panneau étendu → Drawer.",
                "Un simple libellé au survol → un tooltip.",
              ]}
              best={[
                "Contenu court et focalisé ; `aria-label` sur le Popover ; ancrer près du déclencheur.",
                "Éviter d'imbriquer des overlays ; fermer au clic extérieur et à Échap.",
              ]}
              accessibility={[
                "Le déclencheur porte `aria-expanded` ; le focus entre dans le popover à l'ouverture.",
                "Fermeture au clic extérieur et à Échap ; `aria-label` sur le Popover.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("3704:70994") },
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof Popover>;

// -----------------------------------------------------------------------
// Stories

/** Popover par défaut, ouvert par Popover.Trigger. */
export const Default: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("3247:9516") } },
  render: () => (
    <Popover.Trigger>
      <Button>Ouvrir le popover</Button>
      <Popover aria-label="Informations">
        <Stack padding="200">
          <Text>Contenu du popover</Text>
        </Stack>
      </Popover>
    </Popover.Trigger>
  ),
};

/** Popover avec contenu riche. */
export const RichContent: Story = {
  name: "Rich content",
  render: () => (
    <Popover.Trigger>
      <Button>Détails</Button>
      <Popover aria-label="Détails">
        <Stack gap="100" padding="200">
          <Text weight="bold">Titre</Text>
          <Text color="subtle">Description détaillée du contenu affiché dans le popover.</Text>
        </Stack>
      </Popover>
    </Popover.Trigger>
  ),
};
