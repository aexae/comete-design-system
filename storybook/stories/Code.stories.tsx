// Code — stories Storybook
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Code, Text } from "@aexae/comete-design-system/components";
import { expect, fn, userEvent, within } from "storybook/test";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/Code.usage";
import usageSource from "./usage/Code.usage.tsx?raw";
import { GuidelinesFlat } from "./_guidelines";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Code",
  component: Code,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Code met en évidence un fragment technique dans une phrase, comme un nom de variable ou une rubrique de paie.\n\nPour un statut ou une catégorie, utiliser Tag. Pour mettre un mot en valeur, utiliser Text.",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <GuidelinesFlat
              compare={{
                intro: "Code signale un fragment technique, pas un statut ni une mise en valeur.",
                components: ["Code", "Tag", "Text"],
                rows: [
                  {
                    label: "Rôle",
                    cells: ["Fragment technique", "Statut ou catégorie", "Mettre un mot en valeur"],
                  },
                  { label: "Police", cells: ["Chasse fixe", "Texte courant", "Texte courant"] },
                  {
                    label: "Exemple",
                    cells: ["Rubrique Jours de congé payés", "Brouillon", "Montant en gras"],
                  },
                ],
              }}
              doExample={{
                example: (
                  <Text size="medium">
                    La rubrique <Code>Jours de congé payés</Code> entre dans le calcul.
                  </Text>
                ),
                caption: "Fragment court, à la valeur exacte, dans la phrase.",
              }}
              dontExample={{
                example: (
                  <Text size="medium">
                    <Code>Pensez à valider la saisie avant la fin du mois</Code>
                  </Text>
                ),
                caption: "Ne pas mettre une phrase entière en Code pour la faire ressortir.",
              }}
              when={[
                "Citer un fragment technique dans une phrase : nom de variable, valeur, identifiant, rubrique.",
                "Proposer un fragment à insérer ou à copier d’un clic, avec `onPress`.",
                "Marquer le fragment actif d’une formule avec `isSelected`.",
              ]}
              avoid={[
                "Un statut ou une catégorie → Tag.",
                "Mettre un mot en valeur → Text en gras.",
                "Ouvrir une page → un lien.",
                "Un raccourci clavier → Kbd.",
              ]}
              best={[
                "Fragment court, jamais une phrase entière.",
                "Valeur exacte, telle qu’elle apparaît ailleurs, pour la retrouver ou la copier.",
                "Cliquable seulement avec une action claire. Préciser l’action par `aria-label` si le texte ne la dit pas.",
                "Code prend la taille du texte qui l’entoure. Dans Figma, choisir la taille du texte voisin.",
              ]}
              accessibility={[
                "Statique, Code est un élément `code`. Cliquable, c’est un bouton qui contient l’élément `code`.",
                "Clavier : Tab pour l’atteindre, Entrée ou Espace pour déclencher.",
                "`isSelected` est annoncé comme bouton enfoncé (`aria-pressed`).",
                "Texte à 4,5:1 au moins au repos et au survol, dans les deux thèmes.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("3212:58768") },
  },
  argTypes: {
    children: { control: "text" },
    isSelected: { control: "boolean" },
    isDisabled: { control: "boolean" },
    className: { control: "text" },
  },
  args: {
    children: "Jours de congé payés",
  },
} satisfies Meta<typeof Code>;

export default meta;
type Story = StoryObj<typeof Code>;

// -----------------------------------------------------------------------
// Stories

/** Fragment statique, sans action. */
export const Default: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("22852:120") } },
};

/** Code dans une phrase. */
export const InlineWithText: Story = {
  name: "Inline with text",
  render: () => (
    <Text size="medium">
      La propriété <Code>font-size</Code> accepte des valeurs en <Code>rem</Code> ou en{" "}
      <Code>px</Code>.
    </Text>
  ),
};

/** Code reprend la taille du texte qui l’entoure. */
export const Sizes: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("22852:150") } },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space150)" }}>
      <Text size="small">
        Texte small avec <Code>Jours de congé payés</Code>
      </Text>
      <Text size="medium">
        Texte medium avec <Code>Jours de congé payés</Code>
      </Text>
      <Text size="large">
        Texte large avec <Code>Jours de congé payés</Code>
      </Text>
    </div>
  ),
};

/** Cliquable : un bouton qui déclenche une action, comme insérer la rubrique. */
export const Interactive: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("22852:123") } },
  args: { onPress: fn() },
};

/** Fragment actif, comme la rubrique en cours dans une formule. */
export const Selected: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("22852:135") } },
  args: { onPress: fn(), isSelected: true },
};

/** Action indisponible : opacité, couleurs conservées. */
export const Disabled: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("22852:132") } },
  args: { onPress: fn(), isDisabled: true },
};

/** Un identifiant long passe à la ligne, le fond suit chaque morceau. */
export const LongValue: Story = {
  name: "Long value",
  render: () => (
    <div style={{ maxWidth: "var(--size3200)" }}>
      <Text size="medium">
        Clé : <Code>INDEMNITE_COMPENSATRICE_CONGES_PAYES_ANNEE_PRECEDENTE</Code>
      </Text>
    </div>
  ),
};

/** Éditeur de formule : un clic sur une rubrique la marque active. */
function FormulaDemo() {
  const items = ["Jours de congé payés", "Jours de congé sans solde", "Salaire de base"];
  const [active, setActive] = useState<string>(items[0] ?? "");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space100)" }}>
      <Text size="medium">Cliquez sur une rubrique pour l’ajouter à la formule.</Text>
      <Text size="medium">
        {items.map((item, i) => (
          <span key={item}>
            {i > 0 ? " + " : null}
            <Code isSelected={active === item} onPress={() => setActive(item)}>
              {item}
            </Code>
          </span>
        ))}
      </Text>
    </div>
  );
}

export const Formula: Story = {
  parameters: { controls: { disable: true } },
  render: () => <FormulaDemo />,
};

// -----------------------------------------------------------------------
// Play functions — tests d'interaction

/** Vérifie le clic et le clavier. Jouée par Vitest seulement, absente du menu et de la doc. */
export const InteractiveTest: Story = {
  tags: ["!dev", "!autodocs"],
  args: { onPress: fn() },
  play: async ({
    canvasElement,
    args,
  }: {
    canvasElement: HTMLElement;
    args: { onPress?: (e: never) => void };
  }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Jours de congé payés" });
    await userEvent.click(button);
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onPress).toHaveBeenCalledTimes(2);
  },
};

/** Vérifie que la taille suit le texte parent. Jouée par Vitest seulement. */
export const SizesTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => (
    <Text size="large">
      Texte large avec <Code>x</Code>
    </Text>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const code = canvasElement.querySelector("code");
    const parent = code?.parentElement;
    await expect(code).not.toBeNull();
    await expect(getComputedStyle(code as Element).fontSize).toBe(
      getComputedStyle(parent as Element).fontSize
    );
  },
};
