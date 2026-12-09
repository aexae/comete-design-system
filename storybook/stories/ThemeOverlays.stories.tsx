// Thème de bloc et calques flottants — matrice de tests en navigateur
import {
  Button,
  DatePicker,
  ModalDialog,
  MonthPicker,
  Popup,
  Theme,
  TimePicker,
  WeekPicker,
  YearPicker,
} from "@aexae/comete-design-system/components";
import { BrandProvider } from "@aexae/comete-design-system/providers";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { OVERLAY_CASES, type OverlayCase } from "./_overlayRegistry";

type Mode = "light" | "dark";

const BLOCK_STYLE: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "var(--space200)",
  alignItems: "center",
  justifyContent: "center",
  maxWidth: 720,
  padding: "var(--space300)",
  borderRadius: "var(--radius200)",
};

/** Bloc thémé qui rend tous les calques du registre, chacun dans son enveloppe repérable. */
function Block({
  mode,
  id = "scope",
  children,
}: {
  mode: Mode;
  id?: string;
  children?: ReactNode;
}): ReactElement {
  return (
    <Theme mode={mode} style={BLOCK_STYLE} data-testid={`${id}-block`}>
      {children ??
        OVERLAY_CASES.map((overlayCase) => (
          <div key={overlayCase.component} data-testid={`case-${overlayCase.component}`}>
            {overlayCase.render()}
          </div>
        ))}
    </Theme>
  );
}

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Foundation/Thème sur un bloc/Calques",
  component: Theme,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Matrice de contrôle : chaque calque flottant du design system est ouvert depuis un bloc dont le thème diffère de celui de la page, et doit en reprendre le thème. Les calques viennent du registre `_overlayRegistry.tsx`. Un composant qui ouvre un calque sans y figurer fait échouer les tests. Chaque situation a sa story de test, jouée dans Chromium, WebKit et Firefox par Vitest et absente du menu : les stories visibles gardent leurs calques fermés.",
      },
    },
  },
} satisfies Meta<typeof Theme>;

export default meta;
type Story = StoryObj<typeof meta>;

// -----------------------------------------------------------------------
// Outils de test

const token = (element: Element, name: string): string =>
  getComputedStyle(element).getPropertyValue(name).trim();

/** Tokens comparés entre le bloc et le calque : deux sémantiques, un composant, un de mécanique. */
const COMPARED_TOKENS = [
  "--surface-overlay-default",
  "--text-neutral-boldest-default",
  "--illustration-backdrop-color-surface",
  "--background-scrollbar-default",
];

const themedElements = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>("[data-theme]"),
];

/**
 * Ouvre un calque du registre et renvoie les éléments thémés apparus hors de `outside`.
 * Un calque est rendu hors du bloc : c'est un nouvel élément thémé du document.
 */
async function openCase(
  canvasElement: HTMLElement,
  overlayCase: OverlayCase,
  outside: HTMLElement
): Promise<HTMLElement[]> {
  const before = new Set(themedElements());
  const expected = overlayCase.overlays ?? 1;

  await overlayCase.open(within(canvasElement).getByTestId(`case-${overlayCase.component}`));

  return waitFor(() => {
    const added = themedElements().filter(
      (element) => !before.has(element) && !outside.contains(element)
    );
    if (added.length < expected) {
      throw new Error(
        `${overlayCase.component} : ${added.length} calque thémé ouvert, ${expected} attendu`
      );
    }
    return added;
  });
}

/**
 * Ferme les calques au clavier et attend leur sortie du document.
 *
 * WebKit ne donne pas le focus à un bouton cliqué : selon le moteur, le focus peut être resté
 * hors du calque, et Échap ne l'atteindrait pas. On l'y place avant d'appuyer. Un calque
 * imbriqué (sous-menu) demande un appui par niveau. Le délai couvre l'animation de sortie.
 */
async function closeOverlays(overlays: HTMLElement[]): Promise<void> {
  for (let attempt = 0; attempt < overlays.length + 2; attempt++) {
    const open = overlays.filter((overlay) => overlay.isConnected);
    const last = open[open.length - 1];
    if (!last) return;
    if (!open.some((overlay) => overlay.contains(document.activeElement))) {
      const target =
        last.querySelector<HTMLElement>('[role="dialog"], [role="listbox"], [role="menu"]') ?? last;
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus();
    }
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(last.isConnected).toBe(false), { timeout: 5000 });
  }
  await expect(overlays.filter((overlay) => overlay.isConnected)).toEqual([]);
}

