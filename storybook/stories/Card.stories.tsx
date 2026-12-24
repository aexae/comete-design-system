// Card — stories Storybook
import type React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CardDrag, CardAppearance, CardColor } from "@aexae/comete-design-system/components";
import {
  Button,
  Card,
  CardGroup,
  Stack,
  Heading,
  Text,
  Icon,
  Tag,
  Cluster,
  Divider,
  MonthPicker,
  Skeleton,
} from "@aexae/comete-design-system/components";
import { expect, fn, userEvent, within } from "storybook/test";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/Card.usage";
import usageSource from "./usage/Card.usage.tsx?raw";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Constants

const ALL_COLORS: CardColor[] = [
  "neutral",
  "comete",
  "success",
  "warning",
  "critical",
  "information",
  "accentPurple",
  "accentTeal",
  "accentTurquoise",
  "accentMagenta",
  "accentBlueGrey",
  "brand",
];
const COLORED_APPEARANCES: Exclude<CardAppearance, "raised">[] = ["outlined", "subtle", "bold"];
const ALL_APPEARANCES: CardAppearance[] = ["outlined", "raised", "subtle", "bold"];

// -----------------------------------------------------------------------
// Helpers

function CC({ children }: { children: React.ReactNode }) {
  return <div style={{ padding: "var(--space200)", minWidth: 180 }}>{children}</div>;
}

