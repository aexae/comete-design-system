import { readFileSync } from "node:fs";
import { afterEach, describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Drawer, DrawerHeader, DrawerBody, DrawerFooter } from "./Drawer";
import type { DrawerPlacement } from "./Drawer";
import { DrawerProvider } from "./DrawerContext";

/** Read an inline CSS custom property from an element's style attribute. */
function getCssVar(el: Element, name: string): string {
  return (el as HTMLElement).style.getPropertyValue(name).trim();
}

/**
 * Find a dialog by aria-label across the whole document.
 * React Aria may mark back-of-stack modals with aria-hidden/inert, which
 * removes them from the accessibility tree and breaks `getByRole("dialog")`.
 * We query directly by attribute instead.
 */
function getDialogByLabel(label: string): HTMLElement {
  const el = document.body.querySelector<HTMLElement>(`[role="dialog"][aria-label="${label}"]`);
  if (!el) throw new Error(`No dialog with aria-label="${label}" found`);
  return el;
}

function renderDrawer(props: Partial<React.ComponentProps<typeof Drawer>> = {}) {
  const defaultProps = {
    isOpen: true,
    onOpenChange: vi.fn(),
    "aria-label": "Test drawer",
    ...props,
  };
  return render(
    <DrawerProvider>
      <Drawer {...defaultProps}>
        <p>Drawer content</p>
      </Drawer>
    </DrawerProvider>
  );
}

