// Tests unitaires du composant Avatar
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { declarationValue, ruleBody } from "../../tokens/cssTokens.testUtils";
import { Avatar } from "./Avatar";

// NOTE: Vitest transforme les CSS Modules en proxy identité ({ avatar: "avatar", ... })
// Les assertions sur les classes utilisent donc le nom de classe tel que défini dans le CSS.

describe("Avatar", () => {
  describe("rendu de base", () => {
    it("should render Person icon by default when no props given", () => {
      const { container } = render(<Avatar />);
      expect(container.firstElementChild).toHaveClass("avatar");
      expect(container.querySelector(".iconSlot")).toBeInTheDocument();
      expect(container.querySelector(".iconSlot svg")).toBeInTheDocument();
    });

    it("should have displayName set to Avatar", () => {
      expect(Avatar.displayName).toBe("Avatar");
    });
  });

  describe("classes CSS par défaut", () => {
    it("should apply default size class when no props given", () => {
      const { container } = render(<Avatar />);
      expect(container.firstElementChild).toHaveClass("avatar", "medium");
    });
  });

  describe("prop size", () => {
    it.each([
      ["xsmall"],
      ["small"],
      ["medium"],
      ["large"],
      ["xlarge"],
      ["xxlarge"],
      ["xxxlarge"],
    ] as const)("should apply class %s when size=%s", (size) => {
      const { container } = render(<Avatar size={size} />);
      expect(container.firstElementChild).toHaveClass(size);
    });
  });

  describe("contenu — photo", () => {
    it("should render an img when src is provided", () => {
      const { container } = render(<Avatar src="/photo.jpg" alt="Alice" />);
      const img = container.querySelector("img");
      expect(img).toBeInTheDocument();
      expect(img).toHaveAttribute("src", "/photo.jpg");
    });

    it("should use empty string as alt when src is provided without alt", () => {
      const { container } = render(<Avatar src="/photo.jpg" />);
      const img = container.querySelector("img");
      expect(img).toHaveAttribute("alt", "");
    });

    it("should show Person icon while image is loading when no initials", () => {
      const { container } = render(<Avatar src="/photo.jpg" />);
      expect(container.querySelector(".iconSlot")).toBeInTheDocument();
      expect(container.querySelector("img")).toHaveClass("photoLoading");
    });

    it("should show initials while image is loading when initials provided", () => {
      const { container } = render(<Avatar src="/photo.jpg" initials="AB" />);
      expect(container.querySelector(".initials")).toHaveTextContent("AB");
      expect(container.querySelector(".iconSlot")).not.toBeInTheDocument();
    });

    it("should hide placeholder and show image after load", () => {
      const { container } = render(<Avatar src="/photo.jpg" initials="AB" />);
      const img = container.querySelector("img")!;
      fireEvent.load(img);
      expect(container.querySelector(".initials")).not.toBeInTheDocument();
      expect(img).not.toHaveClass("photoLoading");
    });
  });

  describe("contenu — initiales", () => {
    it("should render initials when provided", () => {
      const { container } = render(<Avatar initials="ab" />);
      const span = container.querySelector(`.initials`);
      expect(span).toBeInTheDocument();
      expect(span).toHaveTextContent("AB");
    });

    it("should truncate initials to 2 characters by default", () => {
      const { container } = render(<Avatar initials="abc" />);
      expect(container.querySelector(`.initials`)).toHaveTextContent("AB");
    });

    it.each([["xsmall"], ["small"]] as const)(
      "should truncate initials to 1 character when size is %s",
      (size) => {
        const { container } = render(<Avatar initials="abc" size={size} />);
        expect(container.querySelector(`.initials`)).toHaveTextContent(/^A$/);
      }
    );

    it("should keep a +N overflow counter whole even at small sizes", () => {
      const { container } = render(<Avatar initials="+12" size="small" />);
      expect(container.querySelector(`.initials`)).toHaveTextContent("+12");
    });

    it("should keep 2 characters from medium upwards", () => {
      const { container } = render(<Avatar initials="abc" size="medium" />);
      expect(container.querySelector(`.initials`)).toHaveTextContent("AB");
    });

    it("should set aria-label to initials on the container when no src", () => {
      render(<Avatar initials="AB" />);
      expect(screen.getByRole("img", { name: "AB" })).toBeInTheDocument();
    });
  });

  describe("contenu — icône", () => {
    it("should render icon inside iconSlot when provided", () => {
      const { container } = render(<Avatar icon="Person" />);
      const slot = container.querySelector(`.iconSlot`);
      expect(slot).toBeInTheDocument();
      expect(slot?.querySelector("svg")).toBeInTheDocument();
    });
  });

  describe("priorité de contenu", () => {
    it("should render photo over initials when both provided and image loaded", () => {
      const { container } = render(<Avatar src="/photo.jpg" alt="Alice" initials="AB" />);
      const img = container.querySelector("img")!;
      fireEvent.load(img);
      expect(img).toHaveAttribute("src", "/photo.jpg");
      expect(container.querySelector(".initials")).not.toBeInTheDocument();
    });

    it("should show initials as placeholder while photo loads", () => {
      const { container } = render(<Avatar src="/photo.jpg" alt="Alice" initials="AB" />);
      expect(container.querySelector(".initials")).toHaveTextContent("AB");
    });
  });

  describe("état selected", () => {
    // Le selected se lit au fond (`--avatar-color-selected-*`). Exception :
    // une photo chargée cache ce fond, l'anneau de focus marque alors la sélection.
    it("should not render FocusRing when isSelected in display mode", () => {
      const { container } = render(<Avatar isSelected initials="AB" />);
      expect(container.querySelector(".ring")).not.toBeInTheDocument();
    });

    it("should not render FocusRing when isSelected in interactive mode", () => {
      const { container } = render(<Avatar onPress={() => undefined} isSelected initials="AB" />);
      expect(container.querySelector(".ring")).not.toBeInTheDocument();
    });

    it("should render FocusRing when isSelected with a loaded photo in display mode", () => {
      const { container } = render(<Avatar isSelected src="/photo.jpg" />);
      fireEvent.load(container.querySelector("img")!);
      expect(container.querySelector(".ring")).toBeInTheDocument();
    });

    it("should render FocusRing when isSelected with a loaded photo in interactive mode", () => {
      const { container } = render(
        <Avatar onPress={() => undefined} isSelected src="/photo.jpg" />
      );
      fireEvent.load(container.querySelector("img")!);
      expect(container.querySelector(".ring")).toBeInTheDocument();
    });

    it("should not render FocusRing when isSelected while the photo is loading", () => {
      // Le placeholder (initiales ou icône) porte encore le fond selected.
      const { container } = render(<Avatar isSelected src="/photo.jpg" initials="AB" />);
      expect(container.querySelector(".ring")).not.toBeInTheDocument();
    });

    it("should render FocusRing on keyboard focus", async () => {
      const { container } = render(<Avatar onPress={() => undefined} initials="AB" />);
      await userEvent.tab();
      expect(container.querySelector(".ring")).toBeInTheDocument();
    });
  });

  describe("badges", () => {
    it("should render notification badge when notification > 0", () => {
      const { container } = render(<Avatar initials="AB" notification={3} />);
      expect(container.querySelector(".notificationSlot")).toBeInTheDocument();
    });

    it("should not render notification badge when notification is 0", () => {
      const { container } = render(<Avatar initials="AB" notification={0} />);
      expect(container.querySelector(".notificationSlot")).not.toBeInTheDocument();
    });

    it("should render presence badge when presence is true", () => {
      const { container } = render(<Avatar initials="AB" presence />);
      expect(container.querySelector(".presenceSlot")).toBeInTheDocument();
    });

    it("should wrap avatar in badgeWrapper when any badge is present", () => {
      const { container } = render(<Avatar initials="AB" presence />);
      expect(container.querySelector(".badgeWrapper")).toBeInTheDocument();
    });

    it("should not wrap avatar when no badge is present", () => {
      const { container } = render(<Avatar initials="AB" />);
      expect(container.querySelector(".badgeWrapper")).not.toBeInTheDocument();
    });

    it("should render the notification as a low critical dot when size is xsmall", () => {
      const { container } = render(<Avatar initials="AB" size="xsmall" notification={3} />);
      const badge = container.querySelector(".notificationSlot > span");
      expect(badge).toHaveClass("low");
      expect(badge).toHaveClass("critical");
      expect(badge).not.toHaveTextContent("3");
    });

    it("should render the notification count as a high badge when size is small", () => {
      const { container } = render(<Avatar initials="AB" size="small" notification={3} />);
      const badge = container.querySelector(".notificationSlot > span");
      expect(badge).toHaveClass("high");
      expect(badge).toHaveTextContent("3");
    });

    it("should place the xsmall notification dot top-right, mirroring the presence dot", () => {
      const css = readFileSync("src/components/Avatar/Avatar.module.css", "utf8");
      expect(declarationValue(ruleBody(css, ".xsmall ~ .notificationSlot"), "top")).toBe("15%");
      expect(declarationValue(ruleBody(css, ".xsmall ~ .notificationSlot"), "left")).toBe(
        declarationValue(ruleBody(css, ".presenceSlot"), "left")
      );
    });

    it("should never scale a badge below its own size when the avatar is small", () => {
      const css = readFileSync("src/components/Avatar/Avatar.module.css", "utf8").replace(
        /\/\*[\s\S]*?\*\//g,
        ""
      );
      const scales = [...css.matchAll(/scale\(([\d.]+)\)/g)].map((m) => Number(m[1]));
      expect(scales.length).toBeGreaterThan(0);
      for (const scale of scales) expect(scale).toBeGreaterThanOrEqual(1);
      expect(css).not.toMatch(
        /\.(xsmall|small) ~ \.(notification|presence)Slot\s*\{[^}]*transform/
      );
    });
  });

  describe("mode display-only (pas de onPress)", () => {
    it("should render as div when onPress is not provided", () => {
      const { container } = render(<Avatar initials="AB" />);
      expect(container.firstElementChild?.tagName).toBe("DIV");
    });

    it("should set data-disabled when isDisabled is true", () => {
      const { container } = render(<Avatar isDisabled />);
      expect(container.firstElementChild).toHaveAttribute("data-disabled");
    });

    it("should set data-selected when isSelected is true", () => {
      const { container } = render(<Avatar isSelected />);
      expect(container.firstElementChild).toHaveAttribute("data-selected");
    });
  });

  describe("mode interactif (avec onPress)", () => {
    it("should render as button when onPress is provided", () => {
      render(<Avatar onPress={() => undefined} />);
      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("should call onPress when clicked", async () => {
      const handlePress = vi.fn();
      render(<Avatar initials="AB" onPress={handlePress} />);
      await userEvent.click(screen.getByRole("button"));
      expect(handlePress).toHaveBeenCalledOnce();
    });

    it("should not call onPress when isDisabled", async () => {
      const handlePress = vi.fn();
      render(<Avatar initials="AB" isDisabled onPress={handlePress} />);
      await userEvent.click(screen.getByRole("button"));
      expect(handlePress).not.toHaveBeenCalled();
    });

    it("should set data-selected on the button when isSelected is true", () => {
      render(<Avatar onPress={() => undefined} isSelected />);
      expect(screen.getByRole("button")).toHaveAttribute("data-selected");
    });
  });

  describe("prop color", () => {
    it("should default to the neutral colour", () => {
      const { container } = render(<Avatar initials="AC" />);
      expect(container.firstElementChild).toHaveClass("neutral");
    });

    it.each([
      "neutral",
      "comete",
      "accentPurple",
      "accentTeal",
      "accentTurquoise",
      "accentMagenta",
      "accentBlueGrey",
    ] as const)("should apply the %s colour", (color) => {
      const { container } = render(<Avatar initials="AC" color={color} />);
      expect(container.firstElementChild).toHaveClass(color);
    });

    it("should keep the colour class on a photo avatar", () => {
      // La photo couvre le fond, mais la classe reste : elle porte aussi la
      // couleur du contenu de repli si l'image ne charge pas.
      const { container } = render(<Avatar src="/photo.jpg" alt="Alice" color="accentTeal" />);
      expect(container.firstElementChild).toHaveClass("accentTeal");
    });

    it("should keep the selected state alongside a colour", () => {
      // `isSelected` l'emporte visuellement (règle CSS de spécificité
      // supérieure) ; les deux marqueurs cohabitent dans le DOM.
      render(<Avatar onPress={() => undefined} color="accentMagenta" isSelected />);
      const bouton = screen.getByRole("button");
      expect(bouton).toHaveClass("accentMagenta");
      expect(bouton).toHaveAttribute("data-selected");
    });

    // REASON: jsdom ne calcule pas les var() ; on vérifie le CSS Module, qui
    // relie chaque couleur (et la sélection) à son token d'icône.
    it.each([
      [".neutral", "neutral"],
      [".comete", "comete"],
      [".accentPurple", "accent-purple"],
      [".accentBlueGrey", "accent-blue-grey"],
      [".avatar[data-selected][data-selected]", "selected"],
    ] as const)("should map %s to the %s icon token", (selector, token) => {
      const css = readFileSync("src/components/Avatar/Avatar.module.css", "utf8");
      expect(declarationValue(ruleBody(css, selector), "--avatar-icon-color")).toBe(
        `var(--avatar-color-${token}-icon)`
      );
    });

    it("should let the avatar colour override the default icon colour", () => {
      const { container } = render(<Avatar color="comete" />);
      expect(container.querySelector(".iconSlot svg")).toHaveClass("comete-icon--default");
      const css = readFileSync("src/components/Avatar/Avatar.module.css", "utf8");
      expect(
        declarationValue(ruleBody(css, ".iconSlot :global(.comete-icon--default)"), "color")
      ).toBe("var(--avatar-icon-color)");
    });
  });

  describe("prop className", () => {
    it("should append custom className", () => {
      const { container } = render(<Avatar className="custom" />);
      expect(container.firstElementChild).toHaveClass("custom");
    });
  });
});