function Body({ title, description }: { title: string; description: string }) {
  return (
    <CC>
      <Stack gap="075">
        <Heading size="xsmall" as="span">
          {title}
        </Heading>
        <Text size="small" as="span" color="subtlest">
          {description}
        </Text>
      </Stack>
    </CC>
  );
}

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Card",
  component: Card,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Card regroupe un contenu lié dans un bloc délimité, comme un résumé, un aperçu ou une tuile.\n\nPour une suite d’éléments homogènes, utiliser List. Pour un message de statut, utiliser SectionMessage.\n\nUne carte neutre est une surface (`outlined`, `raised`), une carte colorée classe ou distingue un contenu (`subtle`, `bold`). Toutes ont un fond opaque et réagissent au survol et à l'appui par ce fond. Une carte est soit statique, soit actionnable en entier (`href` ou `onPress`), soit sélectionnable dans un `CardGroup`, soit déplaçable par sa poignée.",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <GuidelinesFlat
              doExample={{
                example: (
                  <Card appearance="raised" href="#">
                    <Body title="Rapport mensuel" description="Généré le 3 mars" />
                  </Card>
                ),
                caption: "Une carte actionnable a une seule cible : la carte entière.",
              }}
              dontExample={{
                example: (
                  <Card appearance="outlined">
                    <div style={{ padding: "var(--space200)", maxWidth: 220 }}>
                      <Card appearance="outlined">
                        <div style={{ padding: "var(--space200)" }}>
                          <Text size="small" as="span">
                            Carte imbriquée
                          </Text>
                        </div>
                      </Card>
                    </div>
                  </Card>
                ),
                caption: "Ne pas imbriquer des cartes.",
              }}
              when={[
                "Regrouper un contenu lié et ses actions dans un conteneur autonome (résumé, aperçu, tuile).",
                "Rendre un bloc entier cliquable (`href` pour naviguer, `onPress` pour agir).",
                "Proposer un choix parmi des options riches (`CardGroup`, choix unique ou multiple).",
                "Réordonner des éléments (`drag`, poignée utilisable au clavier).",
              ]}
              avoid={[
                "Une liste d'éléments homogènes → List.",
                "De la mise en page générale → Grid/Stack.",
                "Un message de statut → Banner ou SectionMessage. La couleur d'une carte classe un contenu, elle n'annonce pas un état.",
              ]}
              best={[
                "`outlined` par défaut pour regrouper, `raised` pour une tuile cliquable neutre, `subtle` et `bold` pour classer ou distinguer un contenu.",
                "Sur une carte `bold`, textes, icônes et séparateurs neutres prennent une seule couleur : hiérarchiser par la taille et la graisse.",
                "Sur une carte `bold`, un contrôle porte son propre fond (`Button` `contained`, `Tag`). Un bouton `outlined`, `subtle`, `link` ou `inverted` n'y est pas lisible dans les deux thèmes.",
                "Pendant le chargement, passer un `skeleton` à la forme du contenu pour que la carte garde sa taille.",
                "Dans un `CardGroup`, laisser libre le coin de la carte où s'affiche la case ou le bouton radio.",
                "Aplatir la hiérarchie : ne pas imbriquer de cartes.",
              ]}
              accessibility={[
                "Carte actionnable : le lien ou le bouton couvre la carte sans envelopper le contenu, qui garde ses titres et ses listes. Il prend le nom du premier titre, ou celui donné par `aria-label` ou `aria-labelledby`.",
                "Une action secondaire (menu, favori) reste utilisable dans une carte actionnable. Le texte n'y est pas sélectionnable à la souris.",
                "Carte sélectionnable : boutons radio (flèches) ou cases à cocher (Espace). L'état se lit sur la case ou le bouton radio du coin, pas sur la seule couleur du contour. Aucun élément interactif à l'intérieur.",
                "Carte désactivée : plus rien ne s'active, au pointeur comme au clavier. Son contenu reste lisible et atteignable par Tab.",
                "Libellés `dragLabel` et `loadingLabel` à traduire dans une application qui n'est pas en français.",
                "Carte déplaçable : la poignée se prend au clavier (Enter), le dépôt se fait sur les zones `useDrop` de l'application.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("5467:27892") },
  },
  argTypes: {
    appearance: { control: "select", options: ALL_APPEARANCES },
    color: { control: "select", options: ALL_COLORS },
    drag: { control: "select", options: ["none", "top", "left"] satisfies CardDrag[] },
    href: { control: "text" },
    className: { control: "text" },
    onPress: { action: "onPress" },
    onDrag: { action: "onDrag" },
    onDragEnd: { action: "onDragEnd" },
    isDisabled: { control: "boolean" },
    isLoading: { control: "boolean" },
    dragLabel: { control: "text" },
    loadingLabel: { control: "text" },
    skeleton: { control: false },
  },
  args: {
    appearance: "outlined",
    color: "neutral",
    drag: "none",
    children: <Body title="Titre de la carte" description="Description secondaire" />,
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof Card>;

// -----------------------------------------------------------------------
// Apparences

/** Carte outlined statique : contour sur la surface opaque de la page. */
export const Default: Story = {};

/** Carte raised : surface surélevée neutre, ombre légère. Elle n'accepte pas de `color`. */
export const Raised: Story = {
  args: { appearance: "raised" },
};

/** Carte subtle : fond discret de la couleur, contour discret. */
export const Subtle: Story = {
  args: { appearance: "subtle", color: "success" },
};

/** Carte bold : fond appuyé, textes et icônes neutres dans une seule couleur lisible. */
export const Bold: Story = {
  args: { appearance: "bold", color: "comete" },
};

// -----------------------------------------------------------------------
// Interaction

/**
 * Carte-lien : un lien (`href`) couvre la carte sans envelopper son contenu. Il prend le nom
 * du premier titre de la carte.
 */
export const Link: Story = {
  args: { appearance: "raised", href: "#rapport" },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link");
    await expect(link).toHaveAttribute("href", "#rapport");
  },
};

/** Carte-bouton : survol et appui par le fond, anneau de focus qui suit l'arrondi. */
export const Actionable: Story = {
  args: { appearance: "raised", onPress: fn() },
};

// Test : jouée par Vitest seulement, absente du menu et de la doc.
export const ActionableTest: Story = {
  ...Actionable,
  name: "Actionable (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({
    canvasElement,
    args,
  }: {
    canvasElement: HTMLElement;
    args: { onPress?: () => void };
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button"));
    await expect(args.onPress).toHaveBeenCalledOnce();
  },
};

/**
 * Vérifie l'activation au clavier (Enter). Jouée par Vitest seulement, absente du menu et de
 * la doc.
 */
