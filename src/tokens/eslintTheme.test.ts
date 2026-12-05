// Les règles ESLint partagées (eslint/index.js) refusent bien ce qu'elles annoncent.
import { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { describe, expect, it } from "vitest";
import comete, { overlayRules, themeRules } from "../../eslint/index.js";

const linter = new Linter({ configType: "flat" });

function lint(code: string, rules: Linter.RulesRecord): string[] {
  return linter
    .verify(
      code,
      [
        {
          files: ["**/*.tsx"],
          languageOptions: {
            parser: tseslint.parser,
            parserOptions: { ecmaFeatures: { jsx: true } },
          },
          rules,
        },
      ],
      "fichier.tsx"
    )
    .map((message) => message.ruleId ?? message.message);
}

describe("règles ESLint du thème de bloc", () => {
  it("should refuse a hand-written data-theme attribute", () => {
    expect(lint('const a = <div data-theme="dark" />;', themeRules)).toEqual([
      "no-restricted-syntax",
    ]);
    expect(lint("const a = <div data-theme={mode} />;", themeRules)).toEqual([
      "no-restricted-syntax",
    ]);
  });

  it("should refuse data-theme spread from an object literal", () => {
    expect(lint('const a = <div {...{ "data-theme": "dark" }} />;', themeRules)).toEqual([
      "no-restricted-syntax",
    ]);
  });

  it("should accept the Theme component and other data attributes", () => {
    expect(
      lint('const a = <Theme mode="dark"><div data-testid="x" /></Theme>;', themeRules)
    ).toEqual([]);
  });

  it("should refuse portal primitives outside the envelopes", () => {
    expect(lint('import { Popover } from "react-aria-components";', overlayRules)).toEqual([
      "no-restricted-imports",
    ]);
    expect(
      lint('import { ModalOverlay, Modal } from "react-aria-components";', overlayRules)
    ).toEqual(["no-restricted-imports", "no-restricted-imports"]);
    expect(lint('import { createPortal } from "react-dom";', overlayRules)).toEqual([
      "no-restricted-imports",
    ]);
  });

  it("should accept the other React Aria exports", () => {
    expect(
      lint(
        'import { Button, PopoverContext, DialogTrigger } from "react-aria-components";',
        overlayRules
      )
    ).toEqual([]);
  });

  it("should expose an app config and a strict config", () => {
    expect(comete.configs.app).toHaveLength(1);
    expect(comete.configs.strict).toHaveLength(2);
    expect(comete.configs.app[0]?.rules).toBe(themeRules);
  });
});
