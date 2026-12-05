// Garde : aucun `var()` du DS ne lit un token déprécié de comete-design-tokens
// (alias gardés le temps de la migration, ex. `--text-default-default` devenu
// `--text-neutral-boldest-default` en tokens 0.52.0). Les tokens disabled
// (`--text-disabled`…) en font partie : le disabled passe par l'opacité.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { listSourceFiles, readDeprecatedTokens, referencedProperties } from "./cssTokens.testUtils";

describe("tokens dépréciés", () => {
  it("should find deprecated tokens in the tokens build", () => {
    expect(readDeprecatedTokens().size).toBeGreaterThan(0);
  });

  it("should not read any deprecated token through var()", () => {
    const deprecated = readDeprecatedTokens();
    const files = listSourceFiles(
      (path) => /\.(css|tsx?)$/.test(path) && !/\.(test\.tsx?|d\.ts)$/.test(path)
    );
    const offenders: string[] = [];
    for (const path of files) {
      for (const name of referencedProperties(readFileSync(path, "utf8"))) {
        if (deprecated.has(name)) offenders.push(`${path} → ${name}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
