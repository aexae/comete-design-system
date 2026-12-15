// Field — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { FieldHeadingLevel, FieldMessageType } from "@aexae/comete-design-system/components";
import { Checkbox, Field, TextField } from "@aexae/comete-design-system/components";
import { DensityProvider } from "@aexae/comete-design-system";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Field",
  component: Field,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Structure d’un champ de formulaire : libellé, aide, message d’erreur et mention obligatoire autour d’un contrôle. Pas pour un message global au formulaire : utiliser SectionMessage.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Habiller un contrôle de formulaire avec un label, une aide et un message d'erreur cohérents.",
                "Autour de TextField, Select, DatePicker… pour uniformiser la structure de champ.",
                "Uniformiser l'apparence et le comportement de tous les champs d'un formulaire.",
              ]}
              avoid={[
                "Un contrôle sans label visible → aria-label directement.",
                "Un message global → Banner/SectionMessage.",
                "Le cadre visuel seul → InputContainer.",
              ]}
              best={[
                "Toujours associer un label explicite ; `messageType` `critical`/`success`/`neutral` selon l'état.",
                "`isRequired` pour signaler l'obligation ; garder le message concis.",
                "Ne pas utiliser le placeholder comme substitut du label — il disparaît à la saisie.",
              ]}
              accessibility={[
                "Le label est un `<label>` natif relié au contrôle (clic sur le label → focus) ; le message lui est relié par `aria-describedby`.",
                "`isRequired` et l'état d'erreur sont annoncés aux lecteurs d'écran.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("0-0") },
  },
  argTypes: {
    label: { control: "text" },
    headingLevel: {
      description:
        "Aucun effet visuel : le niveau se choisit selon le plan de la page (h2 si le formulaire n'a pas de titres de section, h3 s'il en a), pas selon l'apparence.",
      control: "inline-radio",
      options: [2, 3, 4, 5, 6] satisfies FieldHeadingLevel[],
    },
    isRequired: { control: "boolean" },
    message: { control: "text" },
    messageType: {
      control: "select",
      options: ["neutral", "critical", "success"] satisfies FieldMessageType[],
    },
  },
  args: {
    label: "Label",
    isRequired: false,
  },
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof Field>;

// -----------------------------------------------------------------------
// Stories

export const Default: Story = {
  render: (args) => (
    <div style={{ width: 280 }}>
      <Field {...args}>
        <TextField aria-label="Default" placeholder="Placeholder" />
      </Field>
    </div>
  ),
};

/**
 * Densité `touch` (écrans mobiles) : le libellé et la saisie passent à 16 px / 24 px, pour que
 * WKWebView (iOS) ne zoome pas la page à la mise au point du champ. La hauteur reste 48 px ; le
 * message garde 12 px. La densité vient du `DensityProvider`, `Field` la transmet à la saisie.
 */
export const Touch: Story = {
  args: { label: "Nom du site", isRequired: true, message: "Aide à la saisie" },
  render: (args) => (
    <DensityProvider density="touch">
      <div style={{ width: 320 }}>
        <Field {...args}>
          <TextField placeholder="Saisir un nom" />
        </Field>
      </div>
    </DensityProvider>
  ),
};

export const Required: Story = {
  args: { isRequired: true },
  render: (args) => (
    <div style={{ width: 280 }}>
      <Field {...args}>
        <TextField aria-label="Required" placeholder="Placeholder" />
      </Field>
    </div>
  ),
};

export const WithMessage: Story = {
  name: "With message",
  args: { message: "Texte d'aide", messageType: "neutral" },
  render: (args) => (
    <div style={{ width: 280 }}>
      <Field {...args}>
        <TextField aria-label="With message" placeholder="Placeholder" />
      </Field>
    </div>
  ),
};

export const Critical: Story = {
  args: { message: "Ce champ est obligatoire", messageType: "critical", isRequired: true },
  render: (args) => (
    <div style={{ width: 280 }}>
      <Field {...args}>
        <TextField aria-label="Critical" placeholder="Placeholder" isInvalid />
      </Field>
    </div>
  ),
};

export const Success: Story = {
  args: { message: "Adresse valide", messageType: "success" },
  render: (args) => (
    <div style={{ width: 280 }}>
      <Field {...args}>
        <TextField aria-label="Success" defaultValue="axel@example.com" />
      </Field>
    </div>
  ),
};

/** Question assez longue pour passer à la ligne dans les 65ch. */
const LONG_QUESTION =
  "Décrivez les faits constatés pendant votre ronde : heure, lieu, personnes présentes et actions engagées.";

/**
 * Question obligatoire dont l'erreur suit la saisie : le message n'apparaît que tant que le champ
 * est vide. (Dans une vraie application, c'est le formulaire qui décide quand passer le message en
 * `critical` : `Field` n'évalue rien lui-même.)
 */
function QuestionDemo(args: React.ComponentProps<typeof Field>): React.ReactElement {
  const [value, setValue] = useState("");
  const isEmpty = value.trim() === "";
  return (
    <div style={{ width: 900 }}>
      <Field
        {...args}
        style={{ margin: "0 auto" }}
        message={isEmpty ? "Ce champ est obligatoire" : undefined}
        messageType="critical"
      >
        <TextField
          placeholder="Votre réponse"
          value={value}
          onChange={setValue}
          isInvalid={isEmpty}
        />
      </Field>
    </div>
  );
}

/**
 * Question longue : le libellé est rendu en titre (`headingLevel`), revient à la ligne (65ch max
 * sur le champ entier) et l'astérisque reste collé au dernier mot. L'espace avant le
 * message reste de 4 px. Saisir une réponse fait disparaître l'erreur.
 */
export const Question: Story = {
  args: { label: LONG_QUESTION, headingLevel: 3, isRequired: true },
  render: (args) => <QuestionDemo {...args} />,
};

/**
 * 65ch est un plafond, pas une largeur imposée : la largeur de la zone de saisie reste celle que
 * l'appelant fixe selon la réponse attendue (ici 200 px, pour un mot ou un nombre). Le libellé
 * garde la mesure de lecture.
 */
export const NarrowInput: Story = {
  name: "Narrow input",
  args: { label: LONG_QUESTION, headingLevel: 3, isRequired: true },
  render: (args) => (
    <div style={{ width: 1200 }}>
      <Field {...args} style={{ margin: "0 auto" }}>
        <TextField placeholder="Réponse courte" style={{ width: 200 }} />
      </Field>
    </div>
  ),
};

/**
 * Conteneur de 1200 px : le champ entier est limité à 65ch, le libellé et la zone de saisie ont
 * exactement la même largeur et restent alignés.
 */
export const LargeContainer: Story = {
  name: "Large container",
  args: { label: LONG_QUESTION, headingLevel: 3, isRequired: true },
  render: (args) => (
    <div style={{ width: 1200 }}>
      <Field {...args} style={{ margin: "0 auto" }}>
        <TextField placeholder="Votre réponse" />
      </Field>
    </div>
  ),
};

/**
 * Question à choix multiple : plusieurs cases sous une question en titre. Il n'y a pas de
 * `<label>` possible pour un groupe : le titre nomme un `role="group"` par `aria-labelledby`
 * (lecteur d'écran : « Quels équipements… , groupe »), et il figure dans le plan de la page.
 * Pour un champ seul, le titre contient le `<label>` et le clic sur la question focalise le champ.
 */
export const CheckboxGroup: Story = {
  name: "Checkbox group",
  args: {
    label: "Quels équipements avez-vous utilisés ?",
    headingLevel: 3,
    isRequired: true,
  },
  render: (args) => (
    <div style={{ width: 900 }}>
      <Field {...args} style={{ margin: "0 auto" }}>
        <Checkbox label="Radio portative" />
        <Checkbox label="Lampe torche" />
        <Checkbox label="Gilet haute visibilité" />
        <Checkbox label="Aucun" />
      </Field>
    </div>
  ),
};
