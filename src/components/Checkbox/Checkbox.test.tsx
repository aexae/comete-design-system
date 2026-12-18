// Tests unitaires du composant Checkbox
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DensityProvider } from "../../contexts/DensityContext";
import { Checkbox, CheckboxGroup } from "./Checkbox";

describe("Checkbox", () => {
  describe("rendu de base", () => {
    it("should render without label", () => {
      const { container } = render(<Checkbox />);
      expect(container.querySelector("label")).toBeInTheDocument();
    });

    it("should have displayName set to Checkbox", () => {
      expect(Checkbox.displayName).toBe("Checkbox");
    });

    it("should render as a label element", () => {
      const { container } = render(<Checkbox label="Test" />);
      expect(container.querySelector("label")).toBeInTheDocument();
    });

    it("should render the checkbox role", () => {
      render(<Checkbox label="Test" />);
      expect(screen.getByRole("checkbox")).toBeInTheDocument();
    });
  });

  describe("prop label", () => {
    it("should display label text", () => {
      render(<Checkbox label="Accept" />);
      expect(screen.getByText("Accept")).toBeInTheDocument();
    });

    it("should not render label group when no label and no description", () => {
      const { container } = render(<Checkbox />);
      expect(container.querySelector(".labelGroup")).not.toBeInTheDocument();
    });
  });

  describe("prop description", () => {
    it("should display description text", () => {
      render(<Checkbox label="Accept" description="Terms and conditions" />);
      expect(screen.getByText("Terms and conditions")).toBeInTheDocument();
    });
  });

  describe("prop isRequired", () => {
    it("should display asterisk when isRequired", () => {
      render(<Checkbox label="Accept" isRequired />);
      expect(screen.getByText("*")).toBeInTheDocument();
    });

    it("should not display asterisk when not required", () => {
      const { container } = render(<Checkbox label="Accept" />);
      expect(container.querySelector(".required")).not.toBeInTheDocument();
    });
  });

  describe("prop isDisabled", () => {
    it("should set data-disabled attribute", () => {
      const { container } = render(<Checkbox label="Test" isDisabled />);
      expect(container.querySelector("[data-disabled]")).toBeInTheDocument();
    });

    it("should not toggle when disabled", async () => {
      const onChange = vi.fn();
      render(<Checkbox label="Test" isDisabled onChange={onChange} />);
      await userEvent.click(screen.getByRole("checkbox"));
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("prop isInvalid", () => {
    it("should set data-invalid attribute", () => {
      const { container } = render(<Checkbox label="Test" isInvalid />);
      expect(container.querySelector("[data-invalid]")).toBeInTheDocument();
    });
  });

  describe("prop isIndeterminate", () => {
    it("should set data-indeterminate attribute", () => {
      const { container } = render(<Checkbox label="Test" isIndeterminate />);
      expect(container.querySelector("[data-indeterminate]")).toBeInTheDocument();
    });
  });

  describe("interaction", () => {
    it("should toggle on click", async () => {
      const onChange = vi.fn();
      render(<Checkbox label="Test" onChange={onChange} />);
      await userEvent.click(screen.getByRole("checkbox"));
      expect(onChange).toHaveBeenCalledWith(true);
    });

    it("should toggle on Space key", async () => {
      const onChange = vi.fn();
      render(<Checkbox label="Test" onChange={onChange} />);
      screen.getByRole("checkbox").focus();
      await userEvent.keyboard(" ");
      expect(onChange).toHaveBeenCalledWith(true);
    });

    it("should set data-selected when defaultChecked", () => {
      const { container } = render(<Checkbox label="Test" defaultChecked />);
      expect(container.querySelector("[data-selected]")).toBeInTheDocument();
    });

    it("should set data-selected when isChecked", () => {
      const { container } = render(<Checkbox label="Test" isChecked onChange={() => {}} />);
      expect(container.querySelector("[data-selected]")).toBeInTheDocument();
    });
  });

  describe("prop className", () => {
    it("should append custom className", () => {
      const { container } = render(<Checkbox className="custom" />);
      expect(container.querySelector(".custom")).toBeInTheDocument();
    });
  });
});

describe("Checkbox — contexte de positionnement", () => {
  it("should be a positioned ancestor so the visually hidden native input stays inside it", () => {
    // `<input>` masqué par React Aria (`position: absolute`) : sans ancêtre positionné proche, il
    // se cale sur un ancêtre lointain et son focus fait défiler ce parent (popup blanche).
    const css = readFileSync("src/components/Checkbox/Checkbox.module.css", "utf8").replace(
      /\/\*[\s\S]*?\*\//g,
      ""
    );
    const root = /\.root\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(root).toMatch(/position:\s*relative/);
  });
});

describe("Checkbox — accessibilité", () => {
  it("should keep the description out of the accessible name", () => {
    render(<Checkbox label="Newsletter" description="Une fois par mois" isRequired />);
    const box = screen.getByRole("checkbox", { name: "Newsletter" });
    expect(box).toHaveAccessibleDescription("Une fois par mois");
  });

  it("should hide the required asterisk from assistive technologies", () => {
    render(<Checkbox label="Conditions" isRequired />);
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("checkbox")).toBeRequired();
  });

  it("should show and describe the error message when isInvalid", () => {
    render(<Checkbox label="Conditions" isInvalid errorMessage="Acceptez les conditions." />);
    expect(screen.getByRole("checkbox")).toHaveAccessibleDescription("Acceptez les conditions.");
  });

  it("should not show the error message when valid", () => {
    render(<Checkbox label="Conditions" errorMessage="Acceptez les conditions." />);
    expect(screen.queryByText("Acceptez les conditions.")).not.toBeInTheDocument();
  });

  it("should accept a link inside the label", () => {
    render(
      <Checkbox
        label={
          <>
            J’accepte les <a href="/cgu">conditions</a>
          </>
        }
      />
    );
    expect(screen.getByRole("link", { name: "conditions" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "J’accepte les conditions" })).toBeInTheDocument();
  });
});

describe("Checkbox — indicateur", () => {
  it("should render the check mark when checked and the dash when indeterminate", () => {
    const { container, rerender } = render(<Checkbox label="A" defaultChecked />);
    expect(container.querySelector("[data-appearance='checked']")).toBeInTheDocument();
    rerender(<Checkbox label="A" isIndeterminate />);
    expect(container.querySelector("[data-appearance='indeterminate']")).toBeInTheDocument();
  });

  it("should mark the indicator read-only when isReadOnly", () => {
    const { container } = render(<Checkbox label="A" isReadOnly defaultChecked />);
    expect(container.querySelector("[data-readonly]")).toBeInTheDocument();
  });

  it("should mark the indicator invalid when isInvalid", () => {
    const { container } = render(<Checkbox label="A" isInvalid />);
    expect(container.querySelector("[data-appearance][data-invalid]")).toBeInTheDocument();
  });

  it("should not toggle when read-only", async () => {
    const onChange = vi.fn();
    render(<Checkbox label="A" isReadOnly onChange={onChange} />);
    await userEvent.click(screen.getByRole("checkbox"));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("Checkbox — densité", () => {
  it("should apply the default density", () => {
    const { container } = render(<Checkbox label="A" />);
    expect(container.firstChild).toHaveClass("default");
  });

  it("should apply the density prop", () => {
    const { container } = render(<Checkbox label="A" density="touch" />);
    expect(container.firstChild).toHaveClass("touch");
    expect(container.querySelector("[data-appearance]")).toHaveClass("touch");
  });

  it("should inherit the density of a DensityProvider", () => {
    const { container } = render(
      <DensityProvider density="compact">
        <Checkbox label="A" />
      </DensityProvider>
    );
    expect(container.firstChild).toHaveClass("compact");
  });

  it("should fade the whole checkbox when disabled", () => {
    const { container } = render(<Checkbox label="A" isDisabled />);
    expect(container.firstChild).toHaveAttribute("data-disabled");
  });
});

describe("CheckboxGroup", () => {
  it("should name the group with its label", () => {
    render(
      <CheckboxGroup label="Notifications">
        <Checkbox value="email" label="E-mail" />
      </CheckboxGroup>
    );
    expect(screen.getByRole("group", { name: "Notifications" })).toBeInTheDocument();
  });

  it("should describe the group with its description", () => {
    render(
      <CheckboxGroup label="Notifications" description="Choisissez les canaux.">
        <Checkbox value="email" label="E-mail" />
      </CheckboxGroup>
    );
    expect(screen.getByRole("group")).toHaveAccessibleDescription("Choisissez les canaux.");
  });

  it("should show the error message only when invalid", () => {
    const { rerender } = render(
      <CheckboxGroup label="Notifications" errorMessage="Choisissez un canal.">
        <Checkbox value="email" label="E-mail" />
      </CheckboxGroup>
    );
    expect(screen.queryByText("Choisissez un canal.")).not.toBeInTheDocument();
    rerender(
      <CheckboxGroup label="Notifications" errorMessage="Choisissez un canal." isInvalid>
        <Checkbox value="email" label="E-mail" />
      </CheckboxGroup>
    );
    expect(screen.getByText("Choisissez un canal.")).toBeInTheDocument();
  });

  it("should hide the required asterisk from assistive technologies", () => {
    render(
      <CheckboxGroup label="Notifications" isRequired>
        <Checkbox value="email" label="E-mail" />
      </CheckboxGroup>
    );
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
  });

  it("should lay out the checkboxes in a row when horizontal", () => {
    const { container } = render(
      <CheckboxGroup aria-label="Canaux" orientation="horizontal">
        <Checkbox value="email" label="E-mail" />
      </CheckboxGroup>
    );
    expect(container.querySelector(".items")).toHaveClass("horizontal");
  });

  it("should pass its density to the checkboxes", () => {
    render(
      <CheckboxGroup aria-label="Canaux" density="touch">
        <Checkbox value="email" label="E-mail" />
      </CheckboxGroup>
    );
    expect(screen.getByRole("checkbox").closest(".root")).toHaveClass("touch");
  });

  it("should mark its checkboxes invalid when the group is invalid", () => {
    const { container } = render(
      <CheckboxGroup aria-label="Canaux" isInvalid>
        <Checkbox value="email" label="E-mail" />
      </CheckboxGroup>
    );
    expect(container.querySelector("[data-appearance][data-invalid]")).toBeInTheDocument();
  });

  it("should have displayName set to CheckboxGroup", () => {
    expect(CheckboxGroup.displayName).toBe("CheckboxGroup");
  });
});
