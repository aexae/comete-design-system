// CheckboxGroup — stories Storybook
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox, CheckboxGroup } from "@aexae/comete-design-system/components";
import { fn } from "storybook/test";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------

const meta = {
  title: "Components/CheckboxGroup",
  component: CheckboxGroup,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "CheckboxGroup fait choisir plusieurs options non exclusives, validées avec le formulaire.\n\nPour un choix unique, utiliser RadioGroup. Pour filtrer tout de suite une vue, utiliser ToggleButtonGroup.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              doExample={{
                example: (
                  <CheckboxGroup label="Notifications">
                    <Checkbox value="email" label="E-mail" />
                    <Checkbox value="sms" label="SMS" />
                    <Checkbox value="push" label="Notification push" />
                  </CheckboxGroup>
                ),
                caption: "Une légende qui pose la question, des options non exclusives.",
              }}
              dontExample={{
                example: (
                  <CheckboxGroup label="Accepter">
                    <Checkbox value="yes" label="Oui" />
                    <Checkbox value="no" label="Non" />
                  </CheckboxGroup>
                ),
                caption: "Ne pas utiliser pour un choix exclusif : RadioGroup.",
              }}
              when={[
                "Choisir plusieurs options non exclusives dans un formulaire (préférences, canaux).",
                "Quand la sélection est validée avec le reste du formulaire.",
              ]}
              avoid={[
                "Un seul choix exclusif → RadioGroup.",
                "Une case unique isolée → Checkbox.",
                "Filtrer tout de suite une vue → ToggleButtonGroup.",
                "Plus de 10 options → Select.",
              ]}
              best={[
                "Toujours une légende (`label`), ou `aria-label` si la question est déjà écrite ailleurs.",
                "`isInvalid` avec `errorMessage` : le message s’affiche sous les cases, en texte.",
                'Cases en colonne par défaut. `orientation="horizontal"` pour 2 ou 3 options courtes.',
                "`density` s’applique au groupe et à ses cases.",
              ]}
              accessibility={[
                "Le groupe est nommé par sa légende, la description et l’erreur lui sont reliées.",
                "`isRequired` et `isInvalid` s’appliquent au groupe entier. L’astérisque est masqué au lecteur d’écran.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("5477:30465") },
  },
  argTypes: {
    label: { control: "text" },
    description: { control: "text" },
    errorMessage: { control: "text" },
    orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
    density: { control: "inline-radio", options: ["compact", "default", "touch"] },
    isDisabled: { control: "boolean" },
    isInvalid: { control: "boolean" },
    isRequired: { control: "boolean" },
  },
  args: {
    label: "Notifications",
    description: "Choisissez les canaux de contact.",
    errorMessage: "Choisissez au moins un canal.",
    onChange: fn(),
  },
} satisfies Meta<typeof CheckboxGroup>;

export default meta;
type Story = StoryObj<typeof CheckboxGroup>;

// -----------------------------------------------------------------------

/** Groupe par défaut. */
export const Default: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("5477:30466") } },
  render: (args) => (
    <CheckboxGroup {...args}>
      <Checkbox value="a" label="Option A" />
      <Checkbox value="b" label="Option B" />
      <Checkbox value="c" label="Option C" />
    </CheckboxGroup>
  ),
};

/** Avec sélection initiale. */
export const WithSelection: Story = {
  name: "With selection",
  render: (args) => (
    <CheckboxGroup {...args} defaultValue={["a", "c"]}>
      <Checkbox value="a" label="Option A" />
      <Checkbox value="b" label="Option B" />
      <Checkbox value="c" label="Option C" />
    </CheckboxGroup>
  ),
};

/** Groupe invalide, avec son message. */
export const Invalid: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("22797:3992") } },
  render: (args) => (
    <CheckboxGroup {...args} isInvalid>
      <Checkbox value="a" label="Option A" />
      <Checkbox value="b" label="Option B" />
    </CheckboxGroup>
  ),
};

/** Groupe désactivé. */
export const Disabled: Story = {
  render: (args) => (
    <CheckboxGroup {...args} isDisabled defaultValue={["a"]}>
      <Checkbox value="a" label="Option A" />
      <Checkbox value="b" label="Option B" />
    </CheckboxGroup>
  ),
};

/** Sélection contrôlée. */
function ControlledDemo() {
  const [value, setValue] = useState<string[]>(["a"]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space200)" }}>
      <CheckboxGroup label="Préférences" value={value} onChange={setValue}>
        <Checkbox value="a" label="Option A" />
        <Checkbox value="b" label="Option B" />
        <Checkbox value="c" label="Option C" />
      </CheckboxGroup>
      <p style={{ margin: 0, fontSize: 12, color: "var(--text-neutral-subtle-default)" }}>
        Sélection : {value.length > 0 ? value.join(", ") : "aucune"}
      </p>
    </div>
  );
}

/** Cases en ligne, pour 2 ou 3 options courtes. */
export const Horizontal: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("22797:4252") } },
  args: { orientation: "horizontal" },
  render: (args) => (
    <CheckboxGroup {...args}>
      <Checkbox value="email" label="E-mail" />
      <Checkbox value="sms" label="SMS" />
      <Checkbox value="push" label="Notification push" />
    </CheckboxGroup>
  ),
};

/** Densité touch, transmise aux cases. */
export const Touch: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("22797:4044") } },
  args: { density: "touch" },
  render: (args) => (
    <CheckboxGroup {...args}>
      <Checkbox value="email" label="E-mail" />
      <Checkbox value="sms" label="SMS" />
    </CheckboxGroup>
  ),
};

export const Controlled: Story = {
  render: () => <ControlledDemo />,
  parameters: { controls: { disable: true } },
};
