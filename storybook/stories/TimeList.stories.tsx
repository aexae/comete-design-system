import type { Meta, StoryObj } from "@storybook/react-vite";
import { Time } from "@internationalized/date";
import { TimeList } from "@aexae/comete-design-system/components";
import { expect, userEvent, waitFor } from "storybook/test";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;
const FIGMA_NODE = "4127:36465";

const meta = {
  title: "Components/Calendar/TimeList",
  component: TimeList,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "TimeList fait choisir une heure dans une liste de créneaux réguliers, comme toutes les quinze minutes.\n\nPour une heure dans un formulaire, utiliser TimePicker.\n\nLa zone défile, ascenseur visible. Au montage, le créneau choisi est centré.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={["Une prise de rendez-vous par créneaux réguliers."]}
              avoid={[
                "Une heure dans un formulaire → TimePicker.",
                "Une heure libre, à la minute → TimePicker.",
              ]}
              best={[
                "Choisir le pas (`step`) selon le métier : 15 ou 30 minutes pour un rendez-vous.",
              ]}
              accessibility={[
                "Liste d'options : flèches, Début, Fin et saisie des premiers chiffres.",
                "Le créneau choisi est annoncé et centré au montage.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl(FIGMA_NODE) },
  },
  argTypes: {
    step: {
      control: { type: "inline-radio" },
      options: [15, 30, 60],
      description: "Pas en minutes.",
    },
    isDisabled: { control: "boolean", description: "Désactive la liste." },
  },
  args: { step: 15, isDisabled: false },
} satisfies Meta<typeof TimeList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Créneaux",
  render: (args) => <TimeList {...args} defaultValue={new Time(14, 30)} />,
  play: async () => {
    const liste = document.body.querySelector<HTMLElement>('[role="listbox"]');
    await expect(liste).not.toBeNull();
    // La zone défilante est le `ScrollArea` AUTOUR de la liste : le rôle et le nom accessible
    // restent sur la liste, l'ascenseur sur la zone.
    const viewport = liste!.closest<HTMLElement>('[class*="viewport"]');
    await expect(viewport).not.toBeNull();
    await expect(viewport!.scrollHeight).toBeGreaterThan(viewport!.clientHeight);
    // Le créneau choisi est amené dans la vue au montage.
    const selection = liste!.querySelector<HTMLElement>('[aria-selected="true"]');
    await expect(selection).not.toBeNull();
    await waitFor(async () => {
      const sr = selection!.getBoundingClientRect();
      const vr = viewport!.getBoundingClientRect();
      await expect(sr.top).toBeGreaterThanOrEqual(vr.top - 1);
      await expect(sr.bottom).toBeLessThanOrEqual(vr.bottom + 1);
    });
  },
};

export const Disabled: Story = {
  args: { isDisabled: true },
  render: (args) => <TimeList {...args} defaultValue={new Time(14, 30)} />,
};

/** Clic et clavier : la sélection suit, la zone défile jusqu'au créneau. */
export const DefaultTest: Story = {
  name: "Créneaux (test)",
  tags: ["!dev", "!autodocs"],
  render: (args) => <TimeList {...args} defaultValue={new Time(14, 30)} />,
  play: async () => {
    const liste = document.body.querySelector<HTMLElement>('[role="listbox"]')!;
    const viewport = liste.closest<HTMLElement>('[class*="viewport"]')!;
    const option = (label: string) =>
      [...liste.querySelectorAll<HTMLElement>('[role="option"]')].find(
        (o) => o.textContent === label
      )!;

    await userEvent.click(option("14 : 45"));
    await expect(option("14 : 45")).toHaveAttribute("aria-selected", "true");
    await expect(option("14 : 30")).toHaveAttribute("aria-selected", "false");

    await userEvent.keyboard("{End}");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(option("23 : 45")).toHaveAttribute("aria-selected", "true"));
    await waitFor(() =>
      expect(option("23 : 45").getBoundingClientRect().bottom).toBeLessThanOrEqual(
        viewport.getBoundingClientRect().bottom + 1
      )
    );
  },
};