export const KeyboardNavigation: Story = {
  name: "Keyboard navigation",
  tags: ["!dev", "!autodocs"],
  args: { onPress: fn() },
  play: async ({
    canvasElement,
    args,
  }: {
    canvasElement: HTMLElement;
    args: { onPress?: () => void };
  }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button").focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onPress).toHaveBeenCalledOnce();
  },
};

/**
 * Action secondaire dans une carte actionnable : le bouton reste utilisable, le reste de la
 * carte déclenche l'action principale.
 */
export const SecondaryAction: Story = {
  name: "Secondary action",
  args: { appearance: "raised", onPress: fn() },
  render: (args: React.ComponentProps<typeof Card>) => (
    <Card {...args}>
      <CC>
        <Cluster justify="between" align="center" gap="200">
          <Stack gap="075">
            <Heading size="xsmall" as="h3">
              Rapport mensuel
            </Heading>
            <Text size="small" as="span" color="subtlest">
              Généré le 3 mars
            </Text>
          </Stack>
          <Button appearance="subtle" iconBefore="MoreVert" aria-label="Plus d'actions" />
        </Cluster>
      </CC>
    </Card>
  ),
};

// Test : jouée par Vitest seulement, absente du menu et de la doc.
export const SecondaryActionTest: Story = {
  ...SecondaryAction,
  name: "Secondary action (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({
    canvasElement,
    args,
  }: {
    canvasElement: HTMLElement;
    args: { onPress?: () => void };
  }) => {
    const canvas = within(canvasElement);
    // L'action principale porte le nom du titre, pas tout le texte de la carte.
    const main = canvas.getByRole("button", { name: "Rapport mensuel" });
    await expect(canvas.getByRole("heading", { name: "Rapport mensuel" })).toBeInTheDocument();
    // Le bouton secondaire reçoit le clic, pas la carte.
    await userEvent.click(canvas.getByRole("button", { name: "Plus d'actions" }));
    await expect(args.onPress).not.toHaveBeenCalled();
    // Le texte de la carte laisse passer le pointeur : dessous, c'est l'action principale.
    const text = canvas.getByText("Généré le 3 mars").getBoundingClientRect();
    await expect(
      document.elementFromPoint(text.left + text.width / 2, text.top + text.height / 2)
    ).toBe(main);
    await userEvent.click(main);
    await expect(args.onPress).toHaveBeenCalledOnce();
    // L'anneau de focus est dessiné sur l'action, à l'arrondi de la carte.
    main.focus();
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}{Tab}");
    await expect(getComputedStyle(main).borderTopLeftRadius).toBe(
      getComputedStyle(main.parentElement as HTMLElement).borderTopLeftRadius
    );
  },
};

/**
 * Choix unique : chaque carte est un bouton radio. Flèches pour naviguer. Le bouton radio du
 * coin montre l'état, en plus du contour.
 */
export const SelectableSingle: Story = {
  name: "Selectable (single)",
  render: () => (
    <CardGroup
      selectionMode="single"
      aria-label="Formule"
      defaultValue="pro"
      style={{ flexDirection: "row" }}
    >
      <Card value="essentiel" appearance="raised">
        <Body title="Essentiel" description="Planning et pointage" />
      </Card>
      <Card value="pro" appearance="raised">
        <Body title="Pro" description="Facturation incluse" />
      </Card>
      <Card value="entreprise" appearance="raised">
        <Body title="Entreprise" description="Multi-agences" />
      </Card>
    </CardGroup>
  ),
};

// Test : jouée par Vitest seulement, absente du menu et de la doc.
export const SelectableSingleTest: Story = {
  ...SelectableSingle,
  name: "Selectable (single) (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Entreprise"));
    await expect(canvas.getByRole("radio", { name: /Entreprise/ })).toBeChecked();
  },
};

/**
 * Choix multiple : chaque carte est une case à cocher. Espace pour cocher. La case du coin
 * montre l'état, en plus du contour.
 */
