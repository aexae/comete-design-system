// Drawer — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  Drawer,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  DrawerProvider,
  Button,
  ButtonGroup,
  type DrawerPlacement,
  type DrawerSize,
  type DrawerMode,
} from "@aexae/comete-design-system/components";
import { within, userEvent, expect } from "storybook/test";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/Drawer.usage";
import usageSource from "./usage/Drawer.usage.tsx?raw";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Drawer",
  component: Drawer,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <DrawerProvider>
        <Story />
      </DrawerProvider>
    ),
  ],
  argTypes: {
    placement: {
      control: "select",
      options: ["right", "left", "bottom"] satisfies DrawerPlacement[],
    },
    size: {
      control: "select",
      options: ["narrow", "medium", "wide", "extended", "full", "auto"] satisfies DrawerSize[],
    },
    mode: {
      control: "select",
      options: ["overlay", "inline"] satisfies DrawerMode[],
    },
    isDismissable: { control: "boolean" },
    isKeyboardDismissDisabled: { control: "boolean" },
    swipeable: { control: "boolean" },
  },
  args: {
    placement: "right",
    size: "medium",
    isDismissable: true,
    isKeyboardDismissDisabled: false,
    swipeable: false,
  },
  parameters: {
    docs: {
      description: {
        component:
          "Panneau qui glisse depuis un bord, pour une tâche secondaire sans quitter la page : détails, filtres, édition. Pas pour une décision courte et bloquante (ModalDialog) ni un complément ancré (Popover).",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <GuidelinesFlat
              doExample={{
                example: (
                  <DrawerProvider>
                    <DrawerStory placement="right" />
                  </DrawerProvider>
                ),
                caption: "Tâche secondaire dans un panneau latéral, sans quitter la page.",
              }}
              dontExample={{
                example: (
                  <DrawerProvider>
                    <DrawerStory placement="right" />
                  </DrawerProvider>
                ),
                caption: "Ne pas l'utiliser pour une décision courte et bloquante.",
              }}
              when={[
                "Afficher un panneau latéral pour une tâche secondaire sans quitter le contexte (détails, filtres, édition).",
                "Contenu moyen, éventuellement empilé : un drawer peut en ouvrir un autre (fiche depuis une liste).",
                'Panneau de détail ou de filtres à côté d\'une liste (`mode="inline"`).',
              ]}
              avoid={[
                "Une décision courte et bloquante → ModalDialog.",
                "Un petit complément ancré à un déclencheur → Popover.",
                "Le contenu principal de la page, une tâche longue ou une création → une page dédiée.",
              ]}
              best={[
                "Structurer avec DrawerHeader, DrawerBody et DrawerFooter. À droite pour une tâche ou un détail, à gauche pour la navigation, en bas pour une feuille sur mobile.",
                "Une action de fermeture toujours visible. Largeur `medium` par défaut, `narrow` pour un détail court, `wide` pour deux colonnes. Sous tablet, le drawer latéral passe en pleine largeur.",
                "Formulaire en cours : `isDismissable={false}`, et la fermeture demande confirmation si la saisie n'est pas enregistrée.",
                "Second niveau dans le même panneau : bouton retour (`onBack`) plutôt qu'un nouveau drawer, sauf contexte distinct.",
              ]}
              accessibility={[
                "Focus déplacé dans le Drawer à l'ouverture, rendu au déclencheur à la fermeture ; Échap ferme.",
                "Un titre texte dans DrawerHeader nomme le panneau, le sous-titre le décrit. Sans titre texte, fournir `aria-label`.",
              ]}
            />
          }
        />
      ),
    },
    layout: "fullscreen",
    design: { type: "figma", url: figmaUrl("5088:14538") },
  },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof Drawer>;

// -----------------------------------------------------------------------
// Story helper