/** Le calque reprend le thème du bloc : attribut, tokens, couleur du texte et color-scheme. */
async function expectSameTheme(
  overlay: HTMLElement,
  block: HTMLElement,
  mode: Mode,
  other: Element
): Promise<void> {
  await expect(overlay).toHaveAttribute("data-theme", mode);
  for (const name of COMPARED_TOKENS) {
    await expect(token(overlay, name)).toBe(token(block, name));
    await expect(token(overlay, name)).not.toBe(token(other, name));
  }
  await expect(getComputedStyle(overlay).color).toBe(getComputedStyle(block).color);
  await expect(getComputedStyle(overlay).colorScheme).toBe(mode);
}

/**
 * Joue tous les calques du registre depuis le bloc `scope`. `other` est ce dont le calque
 * doit se distinguer : la page, ou le bloc englobant d'un autre thème.
 */
async function playRegistry(
  canvasElement: HTMLElement,
  mode: Mode,
  other: (canvasElement: HTMLElement) => Element,
  extra?: (overlay: HTMLElement, block: HTMLElement) => Promise<void>
): Promise<void> {
  const canvas = within(canvasElement);
  const block = canvas.getByTestId("scope-block");
  const outside = canvas.queryByTestId("outer-block") ?? block;

  for (const overlayCase of OVERLAY_CASES) {
    const overlays = await openCase(canvasElement, overlayCase, outside);
    for (const overlay of overlays) {
      await expectSameTheme(overlay, block, mode, other(canvasElement));
      await extra?.(overlay, block);
    }
    await closeOverlays(overlays);
  }
}

// -----------------------------------------------------------------------
// Les quatre situations, jouées sur tout le registre

export const DarkBlockInLightPage: Story = {
  name: "Bloc sombre, page claire",
  args: { mode: "dark" },
  globals: { theme: "light" },
  render: () => <Block mode="dark" />,
};

export const DarkBlockInLightPageTest: Story = {
  ...DarkBlockInLightPage,
  name: "Bloc sombre, page claire (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement }) => {
    await playRegistry(canvasElement, "dark", () => document.documentElement);
  },
};

export const LightBlockInDarkPage: Story = {
  name: "Bloc clair, page sombre",
  args: { mode: "light" },
  globals: { theme: "dark" },
  render: () => <Block mode="light" />,
};

export const LightBlockInDarkPageTest: Story = {
  ...LightBlockInDarkPage,
  name: "Bloc clair, page sombre (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement }) => {
    await playRegistry(canvasElement, "light", () => document.documentElement);
  },
};

export const NestedBlock: Story = {
  name: "Bloc clair dans un bloc sombre",
  args: { mode: "light" },
  globals: { theme: "light" },
  render: () => (
    <Block mode="dark" id="outer">
      <Block mode="light" />
    </Block>
  ),
};

export const NestedBlockTest: Story = {
  ...NestedBlock,
  name: "Bloc clair dans un bloc sombre (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement }) => {
    // Le calque suit le bloc le plus proche (clair), pas l'ancêtre sombre.
    await playRegistry(canvasElement, "light", (root) => within(root).getByTestId("outer-block"));
  },
};

// REASON: `bold` part du même palier (700) dans les deux thèmes. `boldest` (800 en clair,
// 200 en sombre) distingue le bloc clair de la page sombre.
const BRAND_TOKEN = "--background-brand-boldest-default";

export const BrandedBlock: Story = {
  name: "Marque et bloc clair, page sombre",
  args: { mode: "light" },
  globals: { theme: "dark" },
  render: () => (
    <BrandProvider seed="#ff6a00" name="acme">
      <div data-testid="page-brand" style={{ marginBottom: "var(--space200)" }}>
        <Button>Marque, thème de la page</Button>
      </div>
      <Block mode="light" />
    </BrandProvider>
  ),
};

export const BrandedBlockTest: Story = {
  ...BrandedBlock,
  name: "Marque et bloc clair, page sombre (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement }) => {
    const page = within(canvasElement).getByTestId("page-brand");
    // Le calque garde la marque ET le thème du bloc : sa couleur de marque est celle du
    // bloc clair, pas celle de la page sombre.
    await playRegistry(
      canvasElement,
      "light",
      () => document.documentElement,
      async (overlay, block) => {
        await expect(overlay).toHaveAttribute("data-brand", "acme");
        await expect(token(overlay, BRAND_TOKEN)).toBe(token(block, BRAND_TOKEN));
        await expect(token(overlay, BRAND_TOKEN)).not.toBe(token(page, BRAND_TOKEN));
      }
    );
  },
};