export const SelectableMultiple: Story = {
  name: "Selectable (multiple)",
  render: () => (
    <CardGroup
      selectionMode="multiple"
      aria-label="Modules"
      defaultValue={["planning"]}
      style={{ flexDirection: "row" }}
    >
      <Card value="planning">
        <Body title="Planning" description="Inclus" />
      </Card>
      <Card value="paie">
        <Body title="Paie" description="Export mensuel" />
      </Card>
      <Card value="bi">
        <Body title="Comète BI" description="Tableaux de bord" />
      </Card>
    </CardGroup>
  ),
};

/** Carte désactivée : couleurs conservées, carte estompée par opacité. */
export const Disabled: Story = {
  args: { isDisabled: true, onPress: fn() },
};

/**
 * Carte statique désactivée : les contrôles qu'elle contient ne s'activent plus, ni au
 * pointeur ni au clavier. Ils restent atteignables par Tab et lisibles.
 */
export const DisabledStatic: Story = {
  name: "Disabled (static)",
  render: () => (
    <Card isDisabled aria-label="Formule Entreprise, indisponible">
      <CC>
        <Stack gap="150">
          <Heading size="xsmall" as="h3">
            Entreprise
          </Heading>
          <Button data-testid="choisir">Choisir</Button>
        </Stack>
      </CC>
    </Card>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group")).toHaveAttribute("aria-disabled", "true");
    await expect(getComputedStyle(canvas.getByRole("group")).pointerEvents).toBe("none");
  },
};

/** Poignée de glissement en haut. La poignée se prend aussi au clavier (Enter). */
export const DragTop: Story = {
  name: "Drag top",
  args: { drag: "top", appearance: "raised", onDrag: fn(), onDragEnd: fn() },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: /Déplacer la carte/ })).toHaveAttribute(
      "tabindex",
      "0"
    );
  },
};

/** Poignée de glissement à gauche. */
export const DragLeft: Story = {
  name: "Drag left",
  args: { drag: "left", appearance: "raised", onDrag: fn(), onDragEnd: fn() },
};

/**
 * État de **chargement** (`isLoading`) : le contenu est remplacé par des squelettes, la
 * carte n'est ni actionnable ni déplaçable et porte `aria-busy`.
 */
export const Loading: Story = {
  args: { isLoading: true },
  // REASON: le squelette par défaut se dimensionne en pourcentage de la carte. Sans largeur
  // donnée par le contexte (grille, colonne), la carte se réduit à ses marges.
  decorators: [
    (StoryFn) => (
      <div style={{ width: 280 }}>
        <StoryFn />
      </div>
    ),
  ],
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const status = within(canvasElement).getByRole("status");
    const bars = Array.from(status.children) as HTMLElement[];
    await expect(bars).toHaveLength(3);
    for (const bar of bars) {
      await expect(bar.getBoundingClientRect().width).toBeGreaterThan(40);
    }
  },
};

/**
 * Squelette sur mesure (`skeleton`) : il reprend la forme du contenu attendu, la carte garde
 * sa taille à l'arrivée des données.
 */
export const LoadingCustomSkeleton: Story = {
  name: "Loading (custom skeleton)",
  args: {
    isLoading: true,
    skeleton: (
      <CC>
        <Cluster gap="150" align="center">
          <Skeleton shape="circle" height={40} decorative />
          <Stack gap="075">
            <Skeleton width={120} height={16} decorative />
            <Skeleton width={80} height={12} decorative />
          </Stack>
        </Cluster>
      </CC>
    ),
  },
};

// -----------------------------------------------------------------------
// Composition réaliste

/**
 * Carte statique avec ses actions, et carte `bold` : textes et icônes y prennent une seule
 * couleur, et le bouton porte son propre fond (`contained`), lisible dans les deux thèmes.
 */
