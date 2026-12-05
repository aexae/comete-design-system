// Tests unitaires du composant Theme et du contexte de bloc thémé
import { createRef } from "react";
import type { ReactElement } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Button, Dialog, DialogTrigger } from "react-aria-components";
import {
  findUnscopedTheme,
  useThemeScope,
  useThemeScopeProps,
} from "../../contexts/ThemeScopeContext";
import { BrandProvider } from "../../providers/BrandProvider";
import { Drawer } from "../Drawer/Drawer";
import { DrawerProvider } from "../Drawer/DrawerContext";
import { ModalDialog } from "../ModalDialog/ModalDialog";
import { Popover } from "../Popover/Popover";
import { QuickActionsMenu } from "../QuickActionsMenu/QuickActionsMenu";
import { Spotlight } from "../Spotlight/Spotlight";
import { Theme } from "./Theme";

// JSDOM ne fournit pas ResizeObserver (Spotlight, ScrollArea) — mock minimal
beforeAll(() => {
  (globalThis as Record<string, unknown>)["ResizeObserver"] ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

/** Affiche le contexte lu par un descendant. */
function ScopeProbe(): ReactElement {
  const { mode, brand } = useThemeScope();
  const scope = useThemeScopeProps();
  return (
    <output
      data-testid="probe"
      data-mode={mode ?? "none"}
      data-brand-name={brand ?? "none"}
      data-attributes={JSON.stringify(scope.attributes)}
      data-class={scope.className ?? "none"}
    />
  );
}

const probe = () => screen.getByTestId("probe");

describe("Theme", () => {
  it("should set data-theme on the block when mode is given", () => {
    render(<Theme mode="dark">contenu</Theme>);

    expect(screen.getByText("contenu")).toHaveAttribute("data-theme", "dark");
  });

  it("should restore the text color and paint the surface by default", () => {
    render(<Theme mode="light">contenu</Theme>);

    expect(screen.getByText("contenu")).toHaveClass("scope", "background");
  });

  it("should not paint the surface when hasBackground is false", () => {
    render(
      <Theme mode="light" hasBackground={false}>
        contenu
      </Theme>
    );

    expect(screen.getByText("contenu")).toHaveClass("scope");
    expect(screen.getByText("contenu")).not.toHaveClass("background");
  });

  it("should forward className and DOM attributes", () => {
    render(
      <Theme mode="dark" className="custom" id="apercu" aria-label="Aperçu sombre">
        contenu
      </Theme>
    );

    const block = screen.getByText("contenu");
    expect(block).toHaveClass("custom");
    expect(block).toHaveAttribute("id", "apercu");
    expect(block).toHaveAttribute("aria-label", "Aperçu sombre");
  });

  it("should not let a data-theme prop override the mode", () => {
    render(
      <Theme mode="dark" {...{ "data-theme": "light" }}>
        contenu
      </Theme>
    );

    expect(screen.getByText("contenu")).toHaveAttribute("data-theme", "dark");
  });
});

describe("Theme — contexte", () => {
  it("should expose no scope when there is no Theme", () => {
    render(<ScopeProbe />);

    expect(probe()).toHaveAttribute("data-mode", "none");
    expect(probe()).toHaveAttribute("data-attributes", "{}");
    expect(probe()).toHaveAttribute("data-class", "none");
  });

  it("should expose the mode of the Theme to its descendants", () => {
    render(
      <Theme mode="dark">
        <ScopeProbe />
      </Theme>
    );

    expect(probe()).toHaveAttribute("data-mode", "dark");
    expect(probe()).toHaveAttribute("data-attributes", '{"data-theme":"dark"}');
    expect(probe()).toHaveAttribute("data-class", "scope");
  });

  it("should expose the nearest Theme when themes are nested", () => {
    render(
      <Theme mode="dark">
        <Theme mode="light">
          <ScopeProbe />
        </Theme>
      </Theme>
    );

    expect(probe()).toHaveAttribute("data-mode", "light");
  });

  it("should keep the brand of an outer BrandProvider inside a Theme", () => {
    render(
      <BrandProvider seed="#ff6a00" name="acme">
        <Theme mode="dark">
          <ScopeProbe />
        </Theme>
      </BrandProvider>
    );

    expect(probe()).toHaveAttribute("data-brand-name", "acme");
    expect(probe()).toHaveAttribute("data-attributes", '{"data-theme":"dark","data-brand":"acme"}');
  });

  it("should not expose a brand for an unnamed BrandProvider", () => {
    render(
      <BrandProvider seed="#ff6a00">
        <ScopeProbe />
      </BrandProvider>
    );

    expect(probe()).toHaveAttribute("data-brand-name", "none");
  });
});

// Un calque flottant est rendu dans <body>, hors du bloc qui l'ouvre : sa racine
// doit reprendre le thème du bloc, sinon il prend celui de la page.
describe("Theme — calques flottants", () => {
  /** Racine thémée la plus proche d'un nœud, bloc `Theme` exclu. */
  const overlayRoot = (node: HTMLElement): HTMLElement | null =>
    node.closest<HTMLElement>("[data-theme]:not([data-testid='block'])");

  it("should carry the theme of the block on a Popover", async () => {
    render(
      <Theme mode="dark" data-testid="block">
        <DialogTrigger>
          <Button>Ouvrir</Button>
          <Popover>
            <Dialog aria-label="Calque">contenu</Dialog>
          </Popover>
        </DialogTrigger>
      </Theme>
    );
    await userEvent.click(screen.getByRole("button", { name: "Ouvrir" }));

    const dialog = screen.getByRole("dialog");
    expect(screen.getByTestId("block")).not.toContainElement(dialog);
    expect(overlayRoot(dialog)).toHaveAttribute("data-theme", "dark");
    expect(overlayRoot(dialog)).toHaveClass("popover", "scope");
  });

  it("should not set data-theme on a Popover opened outside any Theme", async () => {
    render(
      <DialogTrigger>
        <Button>Ouvrir</Button>
        <Popover>
          <Dialog aria-label="Calque">contenu</Dialog>
        </Popover>
      </DialogTrigger>
    );
    await userEvent.click(screen.getByRole("button", { name: "Ouvrir" }));

    expect(screen.getByRole("dialog").closest("[data-theme]")).toBeNull();
  });

  it("should carry the theme of the block on a ModalDialog", () => {
    render(
      <Theme mode="light" data-testid="block">
        <ModalDialog isOpen title="Titre">
          contenu
        </ModalDialog>
      </Theme>
    );

    const dialog = screen.getByRole("dialog");
    expect(screen.getByTestId("block")).not.toContainElement(dialog);
    expect(overlayRoot(dialog)).toHaveAttribute("data-theme", "light");
    expect(overlayRoot(dialog)).toHaveClass("overlay", "scope");
  });

  it("should carry the theme of the block on a Drawer", () => {
    render(
      <Theme mode="dark" data-testid="block">
        <DrawerProvider>
          <Drawer isOpen onOpenChange={vi.fn()} aria-label="Tiroir">
            contenu
          </Drawer>
        </DrawerProvider>
      </Theme>
    );

    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(screen.getByTestId("block")).not.toContainElement(dialog);
    expect(dialog && overlayRoot(dialog)).toHaveAttribute("data-theme", "dark");
  });

  it("should carry the theme of the block on a QuickActionsMenu", async () => {
    render(
      <Theme mode="dark" data-testid="block">
        <QuickActionsMenu
          isOpen
          onOpenChange={vi.fn()}
          actions={[{ id: "scan", icon: "Scanner", label: "Scanner", onPress: vi.fn() }]}
        />
      </Theme>
    );

    const dialog = await screen.findByRole("dialog");
    expect(screen.getByTestId("block")).not.toContainElement(dialog);
    expect(overlayRoot(dialog)).toHaveAttribute("data-theme", "dark");
  });

  it("should carry the theme of the block on a Spotlight", () => {
    const target = document.createElement("div");
    document.body.appendChild(target);
    const targetRef = createRef<HTMLDivElement>();
    (targetRef as { current: HTMLDivElement }).current = target;

    render(
      <Theme mode="light" data-testid="block">
        <Spotlight targetRef={targetRef} isOpen>
          contenu
        </Spotlight>
      </Theme>
    );

    const content = screen.getByText("contenu");
    expect(screen.getByTestId("block")).not.toContainElement(content);
    expect(overlayRoot(content)).toHaveAttribute("data-theme", "light");
  });

  it("should carry the nearest theme when a Theme sits inside a calque", async () => {
    render(
      <Theme mode="dark" data-testid="block">
        <ModalDialog isOpen title="Titre">
          <Theme mode="light" data-testid="block">
            <DialogTrigger>
              <Button>Ouvrir</Button>
              <Popover>
                <Dialog aria-label="Calque">contenu</Dialog>
              </Popover>
            </DialogTrigger>
          </Theme>
        </ModalDialog>
      </Theme>
    );
    await userEvent.click(screen.getByRole("button", { name: "Ouvrir" }));

    expect(overlayRoot(screen.getByRole("dialog", { name: "Calque" }))).toHaveAttribute(
      "data-theme",
      "light"
    );
  });

  it("should keep the brand on a calque opened under a named BrandProvider", async () => {
    render(
      <BrandProvider seed="#ff6a00" name="acme">
        <DialogTrigger>
          <Button>Ouvrir</Button>
          <Popover>
            <Dialog aria-label="Calque">contenu</Dialog>
          </Popover>
        </DialogTrigger>
      </BrandProvider>
    );
    await userEvent.click(screen.getByRole("button", { name: "Ouvrir" }));

    const root = screen.getByRole("dialog").closest<HTMLElement>("[class*='popover']");
    expect(root).toHaveAttribute("data-brand", "acme");
    expect(root).not.toHaveAttribute("data-theme");
  });
});

// Un `data-theme` écrit à la main n'entre pas dans le contexte : le calque ouvert depuis
// lui prendrait un autre thème. Le DS le signale en développement.
describe("Theme — data-theme écrit à la main", () => {
  const handWritten = { "data-theme": "dark" };

  it("should find a hand-written theme that the context does not know", () => {
    const { container } = render(
      <div {...handWritten}>
        <button>dedans</button>
      </div>
    );

    expect(findUnscopedTheme(container.querySelector("button"), undefined)).toBe("dark");
    expect(findUnscopedTheme(container.querySelector("button"), "light")).toBe("dark");
  });

  it("should ignore the theme of a Theme block and the theme of the page", () => {
    document.documentElement.setAttribute("data-theme", "dark");
    const { container } = render(
      <>
        <button>page</button>
        <Theme mode="light">
          <span>bloc</span>
        </Theme>
      </>
    );

    expect(findUnscopedTheme(container.querySelector("button"), undefined)).toBeUndefined();
    expect(findUnscopedTheme(screen.getByText("bloc"), "light")).toBeUndefined();
    expect(findUnscopedTheme(null, undefined)).toBeUndefined();
    document.documentElement.removeAttribute("data-theme");
  });

  it("should warn once when a Popover opens from a hand-written theme", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(
      <div {...handWritten}>
        <DialogTrigger>
          <Button>Ouvrir</Button>
          <Popover>
            <Dialog aria-label="Calque">contenu</Dialog>
          </Popover>
        </DialogTrigger>
      </div>
    );
    await userEvent.click(screen.getByRole("button", { name: "Ouvrir" }));

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toContain('data-theme="dark" écrit à la main');
    expect(warn.mock.calls[0]?.[0]).toContain('<Theme mode="dark">');
    warn.mockRestore();
  });

  it("should not warn when the Popover opens from a Theme block", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(
      <Theme mode="dark">
        <DialogTrigger>
          <Button>Ouvrir</Button>
          <Popover>
            <Dialog aria-label="Calque">contenu</Dialog>
          </Popover>
        </DialogTrigger>
      </Theme>
    );
    await userEvent.click(screen.getByRole("button", { name: "Ouvrir" }));

    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
