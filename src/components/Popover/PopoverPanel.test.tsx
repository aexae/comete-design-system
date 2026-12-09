import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PopoverPanel, popoverSurfaceClassName } from "./PopoverPanel";

describe("PopoverPanel", () => {
  it("should render in place with the Popover surface class", () => {
    render(
      <div data-testid="parent">
        <PopoverPanel data-testid="panel">Contenu</PopoverPanel>
      </div>
    );
    const panel = screen.getByTestId("panel");
    expect(panel.parentElement).toBe(screen.getByTestId("parent"));
    expect(panel.className).toContain(popoverSurfaceClassName);
  });

  it("should enter with the Popover motion when it mounts", () => {
    render(<PopoverPanel data-testid="panel" />);
    expect(screen.getByTestId("panel").className).toContain("motionOnMount");
  });

  it("should keep the className passed by the consumer", () => {
    render(<PopoverPanel data-testid="panel" className="calendar" />);
    expect(screen.getByTestId("panel").className).toContain("calendar");
  });

  it("should forward the ref to the div", () => {
    const ref = createRef<HTMLDivElement>();
    render(<PopoverPanel ref={ref} role="dialog" />);
    expect(ref.current).toBe(screen.getByRole("dialog"));
  });
});
