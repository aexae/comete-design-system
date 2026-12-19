// Checkbox — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "@aexae/comete-design-system/components";
import { expect, fn, userEvent, within } from "storybook/test";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/Checkbox.usage";
import usageSource from "./usage/Checkbox.usage.tsx?raw";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Checkbox coche ou décoche une option indépendante, prise en compte à la validation du formulaire, ou sélectionne des lignes.\n\nPour un réglage à effet immédiat, utiliser Switch. Pour un choix exclusif, utiliser RadioGroup.",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <GuidelinesFlat
              compare={{
                intro: "Le bon contrôle dépend du nombre de choix et du moment où il s’applique.",
                components: ["Checkbox", "Switch", "RadioGroup", "ToggleButtonGroup"],
                rows: [
                  {
                    label: "Choix",
                    cells: [
                      "Plusieurs, indépendants",
                      "Un réglage on/off",
                      "Un seul parmi plusieurs",
                      "Un ou plusieurs boutons",
                    ],
                  },
                  {
                    label: "Effet",
                    cells: ["À la validation", "Immédiat", "À la validation", "Immédiat"],
                  },
                  { label: "Options", cells: ["1 à 10 environ", "1", "2 à 6", "2 à 5"] },
                  {
                    label: "Exemple",
                    cells: [
                      "Canaux de contact",
                      "Activer les alertes",
                      "Mode de livraison",
                      "Vue liste ou grille",
                    ],
                  },
                ],
              }}
              doExample={{
                example: <Checkbox label="J’accepte les conditions" />,
                caption: "Option indépendante à cocher, validée avec le formulaire.",
              }}
              dontExample={{
                example: <Checkbox label="Activer les notifications" defaultChecked />,
                caption: "Ne pas utiliser pour un réglage on/off à effet immédiat.",
              }}
              when={[
                "Cocher une option indépendante, validée avec le formulaire (conditions, préférence).",
                "Sélectionner des lignes d’un tableau, avec `isIndeterminate` sur la case « tout sélectionner ».",
                "Plusieurs options liées : les regrouper dans un CheckboxGroup avec une légende.",
              ]}
              avoid={[
                "Un réglage appliqué tout de suite → Switch.",
                "Un seul choix parmi plusieurs → RadioGroup.",
                "Plus de 10 options → Select.",
                "Filtrer tout de suite une vue → ToggleButtonGroup.",
              ]}
              best={[
                "Libellé positif, qui dit ce qui se passe quand on coche. Il peut contenir un lien (conditions générales).",
                "`isInvalid` avec `errorMessage` : le message s’affiche sous la case, en texte.",
                "`isDisabled` quand l’option est indisponible, en disant pourquoi à côté. `isReadOnly` pour afficher une valeur non modifiable.",
                "La densité suit celle du formulaire ou du tableau : `compact` dans un tableau dense, `touch` sur écran tactile.",
              ]}
              accessibility={[
                "Clavier : Tab pour atteindre la case, Espace pour cocher.",
                "Le nom accessible est le seul libellé, la description et l’erreur sont reliées à part (`aria-describedby`).",
                "L’astérisque est masqué au lecteur d’écran, la case est marquée requise.",
                "Contour à 3:1 au moins sur toutes les surfaces, dans les deux thèmes.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("11:309") },
  },
  argTypes: {
    label: { control: "text" },
    description: { control: "text" },
    errorMessage: { control: "text" },
    density: { control: "inline-radio", options: ["compact", "default", "touch"] },
    isReadOnly: { control: "boolean" },
    isDisabled: { control: "boolean" },
    isInvalid: { control: "boolean" },
    isRequired: { control: "boolean" },
    isIndeterminate: { control: "boolean" },
    isChecked: { control: "boolean" },
    className: { control: "text" },
  },
  args: {
    label: "Label",
    onChange: fn(),
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof Checkbox>;

// -----------------------------------------------------------------------
// Stories

/** Checkbox par défaut (unchecked). */
export const Default: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("11:310") } },
};

/** Checkbox coché. */
export const Checked: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("11:312") } },
  args: { defaultChecked: true },
};

/** Checkbox indéterminé. */
export const Indeterminate: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("12:735") } },
  args: { isIndeterminate: true },
};

/** Checkbox invalide (unchecked). */
export const Invalid: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("2960:1048") } },
  args: { isInvalid: true },
};

/** Checkbox invalide coché. */
export const InvalidChecked: Story = {
  name: "Invalid checked",
  parameters: { design: { type: "figma", url: figmaUrl("2960:1142") } },
  args: { isInvalid: true, defaultChecked: true },
};

/** Checkbox désactivé. */
export const Disabled: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("12:740") } },
  args: { isDisabled: true },
};

