// Tests unitaires pour AppIcon
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppIcon } from "./AppIcon";

describe("AppIcon", () => {
  it("should render an SVG", () => {
    const { container } = render(<AppIcon />);
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("should have displayName set to AppIcon", () => {
    expect(AppIcon.displayName).toBe("AppIcon");
  });

  it("should be aria-hidden by default", () => {
    const { container } = render(<AppIcon />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });

  it("should have role img and aria-label when aria-label is provided", () => {
    render(<AppIcon entity="ontime" aria-label="Comète On Time" />);
    expect(screen.getByRole("img")).toHaveAttribute("aria-label", "Comète On Time");
  });

  it("should apply custom className and style", () => {
    const { container } = render(<AppIcon className="custom" style={{ margin: 4 }} />);
    expect(container.firstElementChild).toHaveClass("custom");
    expect(container.firstElementChild).toHaveStyle({ margin: "4px" });
  });

  it("should size the tile to 64 px by default", () => {
    const { container } = render(<AppIcon />);
    const tile = container.firstElementChild?.firstElementChild as HTMLElement | null;
    expect(tile?.style.width).toBe("64px");
  });

  it("should size the tile to the size prop when size is set", () => {
    const { container } = render(<AppIcon size={40} />);
    const tile = container.firstElementChild?.firstElementChild as HTMLElement | null;
    expect(tile?.style.width).toBe("40px");
  });
});
