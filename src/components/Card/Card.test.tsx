// Tests unitaires du composant Card et de CardGroup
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

    it("should ignore color when appearance=raised", () => {
      const { container } = render(
        <Card appearance="raised" color="success">
          x
        </Card>
      );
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
    it("should render the whole card as a link", () => {
      render(<Card href="/rapports">Rapport mensuel</Card>);
      const link = screen.getByRole("link", { name: "Rapport mensuel" });
      expect(link.tagName).toBe("A");
      expect(link).toHaveAttribute("href", "/rapports");
      expect(link).toHaveAttribute("data-interactive");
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
    it("should render role=button, focusable", () => {
      render(<Card onPress={() => {}}>x</Card>);
      const card = screen.getByRole("button");
      expect(card).toHaveAttribute("tabindex", "0");
      expect(card).toHaveAttribute("data-interactive");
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

    it("should set data-hovered on hover", async () => {
      render(<Card onPress={() => {}}>x</Card>);
      const card = screen.getByRole("button");
      await userEvent.hover(card);
      expect(card).toHaveAttribute("data-hovered");
    });

    it("should use aria-label as accessible name", () => {
      render(
        <Card onPress={() => {}} aria-label="Ouvrir le rapport">
          x
        </Card>
      );
      expect(screen.getByRole("button", { name: "Ouvrir le rapport" })).toBeInTheDocument();
    });

    it("should be disabled and not call onPress when isDisabled", async () => {
      const onPress = vi.fn();
      render(
        <Card onPress={onPress} isDisabled>
          x
        </Card>
      );
      const card = screen.getByRole("button");
      expect(card).toHaveAttribute("aria-disabled", "true");
      expect(card).toHaveAttribute("data-disabled");
      await userEvent.click(card);
      expect(onPress).not.toHaveBeenCalled();
    });
  });

  describe("isDisabled (statique)", () => {
    it("should apply disabled class and aria-disabled", () => {
      const { container } = render(<Card isDisabled>x</Card>);
      expect(container.firstElementChild).toHaveClass("disabled");
      expect(container.firstElementChild).toHaveAttribute("aria-disabled", "true");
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
