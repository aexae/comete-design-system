// Tests unitaires du composant Field
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { TextField } from "../TextField/TextField";
import { DensityProvider } from "../../contexts/DensityContext";
import { Field } from "./Field";

describe("Field", () => {
  describe("rendu de base", () => {
    it("should render children", () => {
      render(<Field>Content</Field>);
      expect(screen.getByText("Content")).toBeInTheDocument();
    });

    it("should have displayName set to Field", () => {
      expect(Field.displayName).toBe("Field");
    });

    it("should apply field class", () => {
      const { container } = render(<Field>x</Field>);
      expect(container.firstElementChild).toHaveClass("field");
    });
  });

  describe("prop label", () => {
    it("should display label text", () => {
      render(<Field label="Nom">x</Field>);
      expect(screen.getByText("Nom")).toBeInTheDocument();
    });

    it("should not render label when undefined", () => {
      const { container } = render(<Field>x</Field>);
      expect(container.querySelector(".label")).not.toBeInTheDocument();
    });
  });

  describe("prop isRequired", () => {
    it("should display asterisk when required", () => {
      render(
        <Field label="Nom" isRequired>
          x
        </Field>
      );
      expect(screen.getByText("*")).toBeInTheDocument();
    });

    it("should not display asterisk without label", () => {
      const { container } = render(<Field isRequired>x</Field>);
      expect(container.querySelector(".required")).not.toBeInTheDocument();
    });
  });

  describe("prop message", () => {
    it("should display message text", () => {
      render(<Field message="Helper text">x</Field>);
      expect(screen.getByText("Helper text")).toBeInTheDocument();
    });

    it("should apply neutral class by default", () => {
      const { container } = render(<Field message="msg">x</Field>);
      expect(container.querySelector(".message")).toHaveClass("neutral");
    });

    it("should apply critical class", () => {
      const { container } = render(
        <Field message="Error" messageType="critical">
          x
        </Field>
      );
      expect(container.querySelector(".message")).toHaveClass("critical");
    });

    it("should apply success class", () => {
      const { container } = render(
        <Field message="OK" messageType="success">
          x
        </Field>
      );
      expect(container.querySelector(".message")).toHaveClass("success");
    });

    it("should not render message when undefined", () => {
      const { container } = render(<Field>x</Field>);
      expect(container.querySelector(".message")).not.toBeInTheDocument();
    });
  });

  describe("prop className", () => {
    it("should append custom className", () => {
      const { container } = render(<Field className="custom">x</Field>);
      expect(container.firstElementChild).toHaveClass("field", "custom");
    });
  });
  describe("rattachement au contrôle", () => {
    it("should render the label as a native label linked to the input", () => {
      render(
        <Field label="Nom">
          <input />
        </Field>
      );
      const label = screen.getByText("Nom");
      const input = screen.getByRole("textbox");
      expect(label.tagName).toBe("LABEL");
      expect(label).toHaveAttribute("for", input.id);
      expect(screen.getByLabelText("Nom")).toBe(input);
    });

    it("should focus the input when the label text is clicked", async () => {
      render(
        <Field label="Nom">
          <TextField />
        </Field>
      );
      await userEvent.click(screen.getByText("Nom"));
      expect(screen.getByRole("textbox")).toHaveFocus();
    });

    it("should focus a button control without activating it when the label is clicked", async () => {
      const onClick = vi.fn();
      render(
        <Field label="Pays">
          <button type="button" onClick={onClick}>
            Choisir
          </button>
        </Field>
      );
      await userEvent.click(screen.getByText("Pays"));
      expect(screen.getByRole("button", { name: "Pays" })).toHaveFocus();
      expect(onClick).not.toHaveBeenCalled();
    });

    it("should name a TextField after the visible label", () => {
      render(
        <Field label="Nom">
          <TextField />
        </Field>
      );
      expect(screen.getByRole("textbox", { name: "Nom" })).toBeInTheDocument();
    });

    it("should keep the caller id on the control", () => {
      render(
        <Field label="Nom">
          <input id="mon-id" />
        </Field>
      );
      expect(screen.getByText("Nom")).toHaveAttribute("for", "mon-id");
    });

    it("should link the message to the control with aria-describedby", () => {
      render(
        <Field label="Nom" message="Aide">
          <input />
        </Field>
      );
      const message = screen.getByText("Aide");
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-describedby", message.id);
    });

    it("should keep an existing aria-describedby", () => {
      render(
        <Field label="Nom" message="Aide">
          <input aria-describedby="autre" />
        </Field>
      );
      const described = screen.getByRole("textbox").getAttribute("aria-describedby");
      expect(described).toContain("autre");
      expect(described).toContain(screen.getByText("Aide").id);
    });

    it("should announce the required state", () => {
      render(
        <Field label="Nom" isRequired>
          <input />
        </Field>
      );
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-required", "true");
    });

    it("should announce the required state on a TextField without native validation", () => {
      render(
        <Field label="Nom" isRequired>
          <TextField />
        </Field>
      );
      const input = screen.getByRole("textbox");
      expect(input).toHaveAttribute("aria-required", "true");
      expect(input).not.toHaveAttribute("required");
    });

    it("should announce the error state and render the message as an alert", () => {
      render(
        <Field label="Nom" message="Obligatoire" messageType="critical">
          <TextField />
        </Field>
      );
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
      expect(screen.getByRole("alert")).toHaveTextContent("Obligatoire");
    });

    it("should not render an alert for a neutral message", () => {
      render(
        <Field label="Nom" message="Aide">
          <input />
        </Field>
      );
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("should hide the asterisk from assistive technologies", () => {
      render(
        <Field label="Nom" isRequired>
          <input />
        </Field>
      );
      expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("prop headingLevel", () => {
    it("should render a native label by default", () => {
      const { container } = render(<Field label="Nom">x</Field>);
      expect(container.querySelector("label")).toHaveTextContent("Nom");
      expect(screen.queryByRole("heading")).not.toBeInTheDocument();
      expect(container.firstElementChild).not.toHaveClass("fieldHeading");
    });

    it("should carry the 65ch measure on the whole field with a heading", () => {
      const { container } = render(
        <Field label="Quelle est la cause ?" headingLevel={3}>
          x
        </Field>
      );
      expect(container.firstElementChild).toHaveClass("field", "fieldHeading");
    });

    it("should render the label as a level 3 heading when headingLevel is 3", () => {
      render(
        <Field label="Quelle est la cause ?" headingLevel={3}>
          <input />
        </Field>
      );
      expect(screen.getByRole("heading", { level: 3 })).toHaveClass("label");
    });

    it("should honour headingLevel", () => {
      render(
        <Field label="Quelle est la cause ?" headingLevel={2}>
          <input />
        </Field>
      );
      expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
    });

    it("should nest the label in the heading for a single native control", () => {
      const { container } = render(
        <Field label="Quelle est la cause ?" headingLevel={3}>
          <input />
        </Field>
      );
      const heading = screen.getByRole("heading");
      const label = container.querySelector("label");
      expect(heading).toContainElement(label as HTMLElement);
      expect(label).toHaveAttribute("for", screen.getByRole("textbox").id);
      // Le rattachement natif suffit : pas d'aria-labelledby sur un contrôle DOM.
      expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-labelledby");
      expect(screen.getByRole("textbox", { name: "Quelle est la cause ?" })).toBeInTheDocument();
    });

    it("should focus a native input when its question is clicked", async () => {
      const user = userEvent.setup();
      render(
        <Field label="Quelle est la cause ?" headingLevel={3}>
          <input />
        </Field>
      );
      await user.click(screen.getByText("Quelle est la cause ?"));
      expect(screen.getByRole("textbox")).toHaveFocus();
    });

    it("should focus a TextField when its question is clicked", async () => {
      const user = userEvent.setup();
      render(
        <Field label="Quelle est la cause ?" headingLevel={3}>
          <TextField />
        </Field>
      );
      await user.click(screen.getByText("Quelle est la cause ?"));
      expect(screen.getByRole("textbox")).toHaveFocus();
    });

    it("should name a composite control from the label inside the heading", () => {
      const { container } = render(
        <Field label="Quelle est la cause ?" headingLevel={3}>
          <TextField />
        </Field>
      );
      const label = container.querySelector("label") as HTMLElement;
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-labelledby", label.id);
      expect(screen.getByRole("textbox", { name: "Quelle est la cause ?" })).toBeInTheDocument();
    });

    it("should keep the heading free of any visual change (same classes as the label)", () => {
      const { container } = render(
        <Field label="Quelle est la cause ?" headingLevel={3}>
          <input />
        </Field>
      );
      // Typographie et marges portées par le titre ; le `<label>` imbriqué n'a aucune classe.
      expect(screen.getByRole("heading")).toHaveClass("label");
      expect(container.querySelector("label")).not.toHaveAttribute("class");
    });

    it("should group several children under the heading, without any label", () => {
      const { container } = render(
        <Field label="Quels équipements ?" headingLevel={3} message="Aide">
          <input type="checkbox" aria-label="Radio" />
          <input type="checkbox" aria-label="Lampe" />
        </Field>
      );
      const heading = screen.getByRole("heading", { name: "Quels équipements ?" });
      const group = screen.getByRole("group", { name: "Quels équipements ?" });
      expect(group).toHaveAttribute("aria-labelledby", heading.id);
      expect(group).toHaveAttribute("aria-describedby", screen.getByText("Aide").id);
      expect(container.querySelector("label")).toBeNull();
    });

    it("should list the question among the headings in both cases", () => {
      render(
        <>
          <Field label="Cause ?" headingLevel={3}>
            <input />
          </Field>
          <Field label="Équipements ?" headingLevel={3}>
            <input type="checkbox" aria-label="Radio" />
            <input type="checkbox" aria-label="Lampe" />
          </Field>
        </>
      );
      expect(screen.getAllByRole("heading").map((h) => h.textContent)).toEqual([
        "Cause ?",
        "Équipements ?",
      ]);
    });
  });

  describe("astérisque collé au dernier mot", () => {
    it("should keep the last word and the asterisk in the same unbreakable element", () => {
      const { container } = render(
        <Field label="Décrivez les faits constatés" isRequired headingLevel={3}>
          x
        </Field>
      );
      const lastWord = container.querySelector(".lastWord");
      expect(lastWord).toHaveTextContent("constatés*");
      expect(container.querySelector(".label")).toHaveTextContent("Décrivez les faits constatés*");
    });

    it("should put a single-word label and its asterisk together", () => {
      const { container } = render(
        <Field label="Nom" isRequired>
          x
        </Field>
      );
      expect(container.querySelector(".lastWord")).toHaveTextContent("Nom*");
    });
  });

  describe("densité", () => {
    // Les CSS Modules sont un proxy identité en test : on vérifie les classes, qui portent les
    // tokens (`labelTouch` = --font-size-ui-s / --line-height-ui-m, `densityTouch` idem sur la saisie).
    it("should size the label like the input at touch density", () => {
      const { container } = render(
        <DensityProvider density="touch">
          <Field label="Nom">
            <TextField />
          </Field>
        </DensityProvider>
      );
      expect(screen.getByText("Nom")).toHaveClass("label", "labelTouch");
      expect(container.querySelector(".inputContainer")).toHaveClass("densityTouch");
    });

    it("should keep the 14 / 20 label at default and compact density", () => {
      const { rerender } = render(
        <Field label="Nom">
          <TextField />
        </Field>
      );
      expect(screen.getByText("Nom")).not.toHaveClass("labelTouch");
      rerender(
        <DensityProvider density="compact">
          <Field label="Nom">
            <TextField />
          </Field>
        </DensityProvider>
      );
      expect(screen.getByText("Nom")).not.toHaveClass("labelTouch");
    });

    it("should follow the child's explicit density when Field has none", () => {
      const { container } = render(
        <DensityProvider density="touch">
          <Field label="Nom">
            <TextField density="compact" />
          </Field>
        </DensityProvider>
      );
      expect(screen.getByText("Nom")).not.toHaveClass("labelTouch");
      expect(container.querySelector(".inputContainer")).toHaveClass("densityCompact");
      expect(container.querySelector(".inputContainer")).not.toHaveClass("densityTouch");
    });

    it("should pass its own density to a child that has none", () => {
      const { container } = render(
        <Field label="Nom" density="touch">
          <TextField />
        </Field>
      );
      expect(screen.getByText("Nom")).toHaveClass("labelTouch");
      expect(container.querySelector(".inputContainer")).toHaveClass("densityTouch");
    });

    it("should never size the message with the density", () => {
      render(
        <Field label="Nom" density="touch" message="Aide">
          <TextField />
        </Field>
      );
      expect(screen.getByText("Aide")).not.toHaveClass("labelTouch");
    });

    it("should not pass density to a native control", () => {
      render(
        <Field label="Nom" density="touch">
          <input />
        </Field>
      );
      expect(screen.getByRole("textbox")).not.toHaveAttribute("density");
    });
  });
});
