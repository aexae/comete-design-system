// Illustrations animées — stories Storybook
import { NfcBadgeScan } from "@aexae/comete-illustrations/animated";
import type { NfcBadgeScanProps, NfcBadgeScanState } from "@aexae/comete-illustrations/animated";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { Labeled, LabeledRow } from "./_labeled";

const STATES: NfcBadgeScanState[] = ["prompt", "success", "error"];

const STATE_LABELS: Record<NfcBadgeScanState, string> = {
  prompt: "prompt (en boucle)",
  success: "success (joué une fois)",
  error: "error (joué une fois)",
};

// -----------------------------------------------------------------------
// Meta

const meta: Meta<NfcBadgeScanProps> = {
  title: "Components/Illustration animée",
  component: NfcBadgeScan,
  tags: ["autodocs"],
  argTypes: {
    state: { control: "inline-radio", options: STATES },
    width: { control: "number" },
    height: { control: "number" },
    "aria-label": {
      control: "text",
      description: "Texte alternatif. Sans lui, l'illustration est décorative.",
    },
  },
  args: {
    state: "prompt",
    width: 252,
    height: 262,
  },
  parameters: {
    docs: {
      description: {
        component:
          "Les illustrations animées viennent de `@aexae/comete-illustrations/animated`. Elles ne passent pas par le composant `Illustration` et ne figurent pas dans son explorateur : chacune s'importe par son nom. `NfcBadgeScan` montre où placer un badge NFC derrière l'appareil, puis le résultat de la lecture. Ses couleurs lisent les tokens `illustration.*` et suivent le thème.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Guider un geste physique que le texte seul explique mal (présenter un badge NFC).",
                "Confirmer le résultat du geste au même endroit (badge lu, échec de lecture).",
              ]}
              avoid={[
                "Un état vide ou un message d'état sans geste à montrer → Illustration.",
                "Une attente sans consigne → Spinner.",
              ]}
              best={[
                "Afficher la consigne et le résultat en texte à côté de l'image, jamais dans l'image.",
                "Piloter `state` depuis l'écran : `prompt` pendant l'attente, puis `success` ou `error`.",
              ]}
              accessibility={[
                "Annoncer le changement d'état dans une zone `aria-live` voisine.",
                "Avec `prefers-reduced-motion`, l'image reste fixe.",
              ]}
            />
          }
        />
      ),
    },
    design: {
      type: "figma",
      url: "https://www.figma.com/design/3rYV3P1VzRh0q22HNhgCZv/Com%C3%A8te-icons?node-id=2092-522",
    },
  },
};

export default meta;
type Story = StoryObj<NfcBadgeScanProps>;

// -----------------------------------------------------------------------

export const Prompt: Story = {};

export const Success: Story = {
  args: { state: "success" },
};

export const ErrorState: Story = {
  name: "Error",
  args: { state: "error" },
};

export const WithLabel: Story = {
  args: { "aria-label": "Placez le badge derrière le haut de l'appareil" },
};

// -----------------------------------------------------------------------
// Les trois états côte à côte

export const AllStates: Story = {
  render: (args) => (
    <LabeledRow>
      {STATES.map((state) => (
        <Labeled key={state} label={STATE_LABELS[state]}>
          <NfcBadgeScan {...args} state={state} />
        </Labeled>
      ))}
    </LabeledRow>
  ),
};