export const RichContent: Story = {
  name: "Rich content",
  render: () => (
    <Cluster gap="200" align="start">
      <Card appearance="outlined">
        <CC>
          <Stack gap="150">
            <Cluster justify="between" align="center">
              <Heading size="xsmall" as="span">
                Carrefour Market
              </Heading>
              <Tag label="Actif" color="success" />
            </Cluster>
            <Text size="small" as="span" color="subtlest">
              Vindémia Distribution
            </Text>
            <Divider />
            <Stack direction="row" gap="075" align="center">
              <Icon icon="LocationOn" color="subtlest" />
              <Text size="small" as="span" color="subtlest">
                Ile de France
              </Text>
            </Stack>
            <Cluster gap="100">
              <Button appearance="outlined">Modifier</Button>
              <Button>Voir le site</Button>
            </Cluster>
          </Stack>
        </CC>
      </Card>

      <Card appearance="bold" color="comete">
        <CC>
          <Stack gap="100" align="center">
            <Icon icon="Star" />
            <Heading size="small" as="span">
              Upgrade
            </Heading>
            <Text size="small" as="span">
              Passez au plan Pro
            </Text>
            <Button>Découvrir</Button>
          </Stack>
        </CC>
      </Card>
    </Cluster>
  ),
};

// -----------------------------------------------------------------------
// Couleurs × apparences

/** Toutes les couleurs pour chaque apparence colorée, et la carte raised. */
export const AllColors: Story = {
  name: "All colors",
  render: () => (
    <Stack gap="400">
      {COLORED_APPEARANCES.map((a) => (
        <Stack key={a} gap="200">
          <Text size="small" weight="medium" as="span" color="subtlest">
            appearance=&quot;{a}&quot;
          </Text>
          <Cluster gap="150">
            {ALL_COLORS.map((c) => (
              <Card key={`${a}-${c}`} appearance={a} color={c}>
                <Body title={c} description={a} />
              </Card>
            ))}
          </Cluster>
        </Stack>
      ))}
      <Stack gap="200">
        <Text size="small" weight="medium" as="span" color="subtlest">
          appearance=&quot;raised&quot;
        </Text>
        <Card appearance="raised">
          <Body title="raised" description="neutre" />
        </Card>
      </Stack>
    </Stack>
  ),
};

// -----------------------------------------------------------------------
// États

/** États par apparence : statique, actionnable, sélectionnée, désactivée. */
export const AllStates: Story = {
  render: () => (
    <Stack gap="400">
      {ALL_APPEARANCES.map((a) => (
        <Stack key={a} gap="150">
          <Text size="small" weight="medium" as="span" color="subtlest">
            appearance=&quot;{a}&quot;
          </Text>
          <Cluster gap="150" align="start">
            <Card appearance={a}>
              <Body title="Statique" description={a} />
            </Card>
            <Card appearance={a} onPress={() => {}}>
              <Body title="Actionnable" description={a} />
            </Card>
            <CardGroup selectionMode="multiple" aria-label={`Sélection ${a}`} defaultValue={["s"]}>
              <Card appearance={a} value="s">
                <Body title="Sélectionnée" description={a} />
              </Card>
            </CardGroup>
            <Card appearance={a} onPress={() => {}} isDisabled>
              <Body title="Désactivée" description={a} />
            </Card>
          </Cluster>
        </Stack>
      ))}
    </Stack>
  ),
};

/** Bandeau pleine largeur : le fond s'arrête à l'arrondi de la carte, il ne dépasse pas du coin. */
export const ClippedContent: Story = {
  render: () => (
    <Card appearance="outlined">
      <div
        data-testid="bandeau"
        style={{
          padding: "var(--space150) var(--space200)",
          background: "var(--background-neutral-subtlest-default)",
        }}
      >
        <Text weight="medium">Bandeau pleine largeur</Text>
      </div>
      <Body title="Contenu rogné" description="Aucun enfant ne dépasse de l'arrondi." />
    </Card>
  ),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const band = within(canvasElement).getByTestId("bandeau");
    const layer = band.parentElement as HTMLElement;
    const card = layer.parentElement as HTMLElement;
    // Seule la couche de contenu rogne, la carte ne coupe rien.
    const computed = getComputedStyle(layer);
    void expect(["clip", "hidden"]).toContain(computed.overflowX);
    void expect(parseFloat(computed.borderTopLeftRadius)).toBeGreaterThan(0);
    void expect(getComputedStyle(card).overflowX).toBe("visible");

    // REASON: WebKit rogne bien le coin à l'affichage, mais son pointage ignore l'arrondi
    // d'un rognage. Le contrôle par pointage ne vaut que pour les autres moteurs.
    const isWebKit = /AppleWebKit/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);
    if (isWebKit) return;
    const box = card.getBoundingClientRect();
    // Dans le coin, hors de l'arrondi : le bandeau n'y est plus peint.
    const atCorner = document.elementFromPoint(box.left + 1.5, box.top + 1.5);
    void expect(band.contains(atCorner)).toBe(false);
    // Un peu plus loin sur le bord, il l'est bien.
    const inside = document.elementFromPoint(box.left + box.width / 2, box.top + 6);
    void expect(band.contains(inside)).toBe(true);
  },
};

