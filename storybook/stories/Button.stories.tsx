import { Button, DensityProvider, Theme } from "@aexae/comete-design-system";
import type { ButtonColor, ButtonProps } from "@aexae/comete-design-system";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/Button.usage";
import usageSource from "./usage/Button.usage.tsx?raw";
import { Labeled, LabeledRow } from "./_labeled";

// ----------------------------------------------------------------------
// Figma design URLs — public file, addon-designs embeds

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";

/** Builds a Figma URL with a specific node ID for the addon-designs panel */
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// ----------------------------------------------------------------------

const BUTTON_COLORS = [
  "default",
  "subtle",
  "subtlest",
  "comete",
  "success",
  "critical",
  "warning",
  "information",
  "brand",
  "accentPurple",
  "accentTeal",
  "accentTurquoise",
  "accentMagenta",
  "accentBlueGrey",
] as const satisfies readonly ButtonColor[];

const meta: Meta<ButtonProps> = {
  title: "Components/Button",
  component: Button,
  tags: ["autodocs"],
  argTypes: {
    appearance: {
      control: "select",
      options: ["contained", "outlined", "subtle", "link", "link-subtle"],
    },
    color: {
      control: "select",
      options: [...BUTTON_COLORS, "inverted"],
    },
    density: {
      control: "select",
      options: ["compact", "default", "touch"],
      description: "Densité — hauteur/padding/radius (échelle partagée avec les champs).",
    },
    isInline: {
      control: "boolean",
      description:
        "Composition inline — supprime padding et hauteur minimale, pour un bouton lien inséré dans du texte. Ignore `density`.",
    },
    isDisabled: {
      control: "boolean",
    },
    isLoading: {
      control: "boolean",
    },
    isSelected: {
      control: "boolean",
    },
    iconBefore: {
      control: "select",
      options: ["none", "Image", "Lock", "Download", "Check"],
      description: "Icon before the label",
      table: { category: "Icons" },
    },
    iconAfter: {
      control: "select",
      options: ["none", "ChevronRight", "ArrowDropDown", "Image"],
      description: "Icon after the label",
      table: { category: "Icons" },
    },
    shape: {
      // Masqué par défaut : `shape` n'agit que sur un bouton icon-only (ou
      // `collapseLabel` réduit). Sur un bouton à label il n'a aucun effet.
      // Le control est réactivé explicitement sur la story « Icon only ».
      control: false,
      description:
        "Forme en rendu icône seule : `round` (cercle) ou `square` (coins arrondis de la densité). Sans effet sur un bouton avec label visible.",
    },
  },
  args: {
    children: "Button",
    appearance: "contained",
    color: "default",
    density: "default",
    onPress: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          "Button déclenche une action, comme enregistrer ou supprimer. Son apparence indique l’importance de l’action dans la page.\n\nPour aller vers une autre page, utiliser un lien.",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <GuidelinesFlat
              doExample={{
                example: <Button color="critical">Supprimer</Button>,
                caption:
                  "Couleur sémantique alignée sur l'action (`critical` pour une action destructrice).",
              }}
              dontExample={{
                example: <Button color="critical">Enregistrer</Button>,
                caption: "Ne pas utiliser une couleur critique pour une action non destructrice.",
              }}
              when={[
                "Déclencher une action immédiate (soumettre, enregistrer, ouvrir une modale, lancer un traitement).",
                "Hiérarchiser les actions par apparence : `contained` pour l'action principale, `outlined`/`subtle` pour les secondaires.",
              ]}
              avoid={[
                "Naviguer entre des pages → Breadcrumbs ou SideNavItem.",
                '`color="inverted"` sur une surface claire : il est fait pour une surface inversée et disparaît ailleurs.',
                '`color="inverted"` sur la surface navy fixe `surface.comete` : `inverted` suit le thème et devient foncé en thème sombre.',
              ]}
              best={[
                "Regrouper des actions liées dans un ButtonGroup (action principale à droite).",
                "Densité alignée sur les champs voisins (`compact`/`default`/`touch`) ; `isLoading` pour désactiver + signaler un traitement.",
                'Réserver `color="critical"` aux actions destructrices, avec confirmation si irréversible.',
                'Sur une surface inversée (`surface.inverted` : encart contrasté, bandeau inversé), utiliser `color="inverted"` dans toutes les apparences. Il suit le thème, fonds translucides, anneau de focus dédié.',
              ]}
              accessibility={[
                "Libellé = verbe d'action explicite ; éviter les libellés vagues (« OK », « Oui »).",
                "`isLoading` / `isDisabled` doivent rester perceptibles au clavier et aux lecteurs d'écran.",
              ]}
            />
          }
        />
      ),
    },
    design: {
      type: "figma",
      url: figmaUrl("19940:889"),
    },
  },
};

