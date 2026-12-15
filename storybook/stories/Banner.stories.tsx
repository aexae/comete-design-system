// Banner — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Banner } from "@aexae/comete-design-system/components";
import type { BannerAppearance } from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { Labeled } from "./_labeled";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

const LOREM = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Banner",
  component: Banner,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Message pleine largeur en haut de l’écran, qui concerne toute l’application : maintenance, quota, alerte système. Pas pour une section précise (SectionMessage) ni un retour après action (Snackbar).",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              doExample={{
                example: (
                  <Banner appearance="warning">Maintenance prévue ce soir de 22h à minuit.</Banner>
                ),
                caption: "Message global, pleine largeur, en haut de page.",
              }}
              dontExample={{
                example: (
                  <Banner appearance="information">
                    3 fichiers n&apos;ont pas pu être importés dans ce tableau.
                  </Banner>
                ),
                caption: "Ne pas l'utiliser pour un message limité à une section.",
              }}
              compare={{
                intro:
                  "La question à se poser : le message concerne-t-il toute l’application, une partie de l’écran, ou l’action que l’utilisateur vient de faire ?",
                components: ["Banner", "SectionMessage", "Snackbar"],
                rows: [
                  {
                    label: "Portée",
                    cells: [
                      "Toute l’application ou la page.",
                      "Une section, un formulaire, un groupe de champs.",
                      "L’action que l’utilisateur vient de faire.",
                    ],
                  },
                  {
                    label: "Origine",
                    cells: [
                      "Un état du système : maintenance, quota atteint, service indisponible.",
                      "L’état du contenu affiché : aide, données incomplètes, erreur de validation.",
                      "Une action de l’utilisateur : enregistrer, supprimer, envoyer.",
                    ],
                  },
                  {
                    label: "Emplacement",
                    cells: [
                      "En haut de l’écran, pleine largeur, avant le contenu.",
                      "Dans le flux, juste au-dessus du contenu concerné.",
                      "Flottant en bas de l’écran, au-dessus de la page.",
                    ],
                  },
                  {
                    label: "Durée",
                    cells: [
                      "Tant que la situation dure. L’application le retire quand elle est résolue.",
                      "Tant que le contenu concerné est affiché.",
                      "Quelques secondes. L’application le retire seule.",
                    ],
                  },
                  {
                    label: "Annonce",
                    cells: [
                      'Immédiate (`role="alert"`), elle interrompt le lecteur d’écran.',
                      "Aucune, le message se lit avec le contenu.",
                      'Polie (`role="status"`), à la fin de la lecture en cours.',
                    ],
                  },
                  {
                    label: "Exemple",
                    cells: [
                      "« Maintenance ce soir de 22 h à minuit. »",
                      "« 3 fichiers n’ont pas pu être importés. »",
                      "« Planning enregistré. »",
                    ],
                  },
                ],
              }}
              when={[
                "Un message qui concerne toute l’application, quel que soit l’écran : maintenance programmée, service indisponible, licence ou quota bientôt atteint.",
                "Une annonce produit importante (`announcement`) : nouvelle fonctionnalité, changement de comportement.",
                "Une situation qui dure tant qu’elle n’est pas résolue, et que l’utilisateur doit voir en arrivant sur n’importe quel écran.",
              ]}
              avoid={[
                "Un message lié à une section, un formulaire ou un champ → SectionMessage.",
                "Une confirmation ou un échec après une action de l’utilisateur → Snackbar.",
                "Une décision à prendre avant de continuer → ModalDialog.",
                "Une erreur de saisie sur un champ précis → Field.",
              ]}
              best={[
                "Un seul Banner à la fois, placé avant le contenu principal.",
                "Un message court, et au plus une action en bouton `link` (« Voir le détail », « Mettre à jour »).",
                "Choisir l’apparence selon la gravité : `critical` pour un service indisponible, `warning` pour un risque à venir, `information` pour un fait utile, `success` pour la fin d’une situation, `announcement` pour une nouveauté.",
                "Retirer le Banner dès que la situation est résolue : un Banner qui reste perd son effet.",
              ]}
              accessibility={[
                'Le Banner porte `role="alert"` : il est lu immédiatement, en interrompant le lecteur d’écran. Le réserver aux messages qui le justifient.',
                "Ne pas compter sur la couleur seule : le texte doit dire la gravité ou la nature du message.",
              ]}
            />
          }
        />
      ),
    },
    layout: "fullscreen",
    design: { type: "figma", url: figmaUrl("4559-5335") },
  },
  argTypes: {
    appearance: {
      control: "select",
      options: [
        "warning",
        "critical",
        "announcement",
        "success",
        "information",
      ] satisfies BannerAppearance[],
    },
    children: { control: "text" },
  },
  args: {
    appearance: "warning",
    children: LOREM,
  },
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof Banner>;

// -----------------------------------------------------------------------
// Stories

export const Default: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("4559-5188") } },
};

export const Warning: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("4559-5188") } },
  args: { appearance: "warning", children: LOREM },
};

export const Critical: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("4559-5336") } },
  args: { appearance: "critical", children: LOREM },
};

/** Nouveautés et mises à jour majeures (accent purple). */
export const Announcement: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("20735-6929") } },
  args: { appearance: "announcement", children: LOREM },
};

export const Success: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("20735-6917") } },
  args: { appearance: "success", children: LOREM },
};

export const Information: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("20735-6923") } },
  args: { appearance: "information", children: LOREM },
};

export const AllAppearances: Story = {
  name: "All appearances",
  parameters: { design: { type: "figma", url: figmaUrl("4559-5335") } },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {(["warning", "critical", "announcement", "success", "information"] as const).map(
        (appearance) => (
          <Labeled key={appearance} label={appearance} align="stretch">
            <Banner appearance={appearance}>{LOREM}</Banner>
          </Labeled>
        )
      )}
    </div>
  ),
};
