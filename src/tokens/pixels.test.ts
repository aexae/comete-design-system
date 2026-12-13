// Garde anti-drift : chaque constante en pixels reflète le token de même nom.
import { describe, expect, it } from "vitest";
import { readTokens } from "./cssTokens.testUtils";
import { RADIUS_PX, SPACE_PX } from "./pixels";

describe("SPACE_PX et RADIUS_PX — miroir des tokens", () => {
  const tokens = new Map(readTokens().map((token) => [token.css, token]));

  it.each(Object.entries({ ...SPACE_PX, ...RADIUS_PX }))("should match --%s", (name, pixels) => {
    const token = tokens.get(`--${name}`);
    expect(token, `--${name} absent des tokens`).toBeDefined();
    expect(token?.deprecated).toBeNull();
    expect(token?.light).toBe(`${pixels}px`);
  });
});
