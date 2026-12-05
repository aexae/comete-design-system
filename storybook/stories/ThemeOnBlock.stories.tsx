// Thème posé sur un bloc — stories Storybook du composant Theme
import { Button, Skeleton, Theme } from "@aexae/comete-design-system/components";
import { NfcBadgeScan } from "@aexae/comete-illustrations/animated";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { expect, within } from "storybook/test";
import { Labeled, LabeledRow } from "./_labeled";
import { GuidelinesFlat } from "./_guidelines";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";

type Mode = "light" | "dark";

const BLOCK_STYLE: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "var(--space200)",
  padding: "var(--space300)",
  borderRadius: "var(--radius200)",
};

const PROBE_STYLE: CSSProperties = { display: "block", width: 0, height: 0 };

/**
 * Bloc thémé. Les sondes invisibles exposent un token sémantique, un token de composant
 * et un token de mécanique (squelette), lus par le test de la story.
 */
function ThemedBlock({
  mode,
  id,
  children,
}: {
  mode: Mode;
  id: string;
  children?: ReactNode;
}): ReactElement {
  return (
    <Theme mode={mode} style={BLOCK_STYLE} data-testid={`${id}-block`}>
      <span
        data-testid={`${id}-semantic`}
        style={{ ...PROBE_STYLE, background: "var(--surface-default)" }}
      />
      <span
        data-testid={`${id}-component`}
        style={{ ...PROBE_STYLE, background: "var(--illustration-backdrop-color-surface)" }}
      />
      <span
        data-testid={`${id}-skeleton`}
        style={{ ...PROBE_STYLE, background: "var(--background-skeleton-default)" }}
      />
      <NfcBadgeScan state="success" width={126} height={131} />
      <Skeleton width={126} height={12} />
      <Button>Valider</Button>
      {children}
    </Theme>
  );
}

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Foundation/Thème sur un bloc",
  component: Theme,
  tags: ["autodocs"],
  parameters: {
    docs: {
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Montrer un aperçu clair et sombre côte à côte.",
                "Un encart dans le thème opposé à celui de la page.",
              ]}
              avoid={[
                "Le thème de toute l’application → ThemeProvider.",
                "Un attribut `data-theme` écrit à la main : il ne se transmet pas aux calques.",
                "Une surface sombre fixe aux couleurs Comète → `surface.comete`, sans changer de thème.",
              ]}
              best={[
                "Laisser les calques ouverts depuis le bloc (Popup, Select, ModalDialog…) reprendre son thème.",
                "Poser un fond sur le bloc : le thème change les couleurs, pas la surface du parent.",
              ]}
              accessibility={["Vérifier les contrastes dans les deux thèmes du bloc."]}
            />
          }
        />
      ),
      description: {
        component:
          "Pose le thème clair ou sombre sur un bloc, quel que soit celui de la page : aperçu côte à côte, encart inversé. Pas pour le thème de toute l’application : utiliser ThemeProvider.\n\nLe thème se pose d'ordinaire sur `<html>` (`ThemeProvider`). Le composant `Theme` le pose sur un bloc, par exemple pour un aperçu clair et sombre côte à côte. Le bloc est thémé en entier : tokens sémantiques, tokens de composant, couleur du texte, surface et contrôles natifs. Les calques flottants ouverts depuis le bloc (Popup, Menu, Select, ModalDialog, Drawer…) reprennent son thème, bien qu'ils soient rendus ailleurs dans la page (voir la page « Calques »). Utiliser `Theme` plutôt qu'un attribut `data-theme` écrit à la main : seul le composant transmet le thème aux calques.",
      },
    },
  },
  argTypes: {
    mode: { control: "inline-radio", options: ["light", "dark"] satisfies Mode[] },
    hasBackground: { control: "boolean" },
  },
  args: { mode: "dark", hasBackground: true },
} satisfies Meta<typeof Theme>;

export default meta;
type Story = StoryObj<typeof meta>;

const background = (canvasElement: HTMLElement, id: string): string =>
  getComputedStyle(within(canvasElement).getByTestId(id)).backgroundColor;

// -----------------------------------------------------------------------

export const Default: Story = {
  name: "Bloc thémé",
  render: (args) => (
    <Theme {...args} style={BLOCK_STYLE}>
      <NfcBadgeScan state="success" width={126} height={131} />
      <Button>Valider</Button>
    </Theme>
  ),
};

export const SideBySide: Story = {
  name: "Clair et sombre côte à côte",
  render: () => (
    <LabeledRow align="stretch">
      <Labeled label='<Theme mode="light">'>
        <ThemedBlock mode="light" id="light" />
      </Labeled>
      <Labeled label='<Theme mode="dark">'>
        <ThemedBlock mode="dark" id="dark" />
      </Labeled>
    </LabeledRow>
  ),
  play: async ({ canvasElement }) => {
    // Sémantique, token de composant et token de mécanique changent avec le thème du bloc.
    for (const probe of ["semantic", "component", "skeleton"]) {
      await expect(background(canvasElement, `dark-${probe}`)).not.toBe(
        background(canvasElement, `light-${probe}`)
      );
    }
    // Chaque bloc pose son color-scheme : contrôles natifs et ascenseurs suivent.
    const canvas = within(canvasElement);
    await expect(getComputedStyle(canvas.getByTestId("light-block")).colorScheme).toBe("light");
    await expect(getComputedStyle(canvas.getByTestId("dark-block")).colorScheme).toBe("dark");
  },
};

export const Nested: Story = {
  name: "Bloc clair dans un bloc sombre",
  render: () => (
    <LabeledRow align="stretch">
      <Labeled label="Référence claire">
        <ThemedBlock mode="light" id="reference" />
      </Labeled>
      <Labeled label="Sombre, avec un bloc clair à l'intérieur">
        <ThemedBlock mode="dark" id="outer">
          <ThemedBlock mode="light" id="inner" />
        </ThemedBlock>
      </Labeled>
    </LabeledRow>
  ),
  play: async ({ canvasElement }) => {
    // Le bloc clair imbriqué retrouve exactement les couleurs du thème clair, y compris
    // pour le squelette, qui se lisait autrefois sur l'ancêtre sombre.
    for (const probe of ["semantic", "component", "skeleton"]) {
      await expect(background(canvasElement, `inner-${probe}`)).toBe(
        background(canvasElement, `reference-${probe}`)
      );
      await expect(background(canvasElement, `outer-${probe}`)).not.toBe(
        background(canvasElement, `inner-${probe}`)
      );
    }
    const canvas = within(canvasElement);
    await expect(getComputedStyle(canvas.getByTestId("inner-block")).color).toBe(
      getComputedStyle(canvas.getByTestId("reference-block")).color
    );
  },
};
