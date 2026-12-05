// MenuItem — stories Storybook (Figma code part)
import type { ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Menu, MenuItem } from "@aexae/comete-design-system/components";
import type { IconName } from "@aexae/comete-icons";
import { iconRegistry } from "@aexae/comete-icons";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { Labeled, LabeledRow } from "./_labeled";
import { GuidelinesFlat } from "./_guidelines";

// -----------------------------------------------------------------------
// Icon options (from registry — always in sync)

const ICON_NAMES = Object.keys(iconRegistry).sort() as IconName[];
const ICON_OPTIONS: Array<IconName | "none"> = ["none", ...ICON_NAMES];

// -----------------------------------------------------------------------
// Figma

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Types pour les args (Figma code part props)

interface MenuItemStoryArgs {
  title: string;
  descriptionText: string;
  description: boolean;
  iconBefore: IconName | "none";
  iconAfter: IconName | "none";
  elemAfter: boolean;
  isDisabled: boolean;
  isSelected: boolean;
}

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Menu/MenuItem",
  // REASON: cast required because args shape (MenuItemStoryArgs) differs from
  // MenuItemProps — les args de la story (title, description, iconBefore en string, etc.)
  // sont traduits vers les props réelles dans MenuItemStory().
  component: MenuItem as unknown as ComponentType<MenuItemStoryArgs>,
  tags: ["autodocs"],
  parameters: {
    docs: {
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Une action ou une option dans un Menu : libellé, icône et description facultatives.",
                "Un raccourci clavier ou un sous-menu rattaché à une action.",
              ]}
              avoid={[
                "Une destination de navigation → SideNavItem ou un lien.",
                "Une ligne de données → ListItem.",
                "Une valeur de formulaire → une option de Select.",
              ]}
              best={[
                "Libellé à l’infinitif qui dit l’action (« Dupliquer », « Exporter en PDF »).",
                "Regrouper les actions par sections et placer l’action destructrice en dernier, en couleur critique.",
              ]}
              accessibility={[
                "Navigation au clavier (flèches, Entrée, Échap) gérée par React Aria.",
                "Une icône seule ne suffit pas : toujours un libellé texte.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: {
      type: "figma",
      url: figmaUrl("4711:15205"),
    },
  },
  argTypes: {
    title: {
      control: "text",
      description: "Texte principal de l'item",
    },
    descriptionText: {
      control: "text",
      name: "description (text)",
      description: "Texte secondaire sous le titre",
    },
    description: {
      control: "boolean",
      description: "Afficher la description",
    },
    iconBefore: {
      control: "select",
      options: ICON_OPTIONS,
      description: "Icône avant le label",
      name: "<Icon> before",
    },
    iconAfter: {
      control: "select",
      options: ICON_OPTIONS,
      description: "Icône après le label",
      name: "<Icon> after",
    },
    elemAfter: {
      control: "boolean",
      description: "Afficher le slot après (raccourci clavier)",
    },
    isDisabled: {
      control: "boolean",
      description: "Item désactivé",
    },
    isSelected: {
      control: "boolean",
      description: "Item sélectionné",
    },
  },
  args: {
    title: "Title",
    descriptionText: "Description",
    description: true,
    iconBefore: "Star" as IconName,
    iconAfter: "ChevronRight" as IconName,
    elemAfter: false,
    isDisabled: false,
    isSelected: false,
  },
} satisfies Meta<MenuItemStoryArgs>;

export default meta;
type Story = StoryObj<MenuItemStoryArgs>;

// -----------------------------------------------------------------------
// Render

function MenuItemStory(args: MenuItemStoryArgs) {
  return (
    <div style={{ width: 360 }}>
      <Menu
        aria-label="Menu"
        mode={args.isSelected ? "select-multiple" : "default"}
        selectedKeys={args.isSelected ? new Set(["item"]) : undefined}
      >
        <MenuItem
          id="item"
          isDisabled={args.isDisabled}
          iconBefore={args.iconBefore !== "none" ? args.iconBefore : undefined}
          iconAfter={args.iconAfter !== "none" ? args.iconAfter : undefined}
          description={args.description ? args.descriptionText : undefined}
          elemAfter={args.elemAfter ? <kbd>⌘K</kbd> : undefined}
        >
          {args.title}
        </MenuItem>
      </Menu>
    </div>
  );
}

// -----------------------------------------------------------------------
// Stories

/** État par défaut. */
export const Default: Story = {
  args: {
    description: true,
    iconBefore: "Star" as IconName,
    isSelected: false,
    descriptionText: "Description",
    elemAfter: false,
    isDisabled: false,
  },
  parameters: {
    design: { type: "figma", url: figmaUrl("4711:15206") },
  },

  render: MenuItemStory,
};

/** État sélectionné. */
export const Selected: Story = {
  args: { isSelected: true },
  parameters: {
    design: { type: "figma", url: figmaUrl("4711:15213") },
  },
  render: MenuItemStory,
};

/** État désactivé. */
export const Disabled: Story = {
  args: { isDisabled: true },
  parameters: {
    design: { type: "figma", url: figmaUrl("4711:15264") },
  },
  render: MenuItemStory,
};

/** Tous les états côte à côte. */
export const AllStates: Story = {
  name: "All states",
  render: () => (
    <LabeledRow align="flex-start">
      {[
        { label: "default", disabled: false, selected: false },
        { label: "isSelected", disabled: false, selected: true },
        { label: "isDisabled", disabled: true, selected: false },
      ].map(({ label, disabled, selected }) => (
        <Labeled key={label} label={label} align="stretch" style={{ width: 280 }}>
          <Menu
            aria-label={label}
            mode={selected ? "select-multiple" : "default"}
            selectedKeys={selected ? new Set(["item"]) : undefined}
          >
            <MenuItem
              id="item"
              iconBefore="Star"
              iconAfter="ChevronRight"
              description="Description"
              isDisabled={disabled}
            >
              Option
            </MenuItem>
          </Menu>
        </Labeled>
      ))}
    </LabeledRow>
  ),
};
