// Tests unitaires du composant Code
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Code } from "./Code";

describe("Code", () => {
  describe("rendu de base", () => {
    it("should render children", () => {
      render(<Code>font-size</Code>);
      expect(screen.getByText("font-size")).toBeInTheDocument();
    });

    it("should have displayName set to Code", () => {
      expect(Code.displayName).toBe("Code");
    });

    it("should render as a code element", () => {
      const { container } = render(<Code>x</Code>);
      expect(container.firstElementChild?.tagName).toBe("CODE");
    });

    it("should apply code class", () => {
      const { container } = render(<Code>x</Code>);
      expect(container.firstElementChild).toHaveClass("code");
    });
  });

  describe("prop className", () => {
    it("should append custom className", () => {
      const { container } = render(<Code className="custom">x</Code>);
      expect(container.firstElementChild).toHaveClass("code", "custom");
    });
  });

  describe("cliquable", () => {
    it("should stay a static code element without onPress", () => {
      render(<Code isSelected>x</Code>);
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("should render a button wrapping a code element when onPress is set", () => {
      render(<Code onPress={() => {}}>Jours de congé payés</Code>);
      const button = screen.getByRole("button", { name: "Jours de congé payés" });
      expect(button.querySelector("code")).toBeInTheDocument();
      expect(button).toHaveClass("code", "interactive");
    });

    it("should call onPress when clicked", async () => {
      const onPress = vi.fn();
      render(<Code onPress={onPress}>x</Code>);
      await userEvent.click(screen.getByRole("button"));
      expect(onPress).toHaveBeenCalledOnce();
    });

    it("should call onPress with the keyboard", async () => {
      const onPress = vi.fn();
      render(<Code onPress={onPress}>x</Code>);
      await userEvent.tab();
      await userEvent.keyboard("{Enter}");
      expect(onPress).toHaveBeenCalledOnce();
    });

    it("should announce the selected state with aria-pressed", () => {
      render(
        <Code onPress={() => {}} isSelected>
          x
        </Code>
      );
      const button = screen.getByRole("button");
      expect(button).toHaveAttribute("aria-pressed", "true");
      expect(button).toHaveAttribute("data-selected");
    });

    it("should not set aria-pressed when isSelected is not provided", () => {
      render(<Code onPress={() => {}}>x</Code>);
      expect(screen.getByRole("button")).not.toHaveAttribute("aria-pressed");
    });

    it("should not call onPress when disabled", async () => {
      const onPress = vi.fn();
      render(
        <Code onPress={onPress} isDisabled>
          x
        </Code>
      );
      await userEvent.click(screen.getByRole("button"));
      expect(onPress).not.toHaveBeenCalled();
      expect(screen.getByRole("button")).toBeDisabled();
    });

    it("should use aria-label as the accessible name", () => {
      render(
        <Code onPress={() => {}} aria-label="Insérer Jours de congé payés">
          Jours de congé payés
        </Code>
      );
      expect(
        screen.getByRole("button", { name: "Insérer Jours de congé payés" })
      ).toBeInTheDocument();
    });
  });
});
