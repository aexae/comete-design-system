// Thème posé sur un bloc — stories Storybook du composant Theme
import {
  Button,
  DatePicker,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerProvider,
  ModalDialog,
  Popup,
  Select,
  Skeleton,
  Theme,
  type SelectItems,
} from "@aexae/comete-design-system/components";
import { BrandProvider } from "@aexae/comete-design-system/providers";
import { NfcBadgeScan } from "@aexae/comete-illustrations/animated";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Labeled, LabeledRow } from "./_labeled";

type Mode = "light" | "dark";

const BLOCK_STYLE: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "var(--space200)",
  padding: "var(--space300)",
  borderRadius: "var(--radius200)",
};

const PROBE_STYLE: CSSProperties = { display: "block", width: 0, height: 0 };

const COUNTRIES: SelectItems = [
  { value: "fr", label: "France" },
  { value: "be", label: "Belgique" },
  { value: "ch", label: "Suisse" },
];

/**
 * Bloc thémé. Les sondes invisibles exposent un token sémantique, un token de composant
 * et un token de mécanique (squelette), lus par le test de la story.
 */
function ThemedBlock({
  mode,
  id,
  children,
}: {
  mode: Mode;
  id: string;
  children?: ReactNode;
}): ReactElement {
  return (
    <Theme mode={mode} style={BLOCK_STYLE} data-testid={`${id}-block`}>
      <span
        data-testid={`${id}-semantic`}
        style={{ ...PROBE_STYLE, background: "var(--surface-default)" }}
      />
      <span
        data-testid={`${id}-component`}
        style={{ ...PROBE_STYLE, background: "var(--illustration-backdrop-color-surface)" }}
      />
      <span
        data-testid={`${id}-skeleton`}
        style={{ ...PROBE_STYLE, background: "var(--background-skeleton-default)" }}
      />
      <NfcBadgeScan state="success" width={126} height={131} />
      <Skeleton width={126} height={12} />
      <Button>Valider</Button>
      {children}
    </Theme>
  );
}

/** Les calques flottants du DS, chacun derrière son déclencheur. */
function Overlays(): ReactElement {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <DrawerProvider>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "var(--space200)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Popup trigger={<Button>Popup</Button>}>
          <p style={{ margin: 0 }}>Contenu du popup</p>
        </Popup>
        <div style={{ width: 200 }}>
          <Select aria-label="Pays" items={COUNTRIES} placeholder="Pays" />
        </div>
        {/* Mode navigation : son calendrier s'ouvre dans un Popover. En mode éditable il
            est rendu sur place, dans le bloc, et en hérite sans aide. */}
        <div data-testid="date">
          <DatePicker aria-label="Date" isEditable={false} />
        </div>
        <Button onPress={() => setIsModalOpen(true)}>Modale</Button>
        <Button onPress={() => setIsDrawerOpen(true)}>Tiroir</Button>
      </div>
      <ModalDialog isOpen={isModalOpen} onOpenChange={setIsModalOpen} title="Modale">
        <p style={{ margin: 0 }}>Contenu de la modale</p>
      </ModalDialog>
      <Drawer isOpen={isDrawerOpen} onOpenChange={setIsDrawerOpen} aria-label="Tiroir">
        <DrawerHeader>Tiroir</DrawerHeader>
        <DrawerBody>
          <p style={{ margin: 0 }}>Contenu du tiroir</p>
        </DrawerBody>
      </Drawer>
    </DrawerProvider>
  );
}

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Foundation/Thème sur un bloc",
  component: Theme,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Le thème se pose d'ordinaire sur `<html>` (`ThemeProvider`). Le composant `Theme` le pose sur un bloc, par exemple pour un aperçu clair et sombre côte à côte. Le bloc est thémé en entier : tokens sémantiques, tokens de composant, couleur du texte, surface et contrôles natifs. Les calques flottants ouverts depuis le bloc (Popup, Select, DatePicker, ModalDialog, Drawer…) reprennent son thème, bien qu'ils soient rendus ailleurs dans la page. Utiliser `Theme` plutôt qu'un attribut `data-theme` écrit à la main : seul le composant transmet le thème aux calques.",
      },
    },
  },
  argTypes: {
    mode: { control: "inline-radio", options: ["light", "dark"] satisfies Mode[] },
    hasBackground: { control: "boolean" },
  },
  args: { mode: "dark", hasBackground: true },
} satisfies Meta<typeof Theme>;

export default meta;
type Story = StoryObj<typeof meta>;

const background = (canvasElement: HTMLElement, id: string): string =>
  getComputedStyle(within(canvasElement).getByTestId(id)).backgroundColor;

const token = (element: Element, name: string): string =>
  getComputedStyle(element).getPropertyValue(name).trim();

/** Tokens comparés entre le bloc et le calque : deux sémantiques, un composant, un de mécanique. */
const COMPARED_TOKENS = [
  "--surface-overlay-default",
  "--text-neutral-boldest-default",
  "--illustration-backdrop-color-surface",
  "--background-scrollbar-default",
];