export default meta;
type Story = StoryObj<ButtonProps>;

// ----------------------------------------------------------------------

export const Default: Story = {
  parameters: {
    design: {
      type: "figma",
      url: figmaUrl("19940:193"),
    },
  },
};

export const Comete: Story = {
  args: { color: "comete", children: "Enregistrer" },
  parameters: {
    design: {
      type: "figma",
      url: figmaUrl("19940:280"),
    },
  },
};

// Test : jouée par Vitest seulement, absente du menu et de la doc.
export const CometeTest: Story = {
  ...Comete,
  name: "Comete (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button"));
    void expect(args.onPress).toHaveBeenCalledOnce();
  },
};

export const Success: Story = {
  args: { color: "success", children: "Valider" },
  parameters: {
    design: {
      type: "figma",
      url: figmaUrl("19940:309"),
    },
  },
};

export const Critical: Story = {
  args: { color: "critical", children: "Supprimer" },
  parameters: {
    design: {
      type: "figma",
      url: figmaUrl("19940:338"),
    },
  },
};

export const Warning: Story = {
  args: { color: "warning", children: "Attention" },
  parameters: {
    design: {
      type: "figma",
      url: figmaUrl("19940:367"),
    },
  },
};

export const Information: Story = {
  args: { color: "information", children: "En savoir plus" },
  parameters: {
    design: {
      type: "figma",
      url: figmaUrl("19940:396"),
    },
  },
};

/** Couleur de la marque cliente (`BrandProvider`). Sans provider, rend comme `comete`. */
export const Brand: Story = {
  args: { color: "brand", children: "Enregistrer" },
  parameters: {
    design: {
      type: "figma",
      url: figmaUrl("19960:193"),
    },
  },
};

const ACCENT_COLORS = [
  "accentPurple",
  "accentTeal",
  "accentTurquoise",
  "accentMagenta",
  "accentBlueGrey",
] as const satisfies readonly ButtonColor[];

/** Les 5 couleurs d'accent sur les 5 apparences. */
export const AccentColors: Story = {
  name: "Accent colors",
  parameters: {
    design: {
      type: "figma",
      url: figmaUrl("19960:222"),
    },
  },
  render: () => (
    <div style={{ display: "grid", gap: "var(--space200)" }}>
      {(["contained", "outlined", "subtle", "link", "link-subtle"] as const).map((appearance) => (
        <LabeledRow key={appearance}>
          {ACCENT_COLORS.map((color) => (
            <Labeled key={color} label={`${appearance} · ${color}`}>
              <Button appearance={appearance} color={color} iconBefore="Add">
                Ajouter
              </Button>
            </Labeled>
          ))}
        </LabeledRow>
      ))}
    </div>
  ),
};

/**
 * `inverted` — pour un bouton posé sur une surface inversée (`surface.inverted`). Suit le
 * thème : clair sur encre en thème clair, encre sur blanc en thème sombre. Fonds
 * translucides (`background.inverted.*`), texte et icône inversés, liens à états
 * (`text.inverted.hovered` / `pressed`).
 */
export const Inverted: Story = {
  parameters: {
    design: {
      type: "figma",
      url: figmaUrl("20975:427"),
    },
  },
  render: () => (
    <div
      style={{
        display: "grid",
        gap: "var(--space200)",
        padding: "var(--space300)",
        background: "var(--surface-inverted)",
        borderRadius: "var(--radius050)",
      }}
    >
      {(["contained", "outlined", "subtle", "link", "link-subtle"] as const).map((appearance) => (
        <div
          key={appearance}
          style={{ display: "flex", gap: "var(--space200)", alignItems: "center" }}
        >
          <Button appearance={appearance} color="inverted" iconBefore="Add">
            {appearance}
          </Button>
          <Button
            appearance={appearance}
            color="inverted"
            iconBefore="Add"
            aria-label={appearance}
          />
          <Button appearance={appearance} color="inverted" isDisabled>
            disabled
          </Button>
        </div>
      ))}
    </div>
  ),
};

const FIXED_SURFACES = [
  { background: "var(--banner-color-warning-background)", color: "onLightSurface" },
  { background: "var(--banner-color-critical-background)", color: "onDarkSurface" },
  { background: "var(--banner-color-information-background)", color: "onDarkSurface" },
  { background: "var(--banner-color-announcement-background)", color: "onDarkSurface" },
] as const;

