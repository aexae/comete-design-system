// Tests unitaires pour le composant Banner
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Banner } from "./Banner";

describe("Banner", () => {
  // Rendu de base --------------------------------------------------------

  it.each(["critical", "warning"] as const)(
    "should use role='alert' when appearance is %s",
    (appearance) => {
      render(<Banner appearance={appearance}>Message</Banner>);
      expect(screen.getByRole("alert")).toBeInTheDocument();
    }
  );

  it.each(["success", "information", "announcement"] as const)(
    "should use role='status' when appearance is %s",
    (appearance) => {
      render(<Banner appearance={appearance}>Message</Banner>);
      expect(screen.getByRole("status")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    }
  );

  // Action -------------------------------------------------------------

  it("should render the action as a link button and call onPress", async () => {
    const onPress = vi.fn();
    render(
      <Banner appearance="announcement" action={{ label: "En savoir plus", onPress }}>
        Nouveauté
      </Banner>
    );
    const button = screen.getByRole("button", { name: "En savoir plus" });
    expect(button).toHaveClass("link", "on-dark-surface");
    await userEvent.click(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["warning", "on-light-surface"],
    ["critical", "on-dark-surface"],
    ["success", "on-dark-surface"],
    ["information", "on-dark-surface"],
    ["announcement", "on-dark-surface"],
  ] as const)(
    "should give the %s action a fixed color that does not follow the theme",
    (appearance, cls) => {
      render(
        <Banner appearance={appearance} action={{ label: "Agir", onPress: () => undefined }}>
          Message
        </Banner>
      );
      expect(screen.getByRole("button", { name: "Agir" })).toHaveClass(cls);
    }
  );

  it("should render no button without action", () => {
    render(<Banner appearance="information">Message</Banner>);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("should keep the content at least as tall as a button", () => {
    const css = readFileSync("src/components/Banner/Banner.module.css", "utf8");
    expect(css).toMatch(/\.content \{[^}]*min-height: var\(--control-height-default\);/);
  });

  it("should render children content", () => {
    render(<Banner appearance="warning">Contenu du banner</Banner>);
    expect(screen.getByText("Contenu du banner")).toBeInTheDocument();
  });

  it("should render complex children", () => {
    render(
      <Banner appearance="critical">
        <span>Erreur critique</span>
        <button>Réessayer</button>
      </Banner>
    );
    expect(screen.getByText("Erreur critique")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Réessayer" })).toBeInTheDocument();
  });

  // Apparences -----------------------------------------------------------

  it("should apply warning class for appearance='warning'", () => {
    render(<Banner appearance="warning">Message</Banner>);
    const el = screen.getByRole("alert");
    expect(el.className).toContain("banner");
    expect(el.className).toContain("warning");
  });

  it("should apply critical class for appearance='critical'", () => {
    render(<Banner appearance="critical">Message</Banner>);
    const el = screen.getByRole("alert");
    expect(el.className).toContain("banner");
    expect(el.className).toContain("critical");
  });

  it("should not apply critical class when appearance is warning", () => {
    render(<Banner appearance="warning">Message</Banner>);
    expect(screen.getByRole("alert").className).not.toContain("critical");
  });

  it("should not apply warning class when appearance is critical", () => {
    render(<Banner appearance="critical">Message</Banner>);
    expect(screen.getByRole("alert").className).not.toContain("warning");
  });

  it.each(["success", "information", "announcement"] as const)(
    "should apply the %s class for that appearance",
    (appearance) => {
      render(<Banner appearance={appearance}>Message</Banner>);
      expect(screen.getByRole("status").className).toContain(appearance);
    }
  );

  // Structure interne ----------------------------------------------------

  it("should render a content area with children inside", () => {
    const { container } = render(<Banner appearance="warning">Texte</Banner>);
    const content = container.querySelector(`.content`);
    expect(content).toBeInTheDocument();
    expect(content?.textContent).toBe("Texte");
  });

  it("should render the Warning icon", () => {
    const { container } = render(<Banner appearance="warning">Message</Banner>);
    // L'icône Warning est un SVG rendu par @aexae/comete-icons
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("should wrap the icon in an iconSlot", () => {
    const { container } = render(<Banner appearance="critical">Message</Banner>);
    expect(container.querySelector(".iconSlot svg")).toBeInTheDocument();
  });

  // Tokens de composant --------------------------------------------------

  it.each(["warning", "critical", "announcement", "success", "information"] as const)(
    "should read the banner component tokens for appearance='%s'",
    (appearance) => {
      const css = readFileSync("src/components/Banner/Banner.module.css", "utf8");
      const rule = css.match(new RegExp(`\\.${appearance} \\{([^}]*)\\}`))?.[1] ?? "";
      expect(rule).toContain(`var(--banner-color-${appearance}-background)`);
      expect(rule).toContain(`var(--banner-color-${appearance}-text)`);
      expect(rule).toContain(`var(--banner-color-${appearance}-icon)`);
    }
  );

  it("should size the icon with the banner icon token", () => {
    const css = readFileSync("src/components/Banner/Banner.module.css", "utf8");
    expect(css).toContain("width: var(--banner-size-icon)");
    expect(css).toContain("height: var(--banner-size-icon)");
  });

  it("should render the message in medium weight", () => {
    const css = readFileSync("src/components/Banner/Banner.module.css", "utf8");
    const rule = css.match(/\.message \{([^}]*)\}/)?.[1] ?? "";
    expect(rule).toContain("var(--font-weight-medium)");
  });
});
