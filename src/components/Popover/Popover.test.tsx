// Tests unitaires du composant Popover
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Button, DialogTrigger, Dialog } from "react-aria-components";
import { Popover } from "./Popover";

function renderPopover() {
  return render(
    <DialogTrigger>
      <Button>Open</Button>
      <Popover>
        <Dialog aria-label="Test popover">
          <p>Content</p>
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}

describe("Popover", () => {
  describe("rendu de base", () => {
    it("should have displayName set to Popover", () => {
      expect(Popover.displayName).toBe("Popover");
    });

    it("should not be visible by default", () => {
      renderPopover();
      expect(screen.queryByText("Content")).not.toBeInTheDocument();
    });
  });

  describe("interaction", () => {
    it("should open on trigger click", async () => {
      renderPopover();
      await userEvent.click(screen.getByRole("button", { name: "Open" }));
      expect(screen.getByText("Content")).toBeInTheDocument();
    });

    it("should close on Escape", async () => {
      renderPopover();
      await userEvent.click(screen.getByRole("button", { name: "Open" }));
      expect(screen.getByText("Content")).toBeInTheDocument();
      await userEvent.keyboard("{Escape}");
      expect(screen.queryByText("Content")).not.toBeInTheDocument();
    });
  });

  describe("prop className", () => {
    it("should append custom className", async () => {
      render(
        <DialogTrigger>
          <Button>Open</Button>
          <Popover className="custom">
            <Dialog aria-label="Test">
              <p>Content</p>
            </Dialog>
          </Popover>
        </DialogTrigger>
      );
      await userEvent.click(screen.getByRole("button", { name: "Open" }));
      const dialog = screen.getByRole("dialog");
      expect(dialog.closest("[class*='popover']")).toHaveClass("custom");
    });
  });

  describe("surface et mouvement", () => {
    it("should carry the shared surface and its enter and exit motion", async () => {
      renderPopover();
      await userEvent.click(screen.getByRole("button", { name: "Open" }));
      const popover = screen.getByRole("dialog").closest("[class*='popover']");
      expect(popover).toHaveClass("surface", "motion");
    });

    it("should declare no duration and no easing outside the tokens", () => {
      const css = ["Popover.module.css", "PopoverSurface.module.css"]
        .map((file) => readFileSync(new URL(file, import.meta.url), "utf8"))
        .join("\n");
      expect(css).not.toMatch(/\d+m?s\b/);
      expect(css).not.toMatch(/\bease(-in|-out|-in-out)?\b/);
      expect(css).toMatch(/prefers-reduced-motion: reduce/);
    });
  });
});

describe("Popover — zone défilante", () => {
  async function ouvrir(props: { isScrollable?: boolean } = {}) {
    render(
      <DialogTrigger>
        <Button>Open</Button>
        <Popover {...props}>
          <Dialog aria-label="Test popover">
            <p>Content</p>
          </Dialog>
        </Popover>
      </DialogTrigger>
    );
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    return screen.getByRole("dialog").closest("[class*='popover']");
  }

  it("should put its content in a ScrollArea by default", async () => {
    const pop = await ouvrir();
    expect(pop).toHaveClass("hasScroll");
    const viewport = pop?.querySelector(".viewport");
    expect(viewport).not.toBeNull();
    // `visibility="auto"` efface le pouce au repos : les ombres portent le
    // signal « il reste du contenu ».
    expect(viewport).toHaveClass("shadows");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("should hand the scrolling back to the content when asked", async () => {
    // Une collection React Aria DOIT rester son propre défileur : après avoir
    // amené l'élément focalisé dans la vue, `scrollIntoViewport` recentre la
    // collection dans ses parents défilants. Inerte quand la collection EST
    // le défileur, destructeur sinon — l'élément focalisé quitte l'écran.
    const pop = await ouvrir({ isScrollable: false });
    expect(pop).not.toHaveClass("hasScroll");
    expect(pop?.querySelector(".viewport")).toBeNull();
    expect(screen.getByText("Content")).toBeInTheDocument();
  });

  it("should draw no scrollbar of its own", () => {
    const css = readFileSync("src/components/Popover/Popover.module.css", "utf8")
      // Les commentaires citent volontairement l'ancienne couche.
      .replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).not.toMatch(/scrollbar/);
    expect(css).not.toMatch(/overflow-y/);
  });
});

describe("Popover.Trigger", () => {
  function renderTrigger(props: { onOpenChange?: (isOpen: boolean) => void } = {}) {
    return render(
      <Popover.Trigger {...props}>
        <Button>Ouvrir</Button>
        <Popover aria-label="Détails">
          <p>Contenu</p>
        </Popover>
      </Popover.Trigger>
    );
  }

  it("should open the popover as a named dialog when the trigger is pressed", async () => {
    renderTrigger();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Ouvrir" }));
    expect(screen.getByRole("dialog", { name: "Détails" })).toHaveTextContent("Contenu");
  });

  it("should close on Escape and call onOpenChange when the state changes", async () => {
    const changes: boolean[] = [];
    renderTrigger({ onOpenChange: (isOpen) => changes.push(isOpen) });
    await userEvent.click(screen.getByRole("button", { name: "Ouvrir" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(changes).toEqual([true, false]);
  });

  it("should not add a dialog when the Popover is used outside Popover.Trigger", async () => {
    render(
      <DialogTrigger>
        <Button>Open</Button>
        <Popover>
          <Dialog aria-label="Externe">
            <p>Content</p>
          </Dialog>
        </Popover>
      </DialogTrigger>
    );
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
  });

  it("should have displayName set to Popover.Trigger", () => {
    expect(Popover.Trigger.displayName).toBe("Popover.Trigger");
  });
});