function FixedSurfaceLinks() {
  return (
    <div style={{ display: "grid", gap: "var(--space100)" }}>
      {FIXED_SURFACES.map(({ background, color }) => (
        <div
          key={background}
          style={{
            display: "flex",
            gap: "var(--space200)",
            alignItems: "center",
            padding: "var(--space150)",
            background,
          }}
        >
          <Button appearance="link" color={color}>
            {color}
          </Button>
          <Button appearance="link" color={color} iconBefore="OpenInNew">
            Avec icône
          </Button>
          <Button appearance="link" color={color} isDisabled>
            disabled
          </Button>
        </div>
      ))}
    </div>
  );
}

/**
 * `onDarkSurface` et `onLightSurface` : bouton `link` posé sur un fond de couleur fixe, qui ne
 * change pas avec le thème (Banner, Card bold, image). Contrairement à `inverted`, la couleur
 * reste la même en thème clair et en thème sombre. Réservées à `link`.
 */
export const OnFixedSurface: Story = {
  name: "Sur fond de couleur fixe",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space300)" }}>
      <FixedSurfaceLinks />
      <Theme mode="dark">
        <div style={{ padding: "var(--space200)", background: "var(--surface-default)" }}>
          <FixedSurfaceLinks />
        </div>
      </Theme>
    </div>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dark = canvas.getAllByRole("button", { name: "onDarkSurface" });
    const light = canvas.getAllByRole("button", { name: "onLightSurface" });
    // Même couleur dans le bloc clair et dans le bloc sombre.
    for (const group of [dark, light]) {
      const colors = new Set(group.map((button) => getComputedStyle(button).color));
      await expect(colors.size).toBe(1);
    }
    await expect(getComputedStyle(dark[0]).color).toBe("rgb(255, 255, 255)");
  },
};

// ----------------------------------------------------------------------

export const Outlined: Story = {
  args: { appearance: "outlined", color: "comete", children: "Annuler" },
  parameters: {
    design: {
      type: "figma",
      url: figmaUrl("19940:512"),
    },
  },
};

export const Subtle: Story = {
  args: { appearance: "subtle", color: "default", children: "Voir plus" },
  parameters: {
    design: {
      type: "figma",
      url: figmaUrl("19940:657"),
    },
  },
};

export const Link: Story = {
  args: { appearance: "link", color: "default", children: "En savoir plus" },
  parameters: {
    design: {
      type: "figma",
      url: figmaUrl("19940:890"),
    },
  },
};

/**
 * `isInline` — cas spécial de composition inline : padding nul et hauteur
 * minimale réduite, pour un bouton `link`/`link-subtle` inséré dans un paragraphe
 * sans générer d'espace disgracieux dans le texte.
 */
export const InlineLink: Story = {
  name: "Inline link (isInline)",
  args: {
    isInline: true,
    appearance: "link",
    color: "default",
    children: "politique de confidentialité",
  },
  render: (args) => (
    <p style={{ maxWidth: 420, lineHeight: 1.6 }}>
      Consultez notre <Button {...args} /> avant de continuer. Le bouton reste dans le fil du texte,
      sans padding superflu.
    </p>
  ),
};

export const LinkSubtle: Story = {
  args: { appearance: "link-subtle", color: "default", children: "Voir les détails" },
  parameters: {
    design: {
      type: "figma",
      url: figmaUrl("19940:1122"),
    },
  },
};

// ----------------------------------------------------------------------

export const Compact: Story = {
  args: { density: "compact", color: "comete", children: "Compact" },
};

export const Touch: Story = {
  args: { density: "touch", color: "comete", children: "Cible tactile" },
};

export const TouchViaProvider: Story = {
  name: "Touch via DensityProvider",
  render: () => (
    <DensityProvider density="touch">
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <Button color="comete">Hérite touch</Button>
        <Button appearance="outlined">Hérite touch</Button>
        {/* override local : repasse en compact malgré le provider */}
        <Button density="compact">Override compact</Button>
      </div>
    </DensityProvider>
  ),
};

export const Inline: Story = {
  args: { isInline: true, appearance: "link-subtle", children: "Inline" },
};

// ----------------------------------------------------------------------

export const Disabled: Story = {
  args: { isDisabled: true, color: "comete", children: "Désactivé" },
};

// Test : jouée par Vitest seulement, absente du menu et de la doc.
export const DisabledTest: Story = {
  ...Disabled,
  name: "Disabled (test)",
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");
    await userEvent.click(button);
    void expect(args.onPress).not.toHaveBeenCalled();
    void expect(button).toBeDisabled();
  },
};

/** Bouton en état sélectionné — style visuel persistant (ex : toggle actif) */
export const Selected: Story = {
  args: { isSelected: true, color: "comete", children: "Sélectionné" },
};

/** Bouton en état loading (spinner remplace le contenu) */
export const Loading: Story = {
  args: { isLoading: true, color: "comete", children: "Enregistrer" },
};

