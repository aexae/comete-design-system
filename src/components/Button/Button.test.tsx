// Tests unitaires du composant Button
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import {
  declarationValue,
  readTokenValues,
  resolveCssValue,
  ruleBody,
  splitTopLevel,
  toPx,
} from "../../tokens/cssTokens.testUtils";
import { Button } from "./Button";

// NOTE: Vitest transforme les CSS Modules en proxy identité ({ button: "button", ... })
// Les assertions sur les classes utilisent donc le nom de classe tel que défini dans le CSS.

describe("Button", () => {
  describe("rendu de base", () => {
    it("should render children", () => {
      render(<Button>Enregistrer</Button>);
      expect(screen.getByRole("button", { name: "Enregistrer" })).toBeInTheDocument();
    });

    it("should have displayName set to Button", () => {
      expect(Button.displayName).toBe("Button");
    });
  });

  describe("classes CSS par défaut", () => {
    it("should apply default appearance, color and spacing classes when no props given", () => {
      render(<Button>Label</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveClass("button", "contained", "default", "densityDefault");
    });
  });

  describe("prop appearance", () => {
    it.each([["contained"], ["outlined"], ["subtle"], ["link"]] as const)(
      "should apply class %s when appearance=%s",
      (appearance) => {
        render(<Button appearance={appearance}>Label</Button>);
        expect(screen.getByRole("button")).toHaveClass(appearance);
      }
    );

    it("should apply class link-subtle when appearance=link-subtle", () => {
      render(<Button appearance="link-subtle">Label</Button>);
      expect(screen.getByRole("button")).toHaveClass("link-subtle");
    });
  });

  describe("prop color", () => {
    it.each([
      ["default"],
      ["comete"],
      ["success"],
      ["critical"],
      ["warning"],
      ["information"],
      ["brand"],
      ["accent-purple"],
      ["accent-teal"],
      ["accent-turquoise"],
      ["accent-magenta"],
      ["accent-blue-grey"],
      ["inverted"],
    ] as const)("should apply class %s when color=%s", (color) => {
      render(<Button color={color}>Label</Button>);
      expect(screen.getByRole("button")).toHaveClass(color);
    });

    // REASON: Figma propose ces 15 couleurs sur les 5 apparences, le CSS doit
    // couvrir chaque combinaison (sinon le bouton s'affiche sans couleur).
    it.each(["contained", "outlined", "subtle", "link", "link-subtle"])(
      "should style every color when appearance=%s",
      (appearance) => {
        const css = readFileSync("src/components/Button/Button.module.css", "utf8");
        const colors = [
          "default",
          "color-subtle",
          "color-subtlest",
          "inverted",
          "comete",
          "success",
          "critical",
          "warning",
          "information",
          "brand",
          "accent-purple",
          "accent-teal",
          "accent-turquoise",
          "accent-magenta",
          "accent-blue-grey",
        ];
        const missing = colors.filter((color) => !css.includes(`.${appearance}.${color} {`));
        expect(missing).toEqual([]);
      }
    );
  });

  it.each([
    ["accentPurple", "accent-purple"],
    ["accentTeal", "accent-teal"],
    ["accentTurquoise", "accent-turquoise"],
    ["accentMagenta", "accent-magenta"],
    ["accentBlueGrey", "accent-blue-grey"],
  ] as const)("should accept the camelCase accent %s like the other components", (color, cls) => {
    render(<Button color={color}>Label</Button>);
    expect(screen.getByRole("button")).toHaveClass(cls);
  });

  describe("couleurs fixes (fond de couleur qui ne suit pas le thème)", () => {
    it.each([
      ["onDarkSurface", "on-dark-surface"],
      ["onLightSurface", "on-light-surface"],
    ] as const)("should apply class %s when appearance=link and color=%s", (color, cls) => {
      render(
        <Button appearance="link" color={color}>
          En savoir plus
        </Button>
      );
      expect(screen.getByRole("button")).toHaveClass("link", cls);
    });

    it.each([
      ["onDarkSurface", "inverted"],
      ["onLightSurface", "default"],
    ] as const)("should fall back when color=%s is used outside link", (color, cls) => {
      render(
        <Button appearance="outlined" color={color}>
          Label
        </Button>
      );
      expect(screen.getByRole("button")).toHaveClass(cls);
    });

    it("should read the fixed link tokens with their states", () => {
      const css = readFileSync("src/components/Button/Button.module.css", "utf8");
      for (const surface of ["on-dark-surface", "on-light-surface"]) {
        for (const state of ["default", "hovered", "pressed"]) {
          expect(css).toContain(`var(--button-color-link-${surface}-text-${state})`);
        }
      }
    });
  });

  it("should use the inverted focus ring token for color=inverted", () => {
    const css = readFileSync("src/components/Button/Button.module.css", "utf8");
    expect(css).toMatch(
      /\.button\.inverted\[data-focus-visible\]\s*\{\s*outline-color:\s*var\(--button-color-focus-border-inverted\);/
    );
  });

  describe("couleur des icônes", () => {
    it.each([
      ["contained", "brand", "on-dark-surface"],
      ["contained", "accent-teal", "inverted"],
      ["contained", "warning", "on-light-surface"],
      ["contained", "critical", "on-dark-surface"],
      ["outlined", "brand", "brand"],
      ["outlined", "comete", "comete"],
      ["subtle", "accent-purple", "accentPurple"],
      ["link", "accent-blue-grey", "accentBlueGrey"],
      ["contained", "inverted", "inverted"],
      ["outlined", "inverted", "inverted"],
      ["link-subtle", "inverted", "inverted"],
      ["link-subtle", "accent-magenta", "accentMagenta"],
      ["link-subtle", "default", "default"],
      ["link", "onDarkSurface", "on-dark-surface"],
      ["link", "onLightSurface", "on-light-surface"],
    ] as const)("should color the icon %s/%s with %s", (appearance, color, iconColor) => {
      const { container } = render(
        <Button appearance={appearance} color={color} iconBefore="Add">
          Label
        </Button>
      );
      expect(container.querySelector("svg")).toHaveClass(`comete-icon--${iconColor}`);
    });
  });

  describe("prop density", () => {
    it("should apply class densityDefault when density is omitted", () => {
      render(<Button>Label</Button>);
      expect(screen.getByRole("button")).toHaveClass("densityDefault");
    });

    it.each([
      ["compact", "densityCompact"],
      ["default", "densityDefault"],
      ["touch", "densityTouch"],
    ] as const)("should apply class %s when density=%s", (density, cssClass) => {
      render(<Button density={density}>Label</Button>);
      expect(screen.getByRole("button")).toHaveClass(cssClass);
    });
  });

  describe("prop isInline", () => {
    it("should apply inline class when isInline is true", () => {
      render(<Button isInline>Label</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveClass("inline");
      expect(button).not.toHaveClass("densityDefault");
    });

    it("should ignore density classes when isInline even if density is set", () => {
      render(
        <Button isInline density="touch">
          Label
        </Button>
      );
      const button = screen.getByRole("button");
      expect(button).toHaveClass("inline");
      expect(button).not.toHaveClass("densityTouch");
    });
  });

  describe("prop isSelected", () => {
    it("should set data-selected attribute when isSelected is true", () => {
      render(<Button isSelected>Label</Button>);
      expect(screen.getByRole("button")).toHaveAttribute("data-selected");
    });

    it("should not set data-selected attribute when isSelected is false or missing", () => {
      render(<Button>Label</Button>);
      expect(screen.getByRole("button")).not.toHaveAttribute("data-selected");
    });
  });

  describe("prop className", () => {
    it("should append the custom className to the button", () => {
      render(<Button className="my-custom-class">Label</Button>);
      expect(screen.getByRole("button")).toHaveClass("my-custom-class");
    });

    it("should not remove base classes when a custom className is provided", () => {
      render(<Button className="extra">Label</Button>);
      expect(screen.getByRole("button")).toHaveClass("button", "extra");
    });
  });

  describe("icônes", () => {
    it("should render iconBefore inside a span before children", () => {
      render(<Button iconBefore="Check">Label</Button>);
      const button = screen.getByRole("button");
      const iconSpan = button.firstElementChild;
      expect(iconSpan?.tagName).toBe("SPAN");
      expect(iconSpan).toHaveClass("icon");
      expect(iconSpan?.querySelector("svg")).toBeInTheDocument();
    });

    it("should render iconAfter inside a span after children", () => {
      render(<Button iconAfter="ChevronRight">Label</Button>);
      const button = screen.getByRole("button");
      const iconSpan = button.lastElementChild;
      expect(iconSpan?.tagName).toBe("SPAN");
      expect(iconSpan).toHaveClass("icon");
      expect(iconSpan?.querySelector("svg")).toBeInTheDocument();
    });

    it("should not render icon spans when no icon props are given", () => {
      render(<Button>Label</Button>);
      expect(screen.getByRole("button").querySelector("span")).toBeNull();
    });
  });

  describe("accessibilité et interactions", () => {
    it("should call onClick handler when clicked", async () => {
      const handleClick = vi.fn();
      render(<Button onPress={handleClick}>Label</Button>);
      await userEvent.click(screen.getByRole("button"));
      expect(handleClick).toHaveBeenCalledOnce();
    });

    it("should not call onClick when isDisabled", async () => {
      const handleClick = vi.fn();
      render(
        <Button isDisabled onPress={handleClick}>
          Label
        </Button>
      );
      await userEvent.click(screen.getByRole("button"));
      expect(handleClick).not.toHaveBeenCalled();
    });

    it("should forward isDisabled as data-disabled attribute", () => {
      render(<Button isDisabled>Label</Button>);
      expect(screen.getByRole("button")).toHaveAttribute("data-disabled");
    });
  });

  describe("prop isLoading", () => {
    it("should be pending without looking disabled when loading", () => {
      render(<Button isLoading>Label</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveAttribute("data-pending");
      expect(button).not.toHaveAttribute("data-disabled");
    });

    it("should not call onPress when loading", async () => {
      const handlePress = vi.fn();
      render(
        <Button isLoading onPress={handlePress}>
          Label
        </Button>
      );
      await userEvent.click(screen.getByRole("button"));
      expect(handlePress).not.toHaveBeenCalled();
    });

    it("should not call onPress from the keyboard when loading", async () => {
      const handlePress = vi.fn();
      render(
        <Button isLoading onPress={handlePress}>
          Label
        </Button>
      );
      await userEvent.tab();
      await userEvent.keyboard("{Enter}");
      await userEvent.keyboard(" ");
      expect(handlePress).not.toHaveBeenCalled();
    });

    it("should stay focusable when loading", async () => {
      render(<Button isLoading>Label</Button>);
      await userEvent.tab();
      expect(screen.getByRole("button")).toHaveFocus();
    });

    it("should replace the content with a spinner when loading", () => {
      render(<Button isLoading>Label</Button>);
      expect(screen.getByRole("status")).toBeInTheDocument();
      expect(screen.queryByText("Label")).not.toBeInTheDocument();
    });
  });

  describe("ref forwarding", () => {
    it("should forward ref to the underlying button element", () => {
      const ref = { current: null as HTMLButtonElement | null };
      render(<Button ref={ref}>Label</Button>);
      expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    });
  });

  describe("prop collapseLabel", () => {
    it("wraps the label and applies the collapsible class", () => {
      render(
        <Button collapseLabel iconBefore="FilterList" aria-label="Filtres">
          Filtres
        </Button>
      );
      const btn = screen.getByRole("button", { name: "Filtres" });
      expect(btn).toHaveClass("collapsible");
      const label = btn.querySelector("[class*='collapsibleLabel']");
      expect(label?.textContent).toBe("Filtres");
    });

    it("keeps an accessible name from aria-label when the label is hidden", () => {
      render(
        <Button collapseLabel iconBefore="FilterList" aria-label="Filtres">
          Filtres
        </Button>
      );
      expect(screen.getByRole("button", { name: "Filtres" })).toBeInTheDocument();
    });

    it("does not wrap the label when collapseLabel is not set", () => {
      render(<Button iconBefore="FilterList">Filtres</Button>);
      const btn = screen.getByRole("button", { name: "Filtres" });
      expect(btn).not.toHaveClass("collapsible");
      expect(btn.querySelector("[class*='collapsibleLabel']")).toBeNull();
    });
  });

  describe("shape", () => {
    it("should default to round (no shapeSquare class)", () => {
      render(<Button iconBefore="MoreHoriz" aria-label="Plus" />);
      expect(screen.getByRole("button", { name: "Plus" })).not.toHaveClass("shapeSquare");
    });

    it("should apply the shapeSquare class when shape=square", () => {
      render(<Button iconBefore="MoreHoriz" aria-label="Plus" shape="square" />);
      expect(screen.getByRole("button", { name: "Plus" })).toHaveClass("shapeSquare");
    });

    it("should combine shapeSquare with collapseLabel", () => {
      render(
        <Button iconBefore="Add" collapseLabel shape="square" aria-label="Nouvel agent">
          Nouvel agent
        </Button>
      );
      const btn = screen.getByRole("button", { name: "Nouvel agent" });
      expect(btn).toHaveClass("shapeSquare");
      expect(btn).toHaveClass("collapsible");
    });
  });

  describe("proportions CSS", () => {
    // REASON: jsdom ne calcule pas les var() ; on résout la déclaration du CSS
    // Module avec les valeurs réelles de comete-design-tokens.
    it("should keep touch horizontal padding at least twice the vertical padding when density is touch", () => {
      const css = readFileSync("src/components/Button/Button.module.css", "utf8");
      const padding = declarationValue(ruleBody(css, ".densityTouch"), "padding");
      const [paddingY = "", paddingX = paddingY] = splitTopLevel(padding, /\s/);
      const tokens = readTokenValues();

      const y = toPx(resolveCssValue(paddingY, tokens));
      const x = toPx(resolveCssValue(paddingX, tokens));

      expect(x).toBeGreaterThanOrEqual(2 * y);
    });
  });
});