/**
 * Décoration : un élément qui doit dépasser de la carte passe par `decoration`. Il est rendu
 * hors de la couche rognée et se positionne lui-même par rapport à la carte.
 */
export const Decoration: Story = {
  render: () => (
    <div style={{ padding: "var(--space200)" }}>
      <Card
        appearance="outlined"
        decoration={
          <span
            data-testid="pastille"
            style={{
              position: "absolute",
              top: "calc(-1 * var(--space100))",
              right: "calc(-1 * var(--space100))",
            }}
          >
            <Tag label="Nouveau" color="information" />
          </span>
        }
      >
        <Body title="Carte décorée" description="La pastille chevauche le coin sans être coupée." />
      </Card>
    </div>
  ),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const pill = within(canvasElement).getByTestId("pastille");
    const card = pill.closest("[class*='card']");
    if (!card) throw new Error("Carte introuvable.");
    const cardBox = card.getBoundingClientRect();
    const pillBox = pill.getBoundingClientRect();
    // La pastille dépasse du haut et de la droite de la carte.
    void expect(pillBox.top).toBeLessThan(cardBox.top);
    void expect(pillBox.right).toBeGreaterThan(cardBox.right);
    // Sa partie hors de la carte est bien peinte.
    const outside = document.elementFromPoint(
      pillBox.left + pillBox.width / 2,
      (pillBox.top + cardBox.top) / 2
    );
    void expect(pill.contains(outside)).toBe(true);
  },
};

/** Sélecteur en mode saisie dans une carte : son calendrier sort de la carte sans être rogné. */
export const WithPicker: Story = {
  render: () => (
    <Card appearance="outlined">
      <div style={{ padding: "var(--space200)" }}>
        <MonthPicker aria-label="Période" />
      </div>
    </Card>
  ),
};

export const WithPickerTest: Story = {
  ...WithPicker,
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("textbox", { name: "Mois" }));
    const panel = canvasElement.querySelector<HTMLElement>("[data-top-layer]");
    if (!panel) throw new Error("Le calendrier n'est pas passé dans la couche supérieure.");
    await expect(panel.matches(":popover-open")).toBe(true);

    const card = canvasElement.querySelector<HTMLElement>("[class*='card']");
    if (!card) throw new Error("Carte introuvable.");
    const cardBox = card.getBoundingClientRect();
    const panelBox = panel.getBoundingClientRect();
    // Le calendrier dépasse le bas de la carte, et il y est bien peint.
    await expect(panelBox.bottom).toBeGreaterThan(cardBox.bottom);
    const below = document.elementFromPoint(
      panelBox.left + panelBox.width / 2,
      Math.min(panelBox.bottom, window.innerHeight) - 4
    );
    await expect(panel.contains(below)).toBe(true);
    // Il reste collé sous le champ, à l'épaisseur de bordure près.
    const field = canvas.getByRole("textbox", { name: "Mois" }).closest("[class*='root']");
    if (!field) throw new Error("Champ introuvable.");
    const fieldBox = field.getBoundingClientRect();
    await expect(Math.abs(panelBox.left - fieldBox.left)).toBeLessThanOrEqual(4);
    await expect(panelBox.top).toBeGreaterThanOrEqual(fieldBox.bottom - 4);
    await expect(panelBox.top - fieldBox.bottom).toBeLessThanOrEqual(12);

    await userEvent.keyboard("{Escape}");
  },
};