/** Clique un déclencheur et renvoie le calque thémé qui s'ouvre hors de `scope`. */
async function openOverlay(scope: HTMLElement, trigger: HTMLElement): Promise<HTMLElement> {
  const before = new Set(document.querySelectorAll("[data-theme]"));

  await userEvent.click(trigger);

  // Le calque est rendu hors du bloc : c'est le nouvel élément thémé du document.
  return waitFor(() => {
    const added = [...document.querySelectorAll<HTMLElement>("[data-theme]")].find(
      (element) => !before.has(element) && !scope.contains(element)
    );
    if (!added) {
      throw new Error(
        `Aucun calque thémé ouvert par « ${trigger.textContent || trigger.ariaLabel} »`
      );
    }
    return added;
  });
}

/**
 * Ferme un calque au clavier et attend sa sortie du document.
 *
 * WebKit ne donne pas le focus à un bouton cliqué : selon le moteur, le focus peut donc être
 * resté hors du calque, et Échap ne l'atteindrait pas. On l'y place avant d'appuyer. Le délai
 * couvre l'animation de sortie des tiroirs et des modales.
 */
async function closeOverlay(overlay: HTMLElement): Promise<void> {
  if (!overlay.contains(document.activeElement)) {
    const target =
      overlay.querySelector<HTMLElement>('[role="dialog"], [role="listbox"], [tabindex]') ??
      overlay;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus();
  }
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(overlay.isConnected).toBe(false), { timeout: 5000 });
}

/**
 * Ouvre un calque depuis le bloc et vérifie qu'il en reprend le thème : attribut, tokens,
 * couleur du texte et `color-scheme`, tous identiques à ceux du bloc et différents de ceux
 * de la page.
 */
async function expectThemedOverlay(
  block: HTMLElement,
  mode: Mode,
  trigger: HTMLElement
): Promise<void> {
  const overlay = await openOverlay(block, trigger);

  await expect(overlay).toHaveAttribute("data-theme", mode);
  for (const name of COMPARED_TOKENS) {
    await expect(token(overlay, name)).toBe(token(block, name));
    await expect(token(overlay, name)).not.toBe(token(document.documentElement, name));
  }
  await expect(getComputedStyle(overlay).color).toBe(getComputedStyle(block).color);
  await expect(getComputedStyle(overlay).colorScheme).toBe(mode);

  await closeOverlay(overlay);
}

/** Joue les cinq calques de `Overlays` depuis le bloc `blockId`. */
async function playOverlays(canvasElement: HTMLElement, blockId: string, mode: Mode) {
  const block = within(canvasElement).getByTestId(`${blockId}-block`);
  const inBlock = within(block);

  await expectThemedOverlay(block, mode, inBlock.getByRole("button", { name: "Popup" }));
  await expectThemedOverlay(block, mode, inBlock.getByRole("button", { name: /Pays/ }));
  // DatePicker en navigation : jour précédent, date (ouvre le calendrier), jour suivant.
  const dateButtons = within(inBlock.getByTestId("date")).getAllByRole("button");
  await expectThemedOverlay(block, mode, dateButtons[1] ?? block);
  await expectThemedOverlay(block, mode, inBlock.getByRole("button", { name: "Modale" }));
  await expectThemedOverlay(block, mode, inBlock.getByRole("button", { name: "Tiroir" }));
}

// -----------------------------------------------------------------------

export const Default: Story = {
  name: "Bloc thémé",
  render: (args) => (
    <Theme {...args} style={BLOCK_STYLE}>
      <NfcBadgeScan state="success" width={126} height={131} />
      <Button>Valider</Button>
    </Theme>
  ),
};

export const SideBySide: Story = {
  name: "Clair et sombre côte à côte",
  render: () => (
    <LabeledRow align="stretch">
      <Labeled label='<Theme mode="light">'>
        <ThemedBlock mode="light" id="light" />
      </Labeled>
      <Labeled label='<Theme mode="dark">'>
        <ThemedBlock mode="dark" id="dark" />
      </Labeled>
    </LabeledRow>
  ),
  play: async ({ canvasElement }) => {
    // Sémantique, token de composant et token de mécanique changent avec le thème du bloc.
    for (const probe of ["semantic", "component", "skeleton"]) {
      await expect(background(canvasElement, `dark-${probe}`)).not.toBe(
        background(canvasElement, `light-${probe}`)
      );
    }
    // Chaque bloc pose son color-scheme : contrôles natifs et ascenseurs suivent.
    const canvas = within(canvasElement);
    await expect(getComputedStyle(canvas.getByTestId("light-block")).colorScheme).toBe("light");
    await expect(getComputedStyle(canvas.getByTestId("dark-block")).colorScheme).toBe("dark");
  },
};