describe("Drawer", () => {
  it("should render when isOpen is true", () => {
    renderDrawer();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Drawer content")).toBeInTheDocument();
  });

  it("should not render when isOpen is false", () => {
    renderDrawer({ isOpen: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("should apply placement class", () => {
    renderDrawer({ placement: "left" });
    const dialog = screen.getByRole("dialog");
    expect(dialog.className).toContain("left");
  });

  it("should default to right placement and medium size", () => {
    renderDrawer();
    const dialog = screen.getByRole("dialog");
    expect(dialog.className).toContain("right");
    expect(getCssVar(dialog, "--_size")).toBe("var(--drawer-size-medium)");
  });

  it("should map size presets to drawer tokens", () => {
    (["narrow", "medium", "wide"] as const).forEach((size) => {
      const { unmount } = renderDrawer({ size });
      expect(getCssVar(screen.getByRole("dialog"), "--_size")).toBe(`var(--drawer-size-${size})`);
      unmount();
    });
  });

  it("should keep extended and full as viewport shares, full without radius", () => {
    const { unmount } = renderDrawer({ size: "extended" });
    expect(getCssVar(screen.getByRole("dialog"), "--_size")).toBe("90%");
    unmount();
    renderDrawer({ size: "full" });
    const dialog = screen.getByRole("dialog");
    expect(getCssVar(dialog, "--_size")).toBe("100%");
    expect(dialog.className).toContain("full");
  });

  it("should pass a custom size through --_size", () => {
    renderDrawer({ placement: "bottom", size: "60vh" });
    expect(getCssVar(screen.getByRole("dialog"), "--_size")).toBe("60vh");
  });

  it("should size to the content with auto, without --_size", () => {
    renderDrawer({ placement: "left", size: "auto" });
    const dialog = screen.getByRole("dialog");
    expect(dialog.className).toContain("auto");
    expect(getCssVar(dialog, "--_size")).toBe("");
  });

  it("should apply custom className", () => {
    renderDrawer({ className: "my-drawer" });
    const dialog = screen.getByRole("dialog");
    expect(dialog.className).toContain("my-drawer");
  });

  it("should call onOpenChange when Escape is pressed", async () => {
    const onOpenChange = vi.fn();
    renderDrawer({ onOpenChange });
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("should set aria-label on the dialog", () => {
    renderDrawer({ "aria-label": "Navigation drawer" });
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-label", "Navigation drawer");
  });

  it("should not close on Escape when keyboard dismiss is disabled", async () => {
    const onOpenChange = vi.fn();
    renderDrawer({ onOpenChange, isKeyboardDismissDisabled: true });
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("should close on a click outside by default", async () => {
    const onOpenChange = vi.fn();
    renderDrawer({ onOpenChange });
    await userEvent.click(document.body.querySelector('[class*="overlay"]') as HTMLElement);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("should not close on a click outside when not dismissable", async () => {
    const onOpenChange = vi.fn();
    renderDrawer({ onOpenChange, isDismissable: false });
    await userEvent.click(document.body.querySelector('[class*="overlay"]') as HTMLElement);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("should render swipe handle on a swipeable bottom drawer", () => {
    renderDrawer({ swipeable: true, placement: "bottom" });
    const dialog = screen.getByRole("dialog");
    // The swipe handle is the first child of the dialog
    expect(dialog.firstElementChild?.className).toContain("swipeHandle");
  });

  it("should ignore swipeable on a side drawer and warn", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    renderDrawer({ swipeable: true, placement: "right" });
    expect(screen.getByRole("dialog").firstElementChild?.className ?? "").not.toContain(
      "swipeHandle"
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("swipeable"));
    warn.mockRestore();
  });

  it("should warn that placement top is deprecated", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    renderDrawer({ placement: "top" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("déprécié"));
    warn.mockRestore();
  });

  it("should not render swipe handle when not swipeable", () => {
    renderDrawer({ swipeable: false });
    const dialog = screen.getByRole("dialog");
    expect(dialog.firstElementChild?.className).not.toContain("swipeHandle");
  });
});

describe("DrawerHeader", () => {
  it("should render title as heading", () => {
    render(
      <DrawerProvider>
        <Drawer isOpen onOpenChange={vi.fn()} aria-label="Test">
          <DrawerHeader>Mon titre</DrawerHeader>
        </Drawer>
      </DrawerProvider>
    );
    expect(screen.getByText("Mon titre")).toBeInTheDocument();
  });

  it("should render close button when onClose is provided", () => {
    const onClose = vi.fn();
    render(
      <DrawerProvider>
        <Drawer isOpen onOpenChange={vi.fn()} aria-label="Test">
          <DrawerHeader onClose={onClose}>Titre</DrawerHeader>
        </Drawer>
      </DrawerProvider>
    );
    const closeBtn = screen.getByLabelText("Fermer");
    expect(closeBtn).toBeInTheDocument();
  });

  it("should name the dialog after a text title", () => {
    render(
      <DrawerProvider>
        <Drawer isOpen onOpenChange={vi.fn()}>
          <DrawerHeader>Filtres</DrawerHeader>
        </Drawer>
      </DrawerProvider>
    );
    expect(screen.getByRole("dialog", { name: "Filtres" })).toBeInTheDocument();
  });

  it("should describe the dialog with the subtitle", () => {
    render(
      <DrawerProvider>
        <Drawer isOpen onOpenChange={vi.fn()}>
          <DrawerHeader subtitle="12 résultats">Filtres</DrawerHeader>
        </Drawer>
      </DrawerProvider>
    );
    expect(screen.getByRole("dialog", { name: "Filtres" })).toHaveAccessibleDescription(
      "12 résultats"
    );
  });

  it("should render back, actions and close, with custom labels", async () => {
    const onBack = vi.fn();
    const onClose = vi.fn();
    render(
      <DrawerProvider>
        <Drawer isOpen onOpenChange={vi.fn()}>
          <DrawerHeader
            onBack={onBack}
            backLabel="Back"
            onClose={onClose}
            closeLabel="Close"
            actions={<button type="button">Plus</button>}
          >
            Détail
          </DrawerHeader>
        </Drawer>
      </DrawerProvider>
    );
    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onBack).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Plus" })).toBeInTheDocument();
  });
});

describe("DrawerBody", () => {
  it("should render children", () => {
    render(
      <DrawerProvider>
        <Drawer isOpen onOpenChange={vi.fn()} aria-label="Test">
          <DrawerBody>Body content</DrawerBody>
        </Drawer>
      </DrawerProvider>
    );
    expect(screen.getByText("Body content")).toBeInTheDocument();
  });
});

describe("DrawerFooter", () => {
  it("should render children", () => {
    render(
      <DrawerProvider>
        <Drawer isOpen onOpenChange={vi.fn()} aria-label="Test">
          <DrawerFooter>Footer content</DrawerFooter>
        </Drawer>
      </DrawerProvider>
    );
    expect(screen.getByText("Footer content")).toBeInTheDocument();
  });
});

/**
 * Empilement : un drawer recouvert reçoit `--_depth` (nombre de drawers au-dessus de lui),
 * le CSS en tire le retrait des bords et le voile (tokens `--drawer-stack-*`).
 * Un seul voile pour toute la pile.
 */
describe("Drawer — empilement", () => {
  function renderStack(entries: Array<{ label: string; placement?: DrawerPlacement }>) {
    return render(
      <DrawerProvider>
        {entries.map((e) => (
          <Drawer
            key={e.label}
            isOpen
            onOpenChange={vi.fn()}
            aria-label={e.label}
            placement={e.placement ?? "right"}
          >
            <p>{e.label} content</p>
          </Drawer>
        ))}
      </DrawerProvider>
    );
  }

  it("single drawer has no depth", () => {
    renderStack([{ label: "solo" }]);
    expect(getCssVar(screen.getByRole("dialog"), "--_depth")).toBe("");
  });

  it("depth counts the drawers above, the topmost has none", () => {
    renderStack([{ label: "deepest" }, { label: "middle" }, { label: "top" }]);
    expect(getCssVar(getDialogByLabel("deepest"), "--_depth")).toBe("2");
    expect(getCssVar(getDialogByLabel("middle"), "--_depth")).toBe("1");
    expect(getCssVar(getDialogByLabel("top"), "--_depth")).toBe("");
  });

  it("marks covered drawers so they move with the drawer entering above", () => {
    renderStack([{ label: "back" }, { label: "front" }]);
    expect(getDialogByLabel("back").className).toContain("covered");
    expect(getDialogByLabel("front").className).not.toContain("covered");
  });

  it("applies depth equally for all placements", () => {
    (["left", "right", "bottom"] satisfies DrawerPlacement[]).forEach((placement) => {
      const { unmount } = renderStack([
        { label: `back-${placement}`, placement },
        { label: `front-${placement}`, placement },
      ]);
      expect(getCssVar(getDialogByLabel(`back-${placement}`), "--_depth")).toBe("1");
      unmount();
    });
  });

  it("only the first drawer in the stack renders the opaque blanket", () => {
    renderStack([{ label: "first" }, { label: "second" }]);
    // Overlays are portaled into document.body, not the render container
    const opaqueOverlays = document.body.querySelectorAll(
      '[class*="overlay"]:not([class*="overlayTransparent"])'
    );
    const transparentOverlays = document.body.querySelectorAll('[class*="overlayTransparent"]');
    expect(opaqueOverlays.length).toBe(1);
    expect(transparentOverlays.length).toBe(1);
  });

  it("stacked drawers get incrementing z-index so newer ones appear on top", () => {
    renderStack([{ label: "back" }, { label: "front" }]);
    const backModal = getDialogByLabel("back").parentElement as HTMLElement;
    const frontModal = getDialogByLabel("front").parentElement as HTMLElement;
    expect(backModal.style.zIndex).toContain("--z-index-modal");
    expect(backModal.style.zIndex).toContain("+ 0");
    expect(frontModal.style.zIndex).toContain("+ 2");
  });
});

describe("Drawer — mode inline", () => {
  it("rend une region étiquetée, pas un dialog, et aucun voile", () => {
    renderDrawer({ mode: "inline", placement: "right" });
    expect(screen.getByRole("region", { name: "Test drawer" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.querySelector('[class*="overlay"]')).toBeNull();
  });

  it("ne rend rien quand isOpen est false (la place est rendue au voisin)", () => {
    renderDrawer({ mode: "inline", placement: "right", isOpen: false });
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("fige la largeur du contenu pendant l’animation pour une taille en longueur", () => {
    renderDrawer({ mode: "inline", placement: "right", size: "narrow" });
    const content = screen.getByRole("region").firstElementChild;
    expect(content?.className).toBe("inlineContent");
  });

  it("laisse le contenu suivre la largeur pour une taille en pourcentage", () => {
    renderDrawer({ mode: "inline", placement: "right", size: "extended" });
    const content = screen.getByRole("region").firstElementChild;
    expect(content?.className).toBe("inlineContentFluid");
  });

  it("se démonte à la fermeture quand aucune animation ne tourne", () => {
    const { rerender } = render(
      <Drawer isOpen onOpenChange={vi.fn()} mode="inline" aria-label="Panneau">
        <p>contenu</p>
      </Drawer>
    );
    expect(screen.getByRole("region", { name: "Panneau" })).toBeInTheDocument();
    rerender(
      <Drawer isOpen={false} onOpenChange={vi.fn()} mode="inline" aria-label="Panneau">
        <p>contenu</p>
      </Drawer>
    );
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("prend son nom du titre et sa description du sous-titre", () => {
    render(
      <Drawer isOpen onOpenChange={vi.fn()} mode="inline">
        <DrawerHeader subtitle="Site de Lyon">Agent</DrawerHeader>
      </Drawer>
    );
    expect(screen.getByRole("region", { name: "Agent" })).toHaveAccessibleDescription(
      "Site de Lyon"
    );
  });

  it("est une <section> en flux (classe inline)", () => {
    renderDrawer({ mode: "inline", placement: "left" });
    const region = screen.getByRole("region", { name: "Test drawer" });
    expect(region.tagName).toBe("SECTION");
    expect(region.className).toContain("inline");
  });

  it("ne se ferme pas sur Échap", async () => {
    const onOpenChange = vi.fn();
    renderDrawer({ mode: "inline", placement: "right", onOpenChange });
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("ne vole pas le focus à l'ouverture", () => {
    renderDrawer({ mode: "inline", placement: "right" });
    const region = screen.getByRole("region", { name: "Test drawer" });
    expect(region.contains(document.activeElement)).toBe(false);
  });

  it("DrawerHeader rend un <h2> en non modal", () => {
    render(
      <Drawer isOpen onOpenChange={vi.fn()} mode="inline" placement="right" aria-label="Filtres">
        <DrawerHeader>Filtres</DrawerHeader>
        <DrawerBody>contenu</DrawerBody>
      </Drawer>
    );
    const heading = screen.getByRole("heading", { name: "Filtres", level: 2 });
    expect(heading.tagName).toBe("H2");
  });

  it("avertit et retombe en modal pour placement top/bottom", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    renderDrawer({ mode: "inline", placement: "bottom" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"left"'));
    warn.mockRestore();
  });

  it("avertit que swipeable est sans effet en inline", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    renderDrawer({ mode: "inline", placement: "right", swipeable: true });
    expect(screen.getByRole("region", { name: "Test drawer" })).toBeInTheDocument();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("swipeable"));
    warn.mockRestore();
  });
});

describe("Drawer — couloir de scrollbar de la page", () => {
  const root = () => document.documentElement;
  const gutter = () => root().style.getPropertyValue("scrollbar-gutter");

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should release the page scrollbar gutter while a modal drawer is open", () => {
    // React Aria pose `scrollbar-gutter: stable` sur <html> : le voile s'arrête avant ce
    // couloir et laisse une bande blanche. Le Drawer le libère tant qu'il est ouvert.
    const { unmount } = renderDrawer({ isOpen: true });
    expect(gutter()).toBe("auto");
    unmount();
    expect(gutter()).toBe("");
  });

  it("should not touch the page scrollbar gutter when closed or non modal", () => {
    renderDrawer({ isOpen: false });
    expect(gutter()).toBe("");
    const { unmount } = renderDrawer({ isOpen: true, mode: "inline", placement: "right" });
    expect(gutter()).toBe("");
    unmount();
  });

  it("should pad the page by the scrollbar width so its content does not shift", () => {
    // Fenêtre de 1200 px, <html> de 1185 px : barre de défilement de 15 px.
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(1200);
    vi.spyOn(root(), "getBoundingClientRect").mockReturnValue({ width: 1185 } as DOMRect);
    const { unmount } = renderDrawer({ isOpen: true });
    expect(root().style.paddingRight).toBe("15px");
    unmount();
    expect(root().style.paddingRight).toBe("");
  });

  it("should compensate only once for stacked drawers", () => {
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(1200);
    vi.spyOn(root(), "getBoundingClientRect").mockReturnValue({ width: 1185 } as DOMRect);
    const first = renderDrawer({ isOpen: true });
    const second = renderDrawer({ isOpen: true });
    expect(root().style.paddingRight).toBe("15px");
    second.unmount();
    expect(root().style.paddingRight).toBe("15px");
    first.unmount();
    expect(root().style.paddingRight).toBe("");
    expect(gutter()).toBe("");
  });

  it("should not pad the page when the scrollbar takes no room", () => {
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(1200);
    vi.spyOn(root(), "getBoundingClientRect").mockReturnValue({ width: 1200 } as DOMRect);
    const { unmount } = renderDrawer({ isOpen: true });
    expect(root().style.paddingRight).toBe("");
    unmount();
  });
});

describe("Drawer — zone défilante", () => {
  // Le corps est un `ScrollArea`, pas la couche CSS partagée. Les noms de
  // classe sont bruts en test (`classNameStrategy: "non-scoped"`).
  const css = readFileSync("src/components/Drawer/Drawer.module.css", "utf8")
    // Les commentaires citent volontairement l'ancienne couche : on les ignore.
    .replace(/\/\*[\s\S]*?\*\//g, "");

  // `renderDrawer` pose les enfants directement dans le panneau : la zone
  // défilante n'existe que si on monte un `DrawerBody`.
  function renderCorps() {
    render(
      <DrawerProvider>
        <Drawer isOpen onOpenChange={vi.fn()} aria-label="Test drawer">
          <DrawerBody>
            <p>Corps défilant</p>
          </DrawerBody>
        </Drawer>
      </DrawerProvider>
    );
    return screen.getByText("Corps défilant").closest(".body");
  }

  it("should hand the scrolling to a ScrollArea, not to the shared layer", () => {
    const racine = renderCorps();
    expect(racine).not.toBeNull();
    expect(racine).toHaveClass("root");
    expect(racine).not.toHaveClass("scrollable");
    expect(racine).not.toHaveClass("themed");
  });

  it("should show overflow shadows, the only cue left once the thumb fades", () => {
    // `visibility="auto"` efface le pouce au repos : ce sont les ombres qui
    // disent qu'il reste du contenu, y compris au doigt où il n'y a pas de survol.
    expect(renderCorps()?.querySelector(".viewport")).toHaveClass("shadows");
  });

  it("should keep the padding inside the scroller, on the content", () => {
    renderCorps();
    const contenu = screen.getByText("Corps défilant").parentElement;
    expect(contenu).toHaveClass("bodyContent");
    expect(contenu?.parentElement).toHaveClass("viewport");
  });

  it("should repaint the overflow masks in the panel colour", () => {
    // Sans ce jeton les masques tirent vers `--surface-default`,
    // qui n'est pas la couleur du panneau — ils jureraient sur le tiroir.
    expect(css).toMatch(/\.body\s*\{[^}]*--scroll-shadow-surface:\s*var\(--drawer-color-surface\)/);
  });

  it("should draw no scrollbar of its own", () => {
    expect(css).not.toMatch(/scrollbar/);
    expect(css).not.toMatch(/overflow-y/);
  });
});
