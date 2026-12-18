import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Divider } from "./Divider";

describe("Divider", () => {
  it("should render with role separator by default", () => {
    const { getByRole } = render(<Divider />);
    expect(getByRole("separator")).toBeInTheDocument();
  });

  it("should default to horizontal orientation", () => {
    const { getByRole } = render(<Divider />);
    const sep = getByRole("separator");
    expect(sep.className).toContain("horizontal");
    expect(sep.className).not.toContain("vertical");
  });

  it("should render with vertical orientation when specified", () => {
    const { getByRole } = render(<Divider orientation="vertical" />);
    const sep = getByRole("separator");
    expect(sep).toHaveAttribute("aria-orientation", "vertical");
    expect(sep.className).toContain("vertical");
  });

  it("should apply additional className", () => {
    const { getByRole } = render(<Divider className="custom-class" />);
    expect(getByRole("separator").className).toContain("custom-class");
  });

  it("should always include the base divider class", () => {
    const { getByRole } = render(<Divider />);
    expect(getByRole("separator").className).toContain("divider");
  });

  it("should default to subtle appearance", () => {
    const { getByRole } = render(<Divider />);
    const sep = getByRole("separator");
    expect(sep.className).toContain("subtle");
    expect(sep.className).not.toContain("bold");
  });

  it("should apply bold appearance when specified", () => {
    const { getByRole } = render(<Divider appearance="bold" />);
    const sep = getByRole("separator");
    expect(sep.className).toContain("bold");
    expect(sep.className).not.toContain("subtle");
  });

  it("should read only the divider tokens when styled", () => {
    const css = readFileSync("src/components/Divider/Divider.module.css", "utf8");
    const vars = [...css.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((m) => m[1]);
    expect(vars.length).toBeGreaterThan(0);
    expect(vars.every((v) => v?.startsWith("--divider-"))).toBe(true);
  });
});
