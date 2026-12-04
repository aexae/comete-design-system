// Thème posé sur un bloc — stories Storybook
import { Button } from "@aexae/comete-design-system/components";
import { NfcBadgeScan } from "@aexae/comete-illustrations/animated";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { expect, within } from "storybook/test";
import { Labeled, LabeledRow } from "./_labeled";

type Theme = "light" | "dark";

const BLOCK_STYLE: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "var(--space200)",
  padding: "var(--space300)",
  borderRadius: "var(--radius200)",
  background: "var(--surface-default)",
  color: "var(--text-default-boldest-default)",
};

const PROBE_STYLE: CSSProperties = { display: "block", width: 0, height: 0 };

/**
 * Bloc thémé. Les deux sondes invisibles exposent un token sémantique et un token de
 * composant, lus par le test de la story.
 */
function ThemedBlock({
  theme,
  id,
  children,
}: {
  theme: Theme;
  id: string;
  children?: ReactNode;
}): ReactElement {
  return (
    <div data-theme={theme} style={BLOCK_STYLE}>
      <span
        data-testid={`${id}-semantic`}
        style={{ ...PROBE_STYLE, background: "var(--surface-default)" }}
      />
      <span
        data-testid={`${id}-component`}
        style={{ ...PROBE_STYLE, background: "var(--illustration-backdrop-color-surface)" }}
      />
      <NfcBadgeScan state="success" width={126} height={131} />
      <Button>Valider</Button>
      {children}
    </div>
  );
}

// -----------------------------------------------------------------------
// Meta

const meta: Meta = {
  title: "Foundation/Thème sur un bloc",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          'Le thème se pose d\'ordinaire sur `<html>` (`ThemeProvider`). Il peut aussi se poser sur un bloc avec `data-theme="light"` ou `data-theme="dark"`, par exemple pour un aperçu clair et sombre côte à côte. Depuis `@aexae/comete-design-tokens` 0.73.0, le bloc est thémé en entier : tokens sémantiques et tokens de composant y sont recalculés, quel que soit le thème de la page.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

const color = (canvasElement: HTMLElement, id: string): string =>
  getComputedStyle(within(canvasElement).getByTestId(id)).backgroundColor;

// -----------------------------------------------------------------------

export const SideBySide: Story = {
  name: "Clair et sombre côte à côte",
  render: () => (
    <LabeledRow align="stretch">
      <Labeled label='data-theme="light"'>
        <ThemedBlock theme="light" id="light" />
      </Labeled>
      <Labeled label='data-theme="dark"'>
        <ThemedBlock theme="dark" id="dark" />
      </Labeled>
    </LabeledRow>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // Le sémantique et le token de composant changent tous les deux avec le thème du bloc.
    await expect(color(canvasElement, "dark-semantic")).not.toBe(
      color(canvasElement, "light-semantic")
    );
    await expect(color(canvasElement, "dark-component")).not.toBe(
      color(canvasElement, "light-component")
    );
  },
};

export const Nested: Story = {
  name: "Bloc clair dans un bloc sombre",
  render: () => (
    <LabeledRow align="stretch">
      <Labeled label="Référence claire">
        <ThemedBlock theme="light" id="reference" />
      </Labeled>
      <Labeled label="Sombre, avec un bloc clair à l'intérieur">
        <ThemedBlock theme="dark" id="outer">
          <ThemedBlock theme="light" id="inner" />
        </ThemedBlock>
      </Labeled>
    </LabeledRow>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // Le bloc clair imbriqué retrouve exactement les couleurs du thème clair.
    await expect(color(canvasElement, "inner-semantic")).toBe(
      color(canvasElement, "reference-semantic")
    );
    await expect(color(canvasElement, "inner-component")).toBe(
      color(canvasElement, "reference-component")
    );
    await expect(color(canvasElement, "outer-component")).not.toBe(
      color(canvasElement, "inner-component")
    );
  },
};