// -----------------------------------------------------------------------
// Cas croisés

function ModalWithPopup(): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setIsOpen(true)}>Modale</Button>
      <ModalDialog isOpen={isOpen} onOpenChange={setIsOpen} title="Modale">
        <Popup trigger={<Button>Popup dans la modale</Button>}>
          <p style={{ margin: 0 }}>Contenu du popup</p>
        </Popup>
      </ModalDialog>
    </>
  );
}

export const OverlayFromOverlay: Story = {
  name: "Calque ouvert depuis un calque",
  args: { mode: "dark" },
  globals: { theme: "light" },
  render: () => (
    <Block mode="dark">
      <ModalWithPopup />
    </Block>
  ),
};

export const OverlayFromOverlayTest: Story = {
  ...OverlayFromOverlay,
  name: "Calque ouvert depuis un calque (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement }) => {
    const block = within(canvasElement).getByTestId("scope-block");
    const before = new Set(themedElements());

    await userEvent.click(within(block).getByRole("button", { name: "Modale" }));
    const trigger = await within(document.body).findByRole("button", {
      name: "Popup dans la modale",
    });
    await userEvent.click(trigger);

    // Deux calques : la modale, puis le popup ouvert depuis elle. Tous deux sombres.
    const overlays = await waitFor(() => {
      const added = themedElements().filter(
        (element) => !before.has(element) && !block.contains(element)
      );
      if (added.length < 2) throw new Error(`${added.length} calque thémé ouvert, 2 attendus`);
      return added;
    });
    for (const overlay of overlays) {
      await expectSameTheme(overlay, block, "dark", document.documentElement);
    }

    await closeOverlays(overlays);
  },
};

function ContainedModal(): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <div
      ref={setContainer}
      data-testid="container"
      style={{ position: "relative", width: 480, height: 320 }}
    >
      <Button onPress={() => setIsOpen(true)}>Modale contenue</Button>
      <ModalDialog
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title="Modale contenue"
        container={container}
      >
        <p style={{ margin: 0 }}>Contenu</p>
      </ModalDialog>
    </div>
  );
}

export const ContainedOverlay: Story = {
  name: "Modale rendue dans un conteneur du bloc",
  args: { mode: "dark" },
  globals: { theme: "light" },
  render: () => (
    <Block mode="dark">
      <ContainedModal />
    </Block>
  ),
};

export const ContainedOverlayTest: Story = {
  ...ContainedOverlay,
  name: "Modale rendue dans un conteneur du bloc (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const block = canvas.getByTestId("scope-block");
    const container = canvas.getByTestId("container");
    const before = new Set(themedElements());

    await userEvent.click(canvas.getByRole("button", { name: "Modale contenue" }));

    // Ici le calque reste dans le bloc : il doit quand même porter le thème du bloc.
    const overlay = await waitFor(() => {
      const added = themedElements().find((element) => !before.has(element));
      if (!added) throw new Error("Aucun calque thémé n'a été ouvert");
      return added;
    });
    await expect(container).toContainElement(overlay);
    await expectSameTheme(overlay, block, "dark", document.documentElement);

    await closeOverlays([overlay]);
  },
};

function SwitchingBlock(): ReactElement {
  const [mode, setMode] = useState<Mode>("dark");
  const count = useRef(0);
  return (
    <Theme mode={mode} style={BLOCK_STYLE} data-testid="scope-block">
      <Popup trigger={<Button>Popup</Button>}>
        <Button
          onPress={() => {
            count.current += 1;
            setMode((current) => (current === "dark" ? "light" : "dark"));
          }}
        >
          Changer le thème du bloc
        </Button>
      </Popup>
    </Theme>
  );
}

export const LiveSwitch: Story = {
  name: "Thème du bloc changé pendant que le calque est ouvert",
  args: { mode: "dark" },
  globals: { theme: "light" },
  render: () => <SwitchingBlock />,
};