// ----------------------------------------------------------------------

/**
 * Vérifie la navigation clavier : Tab pour focus, Enter pour déclencher onPress. Jouée par
 * Vitest seulement, absente du menu et de la doc.
 */
export const KeyboardNavigation: Story = {
  tags: ["!dev", "!autodocs"],
  args: { color: "comete", children: "Action clavier" },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");
    await userEvent.tab();
    void expect(button).toHaveFocus();
    void expect(button).toHaveAttribute("data-focus-visible");
    await userEvent.keyboard("{Enter}");
    void expect(args.onPress).toHaveBeenCalledOnce();
  },
};

// ----------------------------------------------------------------------

/** Icône avant le label */
export const WithIconBefore: Story = {
  args: {
    color: "comete",
    children: "Enregistrer",
    iconBefore: "Lock",
  },
};

/** Icône après le label */
export const WithIconAfter: Story = {
  args: {
    color: "comete",
    children: "Continuer",
    iconAfter: "ChevronRight",
  },
};

// ----------------------------------------------------------------------

/** Bouton icon-only (sans label) */
export const IconOnly: Story = {
  name: "Icon only",
  args: { iconBefore: "Image", color: "comete", children: "", shape: "round" },
  // `shape` n'a d'effet que sur un bouton icon-only : on réactive le control ici.
  argTypes: {
    shape: {
      control: "inline-radio",
      options: ["round", "square"],
      description:
        "`round` = cercle ; `square` = coins arrondis de la densité (alignement toolbar).",
    },
  },
  render: (args) => <Button {...args} />,
};

/** Bouton icon-only (sans label) sur toutes les couleurs */
export const IconOnlyAllColors: Story = {
  name: "Icon only — All colors",
  render: (args) => (
    <LabeledRow>
      {BUTTON_COLORS.map((color) => (
        <Labeled key={color} label={color}>
          <Button color={color} appearance={args.appearance} iconBefore="Add" aria-label={color} />
        </Labeled>
      ))}
    </LabeledRow>
  ),
};

/** Les 5 apparences en bouton icon-only (sans label), couleur default. */
export const IconOnlyAllVariants: Story = {
  name: "Icon only — All variants",
  render: () => (
    <LabeledRow>
      {(
        [
          ["contained", "Contained"],
          ["outlined", "Outlined"],
          ["link", "Link"],
          ["subtle", "Subtle"],
          ["link-subtle", "Link Subtle"],
        ] as const
      ).map(([appearance, label]) => (
        <Labeled key={appearance} label={label}>
          <Button appearance={appearance} color="default" iconBefore="Add" aria-label={label} />
        </Labeled>
      ))}
    </LabeledRow>
  ),
};

/** Bouton icon-only à chaque densité : toujours circulaire et parfaitement carré
 *  (width = height), quelle que soit la densité. */
export const IconOnlyAllDensities: Story = {
  name: "Icon only — All densities",
  render: () => (
    <LabeledRow>
      {(["compact", "default", "touch"] as const).map((density) => (
        <Labeled key={density} label={density}>
          <Button iconBefore="Add" color="comete" density={density} />
        </Labeled>
      ))}
    </LabeledRow>
  ),
};

// ----------------------------------------------------------------------

/** All contained color variants side by side */
export const AllColors: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <Button color="default" appearance={args.appearance}>
        Default
      </Button>
      <Button color="subtle" appearance={args.appearance}>
        Subtle
      </Button>
      <Button color="subtlest" appearance={args.appearance}>
        Subtlest
      </Button>
      <Button color="comete" appearance={args.appearance}>
        Comete
      </Button>
      <Button color="success" appearance={args.appearance}>
        Success
      </Button>
      <Button color="critical" appearance={args.appearance}>
        Critical
      </Button>
      <Button color="warning" appearance={args.appearance}>
        Warning
      </Button>
      <Button color="information" appearance={args.appearance}>
        Information
      </Button>
    </div>
  ),
};

/** All variants for the comete color */
export const AllVariants: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <Button appearance="contained" color="default">
        Contained
      </Button>
      <Button appearance="outlined" color="default">
        Outlined
      </Button>
      <Button appearance="link" color="default">
        Link
      </Button>
      <Button appearance="subtle" color="default">
        Subtle
      </Button>
      <Button appearance="link-subtle" color="default">
        Link Subtle
      </Button>
    </div>
  ),
};

export const AllDensities: Story = {
  name: "All densities",
  render: () => (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <Button density="compact" color="comete">
        Compact · 24
      </Button>
      <Button density="default" color="comete">
        Default · 32
      </Button>
      <Button density="touch" color="comete">
        Touch · 48
      </Button>
    </div>
  ),
};