function DrawerStory({
  placement = "right",
  size = "medium",
  mode = "overlay",
  isDismissable = true,
  isKeyboardDismissDisabled = false,
  swipeable = false,
}: {
  placement?: DrawerPlacement;
  size?: DrawerSize | (string & {});
  mode?: DrawerMode;
  isDismissable?: boolean;
  isKeyboardDismissDisabled?: boolean;
  swipeable?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div style={{ padding: 24 }}>
      <Button onPress={() => setIsOpen(true)}>
        Ouvrir le drawer ({placement}, {size})
      </Button>
      <Drawer
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement={placement}
        size={size}
        mode={mode}
        isDismissable={isDismissable}
        isKeyboardDismissDisabled={isKeyboardDismissDisabled}
        swipeable={swipeable}
      >
        <DrawerHeader subtitle={`${placement}, ${size}`} onClose={() => setIsOpen(false)}>
          Drawer exemple
        </DrawerHeader>
        <DrawerBody>
          <p style={{ marginBottom: 16 }}>
            Placement : <strong>{placement}</strong> — Size : <strong>{size}</strong>
          </p>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
            exercitation ullamco laboris.
          </p>
          {Array.from({ length: 10 }, (_, i) => (
            <p key={i} style={{ marginTop: 12 }}>
              Paragraphe {i + 1} — contenu scrollable pour tester le body overflow.
            </p>
          ))}
        </DrawerBody>
        <DrawerFooter>
          <ButtonGroup aria-label="Actions" layout={placement === "bottom" ? "column" : "inline"}>
            <Button appearance="subtle" onPress={() => setIsOpen(false)}>
              Annuler
            </Button>
            <Button onPress={() => setIsOpen(false)}>Confirmer</Button>
          </ButtonGroup>
        </DrawerFooter>
      </Drawer>
    </div>
  );
}

// -----------------------------------------------------------------------
// Stories

/** Drawer par défaut (right, medium). */
export const Default: Story = {
  render: (args) => (
    <DrawerStory
      placement={args.placement}
      size={args.size}
      mode={args.mode}
      isDismissable={args.isDismissable}
      isKeyboardDismissDisabled={args.isKeyboardDismissDisabled}
      swipeable={args.swipeable}
    />
  ),
};

/** Les placements : droite (tâche, détail), gauche (navigation), bas (feuille). `top` est déprécié. */
export const Placements: Story = {
  name: "All placements",
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, padding: 24 }}>
      {(["right", "left", "bottom"] satisfies DrawerPlacement[]).map((p) => (
        <PlacementDemo key={p} placement={p} />
      ))}
    </div>
  ),
};

function PlacementDemo({ placement }: { placement: DrawerPlacement }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setIsOpen(true)}>{placement}</Button>
      <Drawer
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement={placement}
        size="narrow"
        aria-label={`Drawer ${placement}`}
      >
        <DrawerHeader onClose={() => setIsOpen(false)}>{placement}</DrawerHeader>
        <DrawerBody>
          <p>Drawer {placement}</p>
        </DrawerBody>
      </Drawer>
    </>
  );
}

/** Tous les presets de taille. */
export const Sizes: Story = {
  name: "Size presets",
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, padding: 24 }}>
      {(["narrow", "medium", "wide", "extended", "full", "auto"] satisfies DrawerSize[]).map(
        (s) => (
          <SizeDemo key={s} size={s} />
        )
      )}
    </div>
  ),
};

function SizeDemo({ size }: { size: DrawerSize }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setIsOpen(true)}>{size}</Button>
      <Drawer
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement="right"
        size={size}
        aria-label={`Drawer ${size}`}
      >
        <DrawerHeader onClose={() => setIsOpen(false)}>Size: {size}</DrawerHeader>
        <DrawerBody>
          <p>Ce drawer utilise la taille &quot;{size}&quot;.</p>
        </DrawerBody>
      </Drawer>
    </>
  );
}

/** Fullscreen. */
export const Fullscreen: Story = {
  args: { size: "full" },
  render: (args) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
      <div style={{ padding: 24 }}>
        <Button onPress={() => setIsOpen(true)}>Fullscreen</Button>
        <Drawer
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          size={args.size}
          placement={args.placement}
          swipeable={args.swipeable}
          aria-label="Drawer fullscreen"
        >
          <DrawerHeader onClose={() => setIsOpen(false)}>Fullscreen</DrawerHeader>
          <DrawerBody>
            <p>Ce drawer occupe 100% de l&apos;écran.</p>
          </DrawerBody>
        </Drawer>
      </div>
    );
  },
};

