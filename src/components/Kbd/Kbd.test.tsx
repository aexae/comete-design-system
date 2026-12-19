import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Kbd } from "./Kbd";

describe("Kbd", () => {
  it("should render a kbd element with its label", () => {
    render(<Kbd>Ctrl</Kbd>);
    const el = screen.getByText("Ctrl");
    expect(el.tagName).toBe("KBD");
    expect(el).toHaveClass("kbd");
  });

  it("should use size m by default", () => {
    render(<Kbd>S</Kbd>);
    expect(screen.getByText("S")).toHaveClass("sizeM");
  });

  it.each([
    ["s", "sizeS"],
    ["m", "sizeM"],
    ["l", "sizeL"],
  ] as const)("should apply the size class when size is %s", (size, cls) => {
    render(<Kbd size={size}>Tab</Kbd>);
    expect(screen.getByText("Tab")).toHaveClass(cls);
  });

  it("should expose an accessible name when aria-label is set", () => {
    render(<Kbd aria-label="Commande">⌘</Kbd>);
    expect(screen.getByLabelText("Commande")).toHaveTextContent("⌘");
  });

  it("should merge className and style when they are provided", () => {
    render(
      <Kbd className="extra" style={{ marginInline: 2 }}>
        Échap
      </Kbd>
    );
    const el = screen.getByText("Échap");
    expect(el).toHaveClass("kbd", "extra");
    expect(el).toHaveStyle({ marginInline: "2px" });
  });
});
