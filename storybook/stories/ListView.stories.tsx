// ListView — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { Selection } from "react-aria-components";
import { within, expect, userEvent } from "storybook/test";
import {
  Avatar,
  ListItemAvatar,
  ListItemText,
  ListItemTrailing,
  ListView,
  ListViewItem,
  Tag,
  Text,
} from "@aexae/comete-design-system/components";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

const AGENTS = [
  {
    id: "marie",
    name: "DUPONT Marie",
    matricule: "MAT-0142",
    initials: "DM",
    status: "Disponible",
  },
  { id: "bob", name: "MARTIN Bob", matricule: "MAT-0198", initials: "MB", status: "En vacation" },
  { id: "ines", name: "PETIT Inès", matricule: "MAT-0231", initials: "PI", status: "Disponible" },
  { id: "karim", name: "BENALI Karim", matricule: "MAT-0277", initials: "BK", status: "Absent" },
];

const STATUS_COLOR = {
  Disponible: "success",
  "En vacation": "information",
  Absent: "neutral",
} as const;

function AgentRows() {
  return AGENTS.map((agent) => (
    <ListViewItem key={agent.id} id={agent.id} textValue={agent.name}>
      <ListItemAvatar>
        <Avatar size="medium" initials={agent.initials} />
      </ListItemAvatar>
      <ListItemText primary={agent.name} secondary={agent.matricule} />
      <ListItemTrailing>
        <Tag label={agent.status} color={STATUS_COLOR[agent.status as keyof typeof STATUS_COLOR]} />
      </ListItemTrailing>
    </ListViewItem>
  ));
}

const meta: Meta<typeof ListView> = {
  title: "Components/ListView",
  component: ListView,
  tags: ["autodocs"],
  parameters: {
    design: { type: "figma", url: figmaUrl("23082:7605") },
    docs: {
      description: {
        component:
          "ListView fait choisir une ou plusieurs lignes d’une liste et se parcourt aux flèches, comme une liste d’agents à affecter.\n\nPour une liste à lire ou des liens de navigation, utiliser List. Pour comparer des colonnes, utiliser Table.\n\nConstruite sur la `GridList` de React Aria : un seul arrêt de tabulation, les flèches passent d’une ligne à l’autre, Espace coche, Entrée déclenche `onAction` ou suit `href`. Les lignes reprennent les sous-composants de List (`ListItemAvatar`, `ListItemText`, `ListItemTrailing`). En sélection multiple, chaque ligne affiche une case à cocher.",
      },
    },
    layout: "centered",
  },
  argTypes: {
    selectionMode: { control: "inline-radio", options: ["none", "single", "multiple"] },
    isDense: { control: "boolean" },
    hasDividers: { control: "boolean" },
    isBordered: { control: "boolean" },
  },
  args: { selectionMode: "multiple", hasDividers: true, isBordered: true },
  decorators: [(Story) => <div style={{ width: 400 }}>{Story()}</div>],
};

export default meta;
type Story = StoryObj<typeof ListView>;

/** Sélection multiple : une case à cocher par ligne, Espace coche la ligne active. */
export const MultipleSelection: Story = {
  name: "Sélection multiple",
  render: (args) => {
    const [selected, setSelected] = useState<Selection>(new Set(["bob"]));
    const count = selected === "all" ? AGENTS.length : selected.size;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space100)" }}>
        <ListView
          {...args}
          aria-label="Agents à affecter"
          selectedKeys={selected}
          onSelectionChange={setSelected}
        >
          <AgentRows />
        </ListView>
        <Text size="small" color="subtle">
          {count} agent{count > 1 ? "s" : ""} sélectionné{count > 1 ? "s" : ""}
        </Text>
      </div>
    );
  },
};

/** Jumelle de test : clavier et sélection. */
export const MultipleSelectionTest: Story = {
  ...MultipleSelection,
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const rows = canvas.getAllByRole("row");
    await expect(canvas.getAllByRole("checkbox")).toHaveLength(AGENTS.length);
    // Le focus entre sur la ligne déjà sélectionnée (Bob), puis les flèches le déplacent.
    await userEvent.tab();
    await expect(rows[1]).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(rows[0]).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(rows[0]).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByText("2 agents sélectionnés")).toBeInTheDocument();
  },
};

/** Sélection simple : la ligne choisie prend le fond de sélection, sans case à cocher. */
export const SingleSelection: Story = {
  name: "Sélection simple",
  args: { selectionMode: "single" },
  render: (args) => (
    <ListView {...args} aria-label="Agent remplaçant" defaultSelectedKeys={["ines"]}>
      <AgentRows />
    </ListView>
  ),
};

/** Action par ligne (`onAction`), sans sélection : ouvre la fiche de l’agent. */
export const RowAction: Story = {
  name: "Action par ligne",
  args: { selectionMode: "none" },
  render: (args) => {
    const [opened, setOpened] = useState<string | null>(null);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space100)" }}>
        <ListView {...args} aria-label="Agents" onAction={(key) => setOpened(String(key))}>
          <AgentRows />
        </ListView>
        <Text size="small" color="subtle">
          {opened ? `Fiche ouverte : ${opened}` : "Entrée ou clic ouvre la fiche"}
        </Text>
      </div>
    );
  },
};

/** États : chargement (une seule annonce) et liste vide. */
export const States: Story = {
  name: "États",
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space300)" }}>
      <ListView {...args} aria-label="Agents en chargement" isLoading skeletonItems={3}>
        {[]}
      </ListView>
      <ListView
        {...args}
        aria-label="Agents disponibles"
        items={[]}
        emptyTitle="Aucun agent disponible"
        emptyDescription="Tous les agents sont déjà affectés sur ce créneau."
      >
        {[]}
      </ListView>
    </div>
  ),
};