/** Structure complète : Header + Body + Footer. */
export const WithStructure: Story = {
  name: "With structure",
  args: { placement: "right", size: "wide" },
  render: (args) => <DrawerStory placement={args.placement} size={args.size} />,
};

/**
 * **Empilement.** Chaque drawer peut en ouvrir un autre (fiche d'agent depuis une liste, MCE).
 * Le drawer recouvert se retire et s'assombrit, un seul voile pour toute la pile.
 */
export const StackedOverlay: Story = {
  name: "Stacked (overlay)",
  render: (args) => {
    return (
      <div style={{ padding: 24 }}>
        <StackableDrawer
          depth={1}
          placement={args.placement ?? "right"}
          size={args.size ?? "medium"}
        />
      </div>
    );
  },
};

function StackableDrawer({
  depth,
  placement,
  size,
}: {
  depth: number;
  placement: DrawerPlacement;
  size: DrawerSize | (string & {});
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onPress={() => setIsOpen(true)}>
        {depth === 1 ? "Ouvrir le drawer" : `Empiler drawer ${depth}`}
      </Button>
      <Drawer
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement={placement}
        size={size}
        aria-label={`Drawer ${depth}`}
      >
        <DrawerHeader onClose={() => setIsOpen(false)}>Drawer {depth}</DrawerHeader>
        <DrawerBody>
          <p>Drawer de niveau {depth}.</p>
          <div style={{ marginTop: 16 }}>
            <StackableDrawer depth={depth + 1} placement={placement} size={size} />
          </div>
        </DrawerBody>
      </Drawer>
    </>
  );
}

/**
 * **Navigation interne.** Un second niveau s'ouvre dans le même panneau, avec un bouton retour
 * dans l'en-tête, plutôt qu'un nouveau drawer. Sous-titre et actions secondaires dans l'en-tête.
 */
export const DrillIn: Story = {
  name: "Drill-in (retour)",
  parameters: { controls: { disable: true } },
  render: function DrillInStory() {
    const [isOpen, setIsOpen] = useState(false);
    const [agent, setAgent] = useState<string | null>(null);
    const agents = ["Camille Martin", "Yanis Bernard", "Léa Petit"];
    return (
      <div style={{ padding: 24 }}>
        <Button onPress={() => setIsOpen(true)}>Ouvrir les agents</Button>
        <Drawer
          isOpen={isOpen}
          onOpenChange={(open) => {
            setIsOpen(open);
            if (!open) setAgent(null);
          }}
        >
          <DrawerHeader
            subtitle={agent ? "Site de Lyon" : `${agents.length} agents`}
            onBack={agent ? () => setAgent(null) : undefined}
            actions={
              <Button appearance="subtle" iconBefore="MoreVert" aria-label="Plus d'actions" />
            }
            onClose={() => setIsOpen(false)}
          >
            {agent ?? "Agents"}
          </DrawerHeader>
          <DrawerBody>
            {agent ? (
              <p>Fiche de {agent}.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {agents.map((a) => (
                  <Button key={a} appearance="subtle" onPress={() => setAgent(a)}>
                    {a}
                  </Button>
                ))}
              </div>
            )}
          </DrawerBody>
        </Drawer>
      </div>
    );
  },
};

/**
 * **Formulaire protégé.** `isDismissable={false}` et `isKeyboardDismissDisabled` : ni le clic
 * sur le voile ni Échap ne ferment. La fermeture passe par les boutons, qui peuvent demander
 * confirmation si la saisie n'est pas enregistrée.
 */
export const ProtectedForm: Story = {
  name: "Formulaire protégé",
  args: { isDismissable: false, isKeyboardDismissDisabled: true },
  render: (args) => (
    <DrawerStory
      isDismissable={args.isDismissable}
      isKeyboardDismissDisabled={args.isKeyboardDismissDisabled}
    />
  ),
};