/** Checkbox désactivé coché. */
export const DisabledChecked: Story = {
  name: "Disabled checked",
  parameters: { design: { type: "figma", url: figmaUrl("12:742") } },
  args: { isDisabled: true, defaultChecked: true },
};

/** Avec description, reliée à la case sans entrer dans son nom. */
export const WithDescription: Story = {
  name: "With description",
  args: {
    label: "Recevoir la newsletter",
    description: "Un e-mail par mois, désinscription en un clic.",
  },
};

/** En erreur, avec son message. */
export const WithErrorMessage: Story = {
  name: "With error message",
  parameters: { design: { type: "figma", url: figmaUrl("2960:1048") } },
  args: {
    label: "J’accepte les conditions",
    isRequired: true,
    isInvalid: true,
    errorMessage: "Acceptez les conditions pour continuer.",
  },
};

/** Libellé avec un lien. */
export const WithLink: Story = {
  name: "With link",
  render: (args) => (
    <Checkbox
      {...args}
      label={
        <>
          J’accepte les <a href="#conditions">conditions générales</a>
        </>
      }
    />
  ),
};

/** Lecture seule : la valeur se lit mais ne se change pas. */
export const ReadOnly: Story = {
  name: "Read only",
  parameters: { design: { type: "figma", url: figmaUrl("22797:1111") } },
  args: { isReadOnly: true, defaultChecked: true },
};

/** Les trois densités. */
export const Densities: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("22797:1139") } },
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space200)" }}>
      <Checkbox {...args} density="compact" label="compact" defaultChecked />
      <Checkbox {...args} density="default" label="default" defaultChecked />
      <Checkbox {...args} density="touch" label="touch" defaultChecked />
    </div>
  ),
};

/** Avec required. */
export const Required: Story = {
  args: { label: "Label", isRequired: true },
};

// -----------------------------------------------------------------------
// Play functions — tests d'interaction

/**
 * Vérifie que onChange est appelé au clic. Jouée par Vitest seulement, absente du menu
 * et de la doc.
 */
export const ClickInteraction: Story = {
  tags: ["!dev", "!autodocs"],
  name: "Click interaction",
  args: { label: "Click me", onChange: fn() },
  play: async ({
    canvasElement,
    args,
  }: {
    canvasElement: HTMLElement;
    args: { onChange?: (isSelected: boolean) => void };
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("checkbox"));
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
};

/**
 * Vérifie que le checkbox disabled ne réagit pas. Jouée par Vitest seulement, absente du menu
 * et de la doc.
 */
export const DisabledInteraction: Story = {
  tags: ["!dev", "!autodocs"],
  name: "Disabled interaction",
  args: { label: "Disabled", isDisabled: true, onChange: fn() },
  play: async ({
    canvasElement,
    args,
  }: {
    canvasElement: HTMLElement;
    args: { onChange?: (isSelected: boolean) => void };
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("checkbox"));
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/**
 * Vérifie la navigation clavier (Space). Jouée par Vitest seulement, absente du menu
 * et de la doc.
 */
export const KeyboardNavigation: Story = {
  tags: ["!dev", "!autodocs"],
  name: "Keyboard navigation",
  args: { label: "Keyboard", onChange: fn() },
  play: async ({
    canvasElement,
    args,
  }: {
    canvasElement: HTMLElement;
    args: { onChange?: (isSelected: boolean) => void };
  }) => {
    const canvas = within(canvasElement);
    const checkbox = canvas.getByRole("checkbox");
    checkbox.focus();
    await userEvent.keyboard(" ");
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
};

// -----------------------------------------------------------------------

/** Toutes les combinaisons. */
export const AllStates: Story = {
  name: "All states",
  parameters: { design: { type: "figma", url: figmaUrl("11:309") } },
  render: () => {
    const states = [
      { label: "Unchecked" },
      { label: "Checked", defaultChecked: true },
      { label: "Indeterminate", isIndeterminate: true },
      { label: "Invalid", isInvalid: true },
      { label: "Invalid checked", isInvalid: true, defaultChecked: true },
      { label: "Invalid indeterminate", isInvalid: true, isIndeterminate: true },
      { label: "Disabled", isDisabled: true },
      { label: "Disabled checked", isDisabled: true, defaultChecked: true },
      { label: "Disabled indeterminate", isDisabled: true, isIndeterminate: true },
      { label: "Read only", isReadOnly: true, defaultChecked: true },
      { label: "Required", isRequired: true },
      { label: "With description", description: "Texte d’aide" },
    ] as const;

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space150)" }}>
        {states.map((props) => (
          <Checkbox key={props.label} {...props} />
        ))}
      </div>
    );
  },
};
