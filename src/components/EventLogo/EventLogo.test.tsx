// Tests unitaires pour EventLogo
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EventLogo } from "./EventLogo";

describe("EventLogo", () => {
  it("should render an SVG with the cartouche viewBox", () => {
    const { container } = render(<EventLogo />);
    expect(container.querySelector("svg")?.getAttribute("viewBox")).toBe("0 0 238 69");
  });

  it("should have displayName set to EventLogo", () => {
    expect(EventLogo.displayName).toBe("EventLogo");
  });

  it("should be aria-hidden by default", () => {
    const { container } = render(<EventLogo />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });

  it("should have role img and aria-label when aria-label is provided", () => {
    render(<EventLogo event="cafe" aria-label="Café Comète" />);
    expect(screen.getByRole("img")).toHaveAttribute("aria-label", "Café Comète");
  });

  it("should apply the light theme class by default", () => {
    const { container } = render(<EventLogo />);
    expect(container.querySelector(".comete-event--light")).toBeInTheDocument();
  });

  it("should apply the dark theme class when theme is dark", () => {
    const { container } = render(<EventLogo theme="dark" />);
    expect(container.querySelector(".comete-event--dark")).toBeInTheDocument();
  });

  it("should draw a different name when event changes", () => {
    const club = render(<EventLogo event="club" />).container.innerHTML;
    const cafe = render(<EventLogo event="cafe" />).container.innerHTML;
    expect(club).not.toBe(cafe);
  });

  it("should apply custom className", () => {
    const { container } = render(<EventLogo className="custom" />);
    expect(container.firstElementChild).toHaveClass("custom");
  });
});