/** Swipeable (mobile). */
export const Swipeable: Story = {
  args: { swipeable: true, placement: "bottom" },
  render: (args) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
      <div style={{ padding: 24 }}>
        <Button onPress={() => setIsOpen(true)}>Ouvrir (swipeable)</Button>
        <Drawer
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          placement={args.placement}
          size={args.size}
          swipeable={args.swipeable}
          aria-label="Drawer swipeable"
        >
          <DrawerHeader onClose={() => setIsOpen(false)}>Swipeable drawer</DrawerHeader>
          <DrawerBody>
            <p>Tirez la poignée vers le bas pour fermer. Réservé au drawer bottom.</p>
          </DrawerBody>
        </Drawer>
      </div>
    );
  },
};

/**
 * **Panneau inline.** `mode="inline"` (left/right) : le panneau
 * vit **dans le flux**, la liste se reflow à côté (elle n'est jamais recouverte),
 * sans voile ni piège à focus ; Échap ne le ferme pas. À comparer au Drawer
 * **modal** (dessous) : la même action recouvre la liste (voile + piège à focus).
 * C'est au consommateur de placer le panneau dans un conteneur flex, collé à son bord : ni
 * écart ni marge autour du panneau, qui prend la hauteur du conteneur.
 */
export const InlineRight: Story = {
  name: "Inline (right)",
  parameters: { controls: { disable: true } },
  render: function PersistentStory() {
    const [nonModalOpen, setNonModalOpen] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const List = () => (
      <ul
        style={{
          flex: 1,
          minWidth: 0,
          margin: 0,
          padding: "var(--space150) var(--space150) var(--space150) var(--space400)",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space100)",
        }}
      >
        {["Tour Nord", "Entrepôt B", "Site Est", "Galerie Comète", "Mairie de Merville"].map(
          (s) => (
            <li key={s}>{s}</li>
          )
        )}
      </ul>
    );
    // Le panneau inline est collé au bord du conteneur : ni écart ni marge autour, sinon
    // l'espace apparaît et disparaît d'un coup avec lui.
    const frame = {
      display: "flex",
      marginTop: "var(--space150)",
      alignItems: "stretch",
      border: "1px dashed var(--border-neutral-subtlest)",
      overflow: "hidden",
      minHeight: 160,
    } as const;
    return (
      <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 32 }}>
        <div>
          <p style={{ marginBottom: "var(--space100)", fontWeight: 600 }}>
            Inline : la liste se reflow à côté
          </p>
          <Button
            onPress={() => setNonModalOpen((o) => !o)}
            aria-expanded={nonModalOpen}
            aria-controls="persistent-panel"
          >
            {nonModalOpen ? "Replier le panneau" : "Déplier le panneau"}
          </Button>
          <div style={frame}>
            <List />
            <Drawer
              isOpen={nonModalOpen}
              onOpenChange={setNonModalOpen}
              mode="inline"
              placement="right"
              size="narrow"
              id="persistent-panel"
            >
              <DrawerHeader subtitle="Tour Nord" onClose={() => setNonModalOpen(false)}>
                Détails
              </DrawerHeader>
              <DrawerBody>
                <p>
                  Ce panneau occupe sa place : la liste se réduit à côté, elle n&apos;est jamais
                  recouverte. Échap ne le ferme pas.
                </p>
              </DrawerBody>
            </Drawer>
          </div>
        </div>

        <div>
          <p style={{ marginBottom: "var(--space100)", fontWeight: 600 }}>
            Overlay : recouvre la liste (voile et piège à focus)
          </p>
          <Button onPress={() => setModalOpen(true)}>Ouvrir en modal</Button>
          <div style={frame}>
            <List />
          </div>
          <Drawer
            isOpen={modalOpen}
            onOpenChange={setModalOpen}
            placement="right"
            size="narrow"
            aria-label="Panneau modal"
          >
            <DrawerHeader onClose={() => setModalOpen(false)}>Détails (modal)</DrawerHeader>
            <DrawerBody>
              <p>Voile, piège à focus, Échap et clic extérieur ferment.</p>
            </DrawerBody>
          </Drawer>
        </div>
      </div>
    );
  },
};

