import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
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

  describe("top layer", () => {
    afterEach(() => {
      vi.restoreAllMocks();
      Reflect.deleteProperty(HTMLElement.prototype, "showPopover");
    });

    it("should stay positioned by its CSS when the Popover API is missing", () => {
      render(<PopoverPanel data-testid="panel" />);
      const panel = screen.getByTestId("panel");
      expect(panel).not.toHaveAttribute("popover");
      expect(panel).not.toHaveAttribute("data-top-layer");
    });

    /** jsdom ne calcule pas de mise en page : on fournit le parent positionné et ses mesures. */
    function mockLayout(viewportHeight: number): ReturnType<typeof vi.fn> {
      const showPopover = vi.fn();
      Object.defineProperty(HTMLElement.prototype, "showPopover", {
        configurable: true,
        value: showPopover,
      });
      vi.spyOn(HTMLElement.prototype, "offsetParent", "get").mockImplementation(function (
        this: HTMLElement
      ) {
        return this.parentElement;
      });
      vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockReturnValue(36);
      vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockReturnValue(0);
      vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(32);
      vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(200);
      vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(viewportHeight);
      vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(1000);
      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
        new DOMRect(40, 100, 200, 32)
      );
      return showPopover;
    }

    it("should move to the top layer under its positioned parent when the API exists", () => {
      const showPopover = mockLayout(800);
      render(
        <div>
          <PopoverPanel data-testid="panel" />
        </div>
      );
      const panel = screen.getByTestId("panel");
      expect(showPopover).toHaveBeenCalledTimes(1);
      expect(panel).toHaveAttribute("popover", "manual");
      expect(panel).toHaveAttribute("data-top-layer");
      expect(panel.style.getPropertyValue("--_panel-top")).toBe("136px");
      expect(panel.style.getPropertyValue("--_panel-left")).toBe("40px");
    });

    it("should open upwards when there is no room below but room above", () => {
      mockLayout(150);
      render(
        <div>
          <PopoverPanel data-testid="panel" />
        </div>
      );
      expect(screen.getByTestId("panel").style.getPropertyValue("--_panel-top")).toBe("64px");
    });
  });
});