export const LiveSwitchTest: Story = {
  ...LiveSwitch,
  name: "Thème du bloc changé pendant que le calque est ouvert (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement }) => {
    const block = within(canvasElement).getByTestId("scope-block");
    const before = new Set(themedElements());

    await userEvent.click(within(block).getByRole("button", { name: "Popup" }));
    const overlay = await waitFor(() => {
      const added = themedElements().find(
        (element) => !before.has(element) && !block.contains(element)
      );
      if (!added) throw new Error("Aucun calque thémé n'a été ouvert");
      return added;
    });
    await expect(overlay).toHaveAttribute("data-theme", "dark");
    const darkSurface = token(overlay, "--surface-overlay-default");

    await userEvent.click(
      within(overlay).getByRole("button", { name: "Changer le thème du bloc" })
    );

    // Le calque, toujours ouvert, suit le bloc.
    await waitFor(() => expect(overlay).toHaveAttribute("data-theme", "light"));
    await expect(block).toHaveAttribute("data-theme", "light");
    await expect(token(overlay, "--surface-overlay-default")).toBe(
      token(block, "--surface-overlay-default")
    );
    await expect(token(overlay, "--surface-overlay-default")).not.toBe(darkSurface);

    await closeOverlays([overlay]);
  },
};

// -----------------------------------------------------------------------
// Sélecteurs en mode éditable : panneau rendu sur place

/**
 * En mode éditable, les sélecteurs rendent leur panneau (`PopoverPanel`) sur place, dans le
 * bloc, pour garder le focus dans le champ. Il n'est pas un calque thémé : il hérite du bloc par
 * le CSS. La matrice ne le voit pas, d'où cette situation dédiée.
 */
const EDITABLE_PICKERS: { name: string; render: () => ReactElement; open: string }[] = [
  {
    name: "DatePicker",
    render: () => <DatePicker aria-label="Date" />,
    open: "Ouvrir le calendrier",
  },
  {
    name: "TimePicker",
    render: () => <TimePicker aria-label="Heure" />,
    open: "Ouvrir le sélecteur d'heure",
  },
  {
    name: "MonthPicker",
    render: () => <MonthPicker aria-label="Mois" />,
    open: "Ouvrir le sélecteur de mois",
  },
  {
    name: "WeekPicker",
    render: () => <WeekPicker aria-label="Semaine" />,
    open: "Ouvrir le sélecteur de semaine",
  },
  {
    name: "YearPicker",
    render: () => <YearPicker aria-label="Année" />,
    open: "Ouvrir le sélecteur d'années",
  },
];

export const EditablePickers: Story = {
  name: "Sélecteurs éditables, panneau rendu sur place",
  args: { mode: "dark" },
  globals: { theme: "light" },
  render: () => (
    <Block mode="dark">
      <div style={{ display: "grid", gap: "var(--space400)", width: "100%" }}>
        {EDITABLE_PICKERS.map((picker) => (
          <div key={picker.name} data-testid={`picker-${picker.name}`}>
            {picker.render()}
          </div>
        ))}
        {/* Témoins : la surface du popover dans le bloc, et sur la page. */}
        <span data-testid="block-probe" style={{ background: "var(--popover-color-surface)" }} />
      </div>
    </Block>
  ),
};

export const EditablePickersTest: Story = {
  ...EditablePickers,
  name: "Sélecteurs éditables, panneau rendu sur place (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const block = canvas.getByTestId("scope-block");
    const blockSurface = getComputedStyle(canvas.getByTestId("block-probe")).backgroundColor;
    const pageProbe = document.createElement("span");
    pageProbe.style.background = "var(--popover-color-surface)";
    document.body.append(pageProbe);
    const pageSurface = getComputedStyle(pageProbe).backgroundColor;
    pageProbe.remove();
    await expect(blockSurface).not.toBe(pageSurface);

    const radius = token(block, "--popover-radius");
    for (const picker of EDITABLE_PICKERS) {
      const scope = canvas.getByTestId(`picker-${picker.name}`);
      const before = new Set(scope.querySelectorAll("*"));
      await userEvent.click(within(scope).getByRole("button", { name: picker.open }));

      // Le panneau : nouvel élément du sélecteur, arrondi au rayon du popover.
      const panel = await waitFor(() => {
        const found = [...scope.querySelectorAll<HTMLElement>("*")].find(
          (element) =>
            !before.has(element) && getComputedStyle(element).borderTopLeftRadius === radius
        );
        if (!found) throw new Error(`${picker.name} : aucun panneau ouvert`);
        return found;
      });
      await expect(block).toContainElement(panel);
      await expect(getComputedStyle(panel).backgroundColor).toBe(blockSurface);
      await expect(getComputedStyle(panel).colorScheme).toBe("dark");

      // Fermeture : Échap, ou un clic hors du sélecteur.
      await userEvent.keyboard("{Escape}");
      if (panel.isConnected) await userEvent.click(block);
      await waitFor(() => expect(panel.isConnected).toBe(false));
    }
  },
};