// Test : jouée par Vitest seulement, absente du menu et de la doc.
export const InlineRightTest: Story = {
  ...InlineRight,
  name: "Inline (right) (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("le panneau inline est une region nommée par son titre, sans voile", async () => {
      const panel = canvasElement.querySelector("#persistent-panel");
      await expect(panel).not.toBeNull();
      await expect((panel as HTMLElement).tagName).toBe("SECTION");
      await expect(canvas.getByRole("region", { name: "Détails" })).toBe(panel);
      // aucun voile (overlay) dans le document pour le panneau non modal
      await expect(
        document.body.querySelector('[class*="overlay"]:not([class*="overlayTransparent"])')
      ).toBeNull();
    });

    await step("Tab ne piège pas le focus dans le panneau", async () => {
      const closeBtn = canvas.getByRole("button", { name: "Fermer" });
      closeBtn.focus();
      await expect(closeBtn).toHaveFocus();
      // Plusieurs Tab finissent par sortir du panneau (pas de piège).
      const panel = canvasElement.querySelector("#persistent-panel") as HTMLElement;
      for (let i = 0; i < 6; i++) await userEvent.tab();
      await expect(panel.contains(document.activeElement)).toBe(false);
    });

    await step("Échap ne ferme pas le panneau persistant", async () => {
      await userEvent.keyboard("{Escape}");
      await expect(canvasElement.querySelector("#persistent-panel")).not.toBeNull();
    });
  },
};

/**
 * **Régression — body défilant, footer visible.** Contenu long + footer : le
 * `DrawerBody` défile **en interne** (grâce à `min-height: 0` sur le flex), le
 * footer ne se fait pas pousser hors du drawer. Bug antérieur à D13 touchant
 * tous les drawers modaux à contenu long.
 */
export const ScrollableBody: Story = {
  name: "Scrollable body (footer visible)",
  parameters: { controls: { disable: true } },
  render: () => (
    <Drawer
      isOpen
      onOpenChange={() => undefined}
      placement="right"
      size="wide"
      aria-label="Drawer défilant"
    >
      <DrawerHeader>Contenu long</DrawerHeader>
      <DrawerBody>
        {Array.from({ length: 60 }, (_, i) => (
          <p key={i}>Ligne {i + 1} — contenu qui déborde largement la hauteur du drawer.</p>
        ))}
      </DrawerBody>
      <DrawerFooter>
        <Button color="comete">Action visible</Button>
      </DrawerFooter>
    </Drawer>
  ),
  play: async () => {
    // Le drawer modal est portalisé dans document.body.
    const dialog = document.body.querySelector<HTMLElement>(
      '[role="dialog"][aria-label="Drawer défilant"]'
    );
    await expect(dialog).not.toBeNull();
    // Le corps est un `ScrollArea` : sa racine tient la place dans la colonne,
    // et c'est le viewport qu'elle contient qui défile.
    const body = dialog!.querySelector<HTMLElement>('[class*="body"]');
    const viewport = body?.querySelector<HTMLElement>('[class*="viewport"]');
    const footer = dialog!.querySelector<HTMLElement>('[class*="footer"]');
    await expect(body).not.toBeNull();
    await expect(viewport).not.toBeNull();
    await expect(footer).not.toBeNull();

    // Le fix : le body flex peut se comprimer sous son contenu.
    await expect(getComputedStyle(body!).minHeight).toBe("0px");
    // …mais NE s'effondre PAS à 0 (base `auto`, pas `0`) — il occupe l'essentiel
    // de la hauteur du drawer.
    await expect(body!.clientHeight).toBeGreaterThan(150);
    // → il défile en interne (contenu plus haut que la zone visible)…
    await expect(viewport!.scrollHeight).toBeGreaterThan(viewport!.clientHeight);
    // …sans voler de couloir au contenu : l'ascenseur est rendu, il flotte.
    await expect(viewport!.offsetWidth - viewport!.clientWidth).toBe(0);
    // …et le footer reste dans les limites du drawer (pas poussé dehors).
    const dRect = dialog!.getBoundingClientRect();
    const fRect = footer!.getBoundingClientRect();
    await expect(Math.round(fRect.bottom)).toBeLessThanOrEqual(Math.round(dRect.bottom) + 1);
  },
};
