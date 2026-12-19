// Tests unitaires du composant Card et de CardGroup
import { readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Card } from "./Card";
import { CardGroup } from "./CardGroup";

describe("Card", () => {
  describe("rendu de base", () => {
    it("should render children", () => {
      render(<Card>Contenu</Card>);
      expect(screen.getByText("Contenu")).toBeInTheDocument();
    });

    it("should have displayName set to Card", () => {
      expect(Card.displayName).toBe("Card");
    });

    it("should render as a div without role or tabIndex when static", () => {
      const { container } = render(<Card>x</Card>);
      const card = container.firstElementChild;
      expect(card?.tagName).toBe("DIV");
      expect(card).not.toHaveAttribute("role");
      expect(card).not.toHaveAttribute("tabindex");
      expect(card).not.toHaveAttribute("data-interactive");
    });

    it("should apply card, outlined and color-neutral classes by default", () => {
      const { container } = render(<Card>x</Card>);
      expect(container.firstElementChild).toHaveClass("card", "outlined", "color-neutral");
    });

    it("should append custom className", () => {
      const { container } = render(<Card className="custom">x</Card>);
      expect(container.firstElementChild).toHaveClass("custom");
    });
  });

  describe("prop appearance", () => {
    it.each([["outlined"], ["raised"], ["subtle"], ["bold"]] as const)(
      "should apply class %s when appearance=%s",
      (appearance) => {
        const { container } = render(<Card appearance={appearance}>x</Card>);
        expect(container.firstElementChild).toHaveClass(appearance);
      }
    );

    it("should not apply a color class when appearance=raised", () => {
      const { container } = render(<Card appearance="raised">x</Card>);
      expect(container.firstElementChild?.className).not.toMatch(/color-/);
    });

    it("should refuse color with appearance=raised at type level", () => {
      // @ts-expect-error La carte raised est neutre : `color` n'est pas accepté.
      const { container } = render(<Card appearance="raised" color="success" />);
      expect(container.firstElementChild).not.toHaveClass("color-success");
    });
  });

  describe("prop color", () => {
    it.each([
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
    ] as const)("should apply color-%s class", (color) => {
      const { container } = render(<Card color={color}>x</Card>);
      expect(container.firstElementChild).toHaveClass(`color-${color}`);
    });
  });

  describe("carte-lien (href)", () => {
    it("should cover the card with a link without wrapping the content", () => {
      const { container } = render(<Card href="/rapports">Rapport mensuel</Card>);
      const link = screen.getByRole("link", { name: "Rapport mensuel" });
      expect(link.tagName).toBe("A");
      expect(link).toHaveAttribute("href", "/rapports");
      expect(link).toHaveClass("action");
      expect(link).toBeEmptyDOMElement();
      expect(container.firstElementChild).toHaveAttribute("data-interactive");
    });

    it("should keep the semantics of the content", () => {
      render(
        <Card href="/rapports">
          <h3>Rapport mensuel</h3>
          <ul>
            <li>Mars</li>
          </ul>
        </Card>
      );
      expect(screen.getByRole("heading", { name: "Rapport mensuel" })).toBeInTheDocument();
      expect(screen.getByRole("listitem")).toBeInTheDocument();
    });

    it("should name the link after the first heading of the content", () => {
      render(
        <Card href="/rapports">
          <h3>Rapport mensuel</h3>
          <p>12 pages, mis à jour hier</p>
        </Card>
      );
      expect(screen.getByRole("link", { name: "Rapport mensuel" })).toBeInTheDocument();
    });

    it("should prefer aria-labelledby over the first heading", () => {
      render(
        <Card href="/rapports" aria-labelledby="nom">
          <h3>Rapport</h3>
          <p id="nom">Rapport de mars</p>
        </Card>
      );
      expect(screen.getByRole("link", { name: "Rapport de mars" })).toBeInTheDocument();
    });

    it("should take precedence over onPress", () => {
      render(
        <Card href="/rapports" onPress={() => {}}>
          x
        </Card>
      );
      expect(screen.getByRole("link")).toBeInTheDocument();
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("should forward target and rel", () => {
      render(
        <Card href="https://example.com" target="_blank" rel="noopener noreferrer">
          x
        </Card>
      );
      const link = screen.getByRole("link");
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    });
  });

  describe("carte-bouton (onPress)", () => {
    it("should cover the card with a native button", () => {
      const { container } = render(<Card onPress={() => {}}>x</Card>);
      const button = screen.getByRole("button", { name: "x" });
      expect(button.tagName).toBe("BUTTON");
      expect(button).toHaveClass("action");
      expect(container.firstElementChild).toHaveAttribute("data-interactive");
    });

    it("should call onPress on click", async () => {
      const onPress = vi.fn();
      render(<Card onPress={onPress}>x</Card>);
      await userEvent.click(screen.getByRole("button"));
      expect(onPress).toHaveBeenCalledOnce();
    });

    it("should call onPress on Enter and Space", async () => {
      const onPress = vi.fn();
      render(<Card onPress={onPress}>x</Card>);
      screen.getByRole("button").focus();
      await userEvent.keyboard("{Enter}");
      await userEvent.keyboard(" ");
      expect(onPress).toHaveBeenCalledTimes(2);
    });

    it("should set data-hovered on the card on hover", async () => {
      const { container } = render(<Card onPress={() => {}}>x</Card>);
      await userEvent.hover(screen.getByRole("button"));
      expect(container.firstElementChild).toHaveAttribute("data-hovered");
    });

    it("should use aria-label as accessible name", () => {
      render(
        <Card onPress={() => {}} aria-label="Ouvrir le rapport">
          x
        </Card>
      );
      expect(screen.getByRole("button", { name: "Ouvrir le rapport" })).toBeInTheDocument();
    });

    it("should keep a secondary action usable inside the card", async () => {
      const onPress = vi.fn();
      const onMenu = vi.fn();
      render(
        <Card onPress={onPress} aria-label="Ouvrir le rapport">
          <button type="button" onClick={onMenu}>
            Plus
          </button>
        </Card>
      );
      await userEvent.click(screen.getByRole("button", { name: "Plus" }));
      expect(onMenu).toHaveBeenCalledOnce();
      expect(onPress).not.toHaveBeenCalled();
    });

    it("should be disabled and not call onPress when isDisabled", async () => {
      const onPress = vi.fn();
      const { container } = render(
        <Card onPress={onPress} isDisabled>
          x
        </Card>
      );
      const button = screen.getByRole("button");
      expect(button).toBeDisabled();
      expect(container.firstElementChild).toHaveAttribute("data-disabled");
      await userEvent.click(button);
      expect(onPress).not.toHaveBeenCalled();
    });
  });

  describe("isDisabled (statique)", () => {
    it("should apply disabled class and expose a disabled group", () => {
      const { container } = render(<Card isDisabled>x</Card>);
      expect(container.firstElementChild).toHaveClass("disabled");
      expect(screen.getByRole("group")).toHaveAttribute("aria-disabled", "true");
    });

    it("should not expose a group role when enabled", () => {
      render(<Card>x</Card>);
      expect(screen.queryByRole("group")).not.toBeInTheDocument();
    });

    it("should block clicks and keyboard activation of the controls it contains", async () => {
      const onClick = vi.fn();
      render(
        <Card isDisabled>
          <button type="button" onClick={onClick}>
            Valider
          </button>
        </Card>
      );
      const button = screen.getByRole("button", { name: "Valider" });
      await userEvent.click(button);
      button.focus();
      await userEvent.keyboard("{Enter}");
      await userEvent.keyboard(" ");
      expect(onClick).not.toHaveBeenCalled();
    });

    it("should let Tab go through the card", async () => {
      render(
        <>
          <Card isDisabled>
            <button type="button">Dedans</button>
          </Card>
          <button type="button">Après</button>
        </>
      );
      screen.getByRole("button", { name: "Dedans" }).focus();
      await userEvent.tab();
      expect(screen.getByRole("button", { name: "Après" })).toHaveFocus();
    });
  });

  describe("drag", () => {
    it("should not render a drag handle by default", () => {
      const { container } = render(<Card>x</Card>);
      expect(container.querySelector(".dragArea")).not.toBeInTheDocument();
    });

    it.each([
      ["top", "dragTop"],
      ["left", "dragLeft"],
    ] as const)("should render a keyboard-accessible handle when drag=%s", (drag, className) => {
      const { container } = render(<Card drag={drag}>x</Card>);
      expect(container.firstElementChild).toHaveClass(className);
      const handle = screen.getByRole("button", { name: /Déplacer la carte/ });
      expect(handle).toHaveAttribute("tabindex", "0");
      expect(container.querySelector(".content")).toHaveTextContent("x");
    });

    it("should rotate the icon only when drag=top", () => {
      const { container, rerender } = render(<Card drag="top">x</Card>);
      expect(container.querySelector(".dragIconRotated")).toBeInTheDocument();
      rerender(<Card drag="left">x</Card>);
      expect(container.querySelector(".dragIconRotated")).not.toBeInTheDocument();
    });

    it("should ignore onPress and href when draggable (the handle is the only target)", () => {
      render(
        <Card drag="top" onPress={() => {}} href="/x">
          x
        </Card>
      );
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
      expect(screen.getAllByRole("button")).toHaveLength(1);
    });

    it("should call onDrag and onDragEnd and toggle data-dragging", () => {
      const onDrag = vi.fn();
      const onDragEnd = vi.fn();
      const { container } = render(
        <Card drag="top" onDrag={onDrag} onDragEnd={onDragEnd}>
          x
        </Card>
      );
      const card = container.firstElementChild!;
      const handle = container.querySelector(".dragArea")!;
      const dataTransfer = {
        setData: vi.fn(),
        setDragImage: vi.fn(),
        items: { add: vi.fn() },
        effectAllowed: "all",
        dropEffect: "none",
      };
      fireEvent.dragStart(handle, { dataTransfer, clientX: 0, clientY: 0 });
      expect(onDrag).toHaveBeenCalledOnce();
      expect(card).toHaveAttribute("data-dragging");
      fireEvent.dragEnd(handle, { dataTransfer, clientX: 0, clientY: 0 });
      expect(onDragEnd).toHaveBeenCalledOnce();
      expect(card).not.toHaveAttribute("data-dragging");
    });

    it("should name the handle with dragLabel", () => {
      render(
        <Card drag="left" dragLabel="Move card">
          x
        </Card>
      );
      expect(screen.getByRole("button", { name: /Move card/ })).toBeInTheDocument();
    });

    it("should not render a handle when disabled", () => {
      const { container } = render(
        <Card drag="top" isDisabled>
          x
        </Card>
      );
      expect(container.querySelector(".dragArea")).not.toBeInTheDocument();
    });
  });

  describe("isLoading", () => {
    it("should show a loading status, hide children and set aria-busy", () => {
      const { container } = render(<Card isLoading>Contenu réel</Card>);
      expect(screen.getByRole("status", { name: "Chargement…" })).toBeInTheDocument();
      expect(screen.queryByText("Contenu réel")).not.toBeInTheDocument();
      expect(container.firstElementChild).toHaveAttribute("aria-busy", "true");
    });

    it("should name the loading status with loadingLabel", () => {
      render(<Card isLoading loadingLabel="Loading…" />);
      expect(screen.getByRole("status", { name: "Loading…" })).toBeInTheDocument();
    });

    it("should render a custom skeleton instead of the three default lines", () => {
      const { container } = render(
        <Card isLoading skeleton={<span data-testid="forme">forme</span>} />
      );
      expect(screen.getByRole("status")).toContainElement(screen.getByTestId("forme"));
      expect(container.querySelector(".skeleton")).toBeNull();
    });

    it("should not be actionable when loading", () => {
      render(
        <Card isLoading onPress={() => {}} href="/x">
          x
        </Card>
      );
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });
  });
});

describe("CardGroup", () => {
  it("should render radios in single selection mode", async () => {
    const onChange = vi.fn();
    render(
      <CardGroup selectionMode="single" aria-label="Formule" onChange={onChange}>
        <Card value="essentiel">Essentiel</Card>
        <Card value="pro">Pro</Card>
      </CardGroup>
    );
    expect(screen.getByRole("radiogroup", { name: "Formule" })).toBeInTheDocument();
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(2);
    await userEvent.click(screen.getByText("Pro"));
    expect(onChange).toHaveBeenCalledWith("pro");
    expect(screen.getByRole("radio", { name: "Pro" })).toBeChecked();
  });

  it("should render checkboxes in multiple selection mode", async () => {
    const onChange = vi.fn();
    render(
      <CardGroup selectionMode="multiple" aria-label="Options" onChange={onChange}>
        <Card value="a">Option A</Card>
        <Card value="b">Option B</Card>
      </CardGroup>
    );
    await userEvent.click(screen.getByText("Option A"));
    await userEvent.click(screen.getByText("Option B"));
    expect(onChange).toHaveBeenLastCalledWith(["a", "b"]);
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
  });

  it("should mark the selected card with data-selected", () => {
    render(
      <CardGroup selectionMode="single" aria-label="Formule" defaultValue="pro">
        <Card value="essentiel">Essentiel</Card>
        <Card value="pro">Pro</Card>
      </CardGroup>
    );
    const pro = screen.getByText("Pro").closest(".card");
    const essentiel = screen.getByText("Essentiel").closest(".card");
    expect(pro).toHaveAttribute("data-selected");
    expect(essentiel).not.toHaveAttribute("data-selected");
  });

  it("should show a selection indicator on every card, checked on the selected one", () => {
    render(
      <CardGroup selectionMode="single" aria-label="Formule" defaultValue="pro">
        <Card value="essentiel">Essentiel</Card>
        <Card value="pro">Pro</Card>
      </CardGroup>
    );
    const pro = screen.getByText("Pro").closest(".card")!;
    const essentiel = screen.getByText("Essentiel").closest(".card")!;
    expect(pro.querySelector(".indicator")).toHaveClass("indicatorRadio");
    expect(pro.querySelector(".indicator svg")).toBeInTheDocument();
    expect(essentiel.querySelector(".indicator")).toBeInTheDocument();
    expect(essentiel.querySelector(".indicator svg")).not.toBeInTheDocument();
    expect(pro.querySelector(".indicator")).toHaveAttribute("aria-hidden", "true");
  });

  it("should use a square indicator in multiple selection mode", () => {
    const { container } = render(
      <CardGroup selectionMode="multiple" aria-label="Options">
        <Card value="a">Option A</Card>
      </CardGroup>
    );
    expect(container.querySelector(".indicator")).not.toHaveClass("indicatorRadio");
  });

  it("should hide the indicator when selectionIndicator=none", () => {
    const { container } = render(
      <CardGroup selectionMode="multiple" aria-label="Options" selectionIndicator="none">
        <Card value="a">Option A</Card>
      </CardGroup>
    );
    expect(container.querySelector(".indicator")).toBeNull();
  });

  it("should warn when a selectable card contains an interactive element", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <CardGroup selectionMode="multiple" aria-label="Options">
        <Card value="a">
          <button type="button">Détails</button>
        </Card>
      </CardGroup>
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[Card]"));
    warn.mockRestore();
  });

  it("should disable every card when the group is disabled", () => {
    render(
      <CardGroup selectionMode="multiple" aria-label="Options" isDisabled>
        <Card value="a">Option A</Card>
      </CardGroup>
    );
    expect(screen.getByRole("checkbox")).toBeDisabled();
  });
});

describe("Card content layer", () => {
  it("should wrap the children in the clipped content layer", () => {
    render(<Card>Contenu</Card>);
    const layer = screen.getByText("Contenu");
    expect(layer).toHaveClass("content");
    expect(layer.parentElement).toHaveClass("card");
  });

  it("should render the decoration outside the content layer", () => {
    render(<Card decoration={<span>Nouveau</span>}>Contenu</Card>);
    const decoration = screen.getByText("Nouveau").parentElement;
    expect(decoration).toHaveClass("decoration");
    expect(decoration?.parentElement).toHaveClass("card");
    expect(screen.getByText("Contenu")).not.toContainElement(screen.getByText("Nouveau"));
  });

  it("should not render a decoration layer when none is given", () => {
    const { container } = render(<Card>Contenu</Card>);
    expect(container.querySelector(".decoration")).toBeNull();
  });

  it("should keep the loading skeleton inside the content layer", () => {
    const { container } = render(<Card isLoading>Contenu</Card>);
    expect(container.querySelector(".skeleton")?.parentElement).toHaveClass("content");
  });
});

describe("Card styles", () => {
  const css = readFileSync("src/components/Card/Card.module.css", "utf8");

  it("should give the outlined card an opaque surface with hover and press states", () => {
    expect(css).toMatch(/\.card \{[^}]*--_bg: var\(--card-color-outlined-surface-default\);/);
    expect(css).toMatch(
      /\.outlined \{[^}]*--_bg-hovered: var\(--card-color-outlined-surface-hovered\);/
    );
    expect(css).toMatch(
      /\.outlined \{[^}]*--_bg-pressed: var\(--card-color-outlined-surface-pressed\);/
    );
  });

  it("should not react by elevation nor use the deprecated elevation tokens", () => {
    expect(css).not.toContain("--card-elevation-outlined");
    expect(css).not.toContain("user-select");
  });

  it("should draw the focus ring in CSS so that it follows the card radius", () => {
    expect(css).toMatch(
      /\.action\[data-focus-visible\] \{\s*outline: var\(--border-width-focused\)/
    );
  });

  it("should give the drag handle a minimal target size", () => {
    expect(css).toMatch(/\.dragArea \{[^}]*min-height: var\(--card-drag-handle-size-target\);/);
  });

  it("should redirect neutral text, icon and border tokens on a bold card", () => {
    for (const token of [
      "--text-neutral-boldest-default",
      "--text-neutral-bold-default",
      "--text-neutral-subtle-default",
      "--text-neutral-subtlest-default",
      "--text-comete-primary-bold-default",
      "--icon-neutral-boldest",
      "--border-neutral-subtle",
    ]) {
      expect(css).toContain(`${token}: var(--_`);
    }
  });
});