export const Nested: Story = {
  name: "Bloc clair dans un bloc sombre",
  render: () => (
    <LabeledRow align="stretch">
      <Labeled label="Référence claire">
        <ThemedBlock mode="light" id="reference" />
      </Labeled>
      <Labeled label="Sombre, avec un bloc clair à l'intérieur">
        <ThemedBlock mode="dark" id="outer">
          <ThemedBlock mode="light" id="inner" />
        </ThemedBlock>
      </Labeled>
    </LabeledRow>
  ),
  play: async ({ canvasElement }) => {
    // Le bloc clair imbriqué retrouve exactement les couleurs du thème clair, y compris
    // pour le squelette, qui se lisait autrefois sur l'ancêtre sombre.
    for (const probe of ["semantic", "component", "skeleton"]) {
      await expect(background(canvasElement, `inner-${probe}`)).toBe(
        background(canvasElement, `reference-${probe}`)
      );
      await expect(background(canvasElement, `outer-${probe}`)).not.toBe(
        background(canvasElement, `inner-${probe}`)
      );
    }
    const canvas = within(canvasElement);
    await expect(getComputedStyle(canvas.getByTestId("inner-block")).color).toBe(
      getComputedStyle(canvas.getByTestId("reference-block")).color
    );
  },
};

export const OverlaysInLightPage: Story = {
  name: "Calques d'un bloc sombre, page claire",
  globals: { theme: "light" },
  render: () => (
    <ThemedBlock mode="dark" id="scope">
      <Overlays />
    </ThemedBlock>
  ),
  play: async ({ canvasElement }) => {
    await playOverlays(canvasElement, "scope", "dark");
  },
};

export const OverlaysInDarkPage: Story = {
  name: "Calques d'un bloc clair, page sombre",
  globals: { theme: "dark" },
  render: () => (
    <ThemedBlock mode="light" id="scope">
      <Overlays />
    </ThemedBlock>
  ),
  play: async ({ canvasElement }) => {
    await playOverlays(canvasElement, "scope", "light");
  },
};

export const NestedOverlays: Story = {
  name: "Calque d'un bloc clair dans un bloc sombre",
  globals: { theme: "light" },
  render: () => (
    <ThemedBlock mode="dark" id="outer">
      <ThemedBlock mode="light" id="scope">
        <Overlays />
      </ThemedBlock>
    </ThemedBlock>
  ),
  play: async ({ canvasElement }) => {
    // Le calque suit le bloc le plus proche (clair), pas l'ancêtre sombre. La page étant
    // claire elle aussi, on compare au bloc sombre englobant plutôt qu'à la page.
    const canvas = within(canvasElement);
    const outer = canvas.getByTestId("outer-block");
    const inner = canvas.getByTestId("scope-block");

    const overlay = await openOverlay(outer, within(inner).getByRole("button", { name: "Popup" }));

    await expect(overlay).toHaveAttribute("data-theme", "light");
    await expect(token(overlay, "--surface-overlay-default")).toBe(
      token(inner, "--surface-overlay-default")
    );
    await expect(token(overlay, "--surface-overlay-default")).not.toBe(
      token(outer, "--surface-overlay-default")
    );

    await closeOverlay(overlay);
  },
};

export const WithBrand: Story = {
  name: "Marque et thème de bloc, page sombre",
  globals: { theme: "dark" },
  render: () => (
    <BrandProvider seed="#ff6a00" name="acme">
      <LabeledRow align="stretch">
        <Labeled label="Marque, thème de la page">
          <div style={BLOCK_STYLE} data-testid="page-block">
            <span
              data-testid="page-brand"
              style={{ ...PROBE_STYLE, background: "var(--background-brand-bold-default)" }}
            />
            <Button>Valider</Button>
          </div>
        </Labeled>
        <Labeled label='Marque dans <Theme mode="light">'>
          <ThemedBlock mode="light" id="scope">
            <span
              data-testid="scope-brand"
              style={{ ...PROBE_STYLE, background: "var(--background-brand-bold-default)" }}
            />
            <Popup trigger={<Button>Popup</Button>}>
              <p style={{ margin: 0 }}>Contenu du popup</p>
            </Popup>
          </ThemedBlock>
        </Labeled>
      </LabeledRow>
    </BrandProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const block = canvas.getByTestId("scope-block");
    const brand = "--background-brand-bold-default";

    // La marque suit le thème du bloc, pas celui de la page sombre.
    await expect(background(canvasElement, "scope-brand")).not.toBe(
      background(canvasElement, "page-brand")
    );

    // Le calque garde la marque ET le thème du bloc.
    const overlay = await openOverlay(block, within(block).getByRole("button", { name: "Popup" }));

    await expect(overlay).toHaveAttribute("data-brand", "acme");
    await expect(overlay).toHaveAttribute("data-theme", "light");
    await expect(token(overlay, brand)).toBe(token(block, brand));
    await expect(token(overlay, brand)).not.toBe(token(canvas.getByTestId("page-block"), brand));

    await closeOverlay(overlay);
  },
};
