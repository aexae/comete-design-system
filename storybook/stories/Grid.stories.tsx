// Grid — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import {
  Button,
  Card,
  Field,
  Grid,
  Heading,
  Logo,
  SectionMessage,
  Stack,
  Text,
  TextField,
} from "@aexae/comete-design-system/components";
import styles from "./Grid.stories.module.css";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { withBlockPadding } from "./_stage";

// -----------------------------------------------------------------------
// Meta

const meta = {
  decorators: [withBlockPadding],
  title: "Layout/Grid",
  component: Grid,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Grille de colonnes responsive : tableaux de bord, galeries de cartes, formulaires en colonnes. Pas pour un empilement dans une seule direction (Stack) ni des éléments de tailles variées qui passent à la ligne (Cluster).",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Disposer des éléments en grille régulière (cartes, galeries, tableaux de bord).",
                "Quand on a besoin de colonnes/lignes alignées en 2 dimensions.",
                "Dashboards, galeries de cartes, listings en tuiles responsive.",
              ]}
              avoid={[
                "Un simple empilement 1D → Stack.",
                "Un enroulement d'éléments de tailles variées → Cluster.",
                "La structure d'une page entière → Page.",
              ]}
              best={[
                "gap via tokens ; définir les colonnes de façon responsive.",
                "Garder des éléments d'hauteur cohérente ; éviter d'imbriquer trop de grilles.",
                "Utiliser `minmax()` ou `auto-fill`/`auto-fit` pour un comportement responsive sans media queries.",
              ]}
              accessibility={[
                "Layout sans sémantique : l'ordre DOM prime sur le placement visuel.",
                "Pour un vrai tableau de données → Table (rôles de grille sémantiques).",
              ]}
            />
          }
        />
      ),
    },
    layout: "fullscreen",
  },
  argTypes: {
    gap: {
      control: "select",
      options: ["0", "050", "100", "150", "200", "300", "400", "600"],
    },
    rowGap: {
      control: "select",
      options: [undefined, "0", "050", "100", "200", "300"],
    },
    columnGap: {
      control: "select",
      options: [undefined, "0", "050", "100", "200", "300"],
    },
  },
  args: { gap: "200" },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof Grid>;

// -----------------------------------------------------------------------
// Helpers

function Cell({ children }: { children: React.ReactNode }) {
  return (
    <Card appearance="subtle">
      <div
        style={{
          padding: "var(--space200)",
          textAlign: "center",
          fontFamily: "var(--font-family-primary)",
          fontSize: "var(--font-size-ui-s)",
          color: "var(--text-neutral-boldest-default)",
        }}
      >
        {children}
      </div>
    </Card>
  );
}

// -----------------------------------------------------------------------
// Stories

/** Grille 12 colonnes par défaut : 2 cellules de 6 + 3 cellules de 4. */
export const Default: Story = {
  render: (args) => (
    <Grid {...args}>
      <Grid.Col span={6}>
        <Cell>span 6</Cell>
      </Grid.Col>
      <Grid.Col span={6}>
        <Cell>span 6</Cell>
      </Grid.Col>
      <Grid.Col span={4}>
        <Cell>span 4</Cell>
      </Grid.Col>
      <Grid.Col span={4}>
        <Cell>span 4</Cell>
      </Grid.Col>
      <Grid.Col span={4}>
        <Cell>span 4</Cell>
      </Grid.Col>
    </Grid>
  ),
};

/** Nombre de colonnes responsive : 1 col mobile → 2 tablet → 4 laptop. */
export const ResponsiveColumns: Story = {
  name: "Responsive columns",
  args: { gap: "200" },
  render: (args) => (
    <Grid {...args} columns={{ mobile: 1, tablet: 2, laptop: 4 }}>
      {Array.from({ length: 8 }, (_, i) => (
        <Grid.Col key={i}>
          <Cell>Item {i + 1}</Cell>
        </Grid.Col>
      ))}
    </Grid>
  ),
};

/** Span responsive : 12 mobile → 6 tablet → 3 laptop. */
export const ResponsiveSpan: Story = {
  name: "Responsive span",
  args: { gap: "200" },
  render: (args) => (
    <Grid {...args}>
      {Array.from({ length: 4 }, (_, i) => (
        <Grid.Col key={i} span={{ mobile: 12, tablet: 6, laptop: 3 }}>
          <Cell>Item {i + 1}</Cell>
        </Grid.Col>
      ))}
    </Grid>
  ),
};

/** Start explicite : un élément commence à la colonne 4. */
export const WithStart: Story = {
  name: "With start (offset)",
  args: { gap: "200" },
  render: (args) => (
    <Grid {...args}>
      <Grid.Col span={3}>
        <Cell>1 → 3</Cell>
      </Grid.Col>
      <Grid.Col span={6} start={4}>
        <Cell>4 → 9 (start=4)</Cell>
      </Grid.Col>
      <Grid.Col span={3}>
        <Cell>10 → 12</Cell>
      </Grid.Col>
    </Grid>
  ),
};

/** Gaps row et column indépendants. */
export const IndependentGaps: Story = {
  name: "Independent row/column gaps",
  args: { rowGap: "400", columnGap: "100" },
  render: (args) => (
    <Grid {...args}>
      {Array.from({ length: 8 }, (_, i) => (
        <Grid.Col key={i} span={3}>
          <Cell>Item {i + 1}</Cell>
        </Grid.Col>
      ))}
    </Grid>
  ),
};

/** Layout asymétrique : sidebar 3 + main 9. */
export const SidebarLayout: Story = {
  name: "Sidebar layout",
  args: { gap: "300" },
  render: (args) => (
    <Grid {...args}>
      <Grid.Col span={{ mobile: 12, tablet: 3 }}>
        <Cell>Sidebar</Cell>
      </Grid.Col>
      <Grid.Col span={{ mobile: 12, tablet: 9 }}>
        <Cell>Main content</Cell>
      </Grid.Col>
    </Grid>
  ),
};

// -----------------------------------------------------------------------
// Grille de mise en page visible (styles de grille Figma)

/** Colonnes de la grille de mise en page par breakpoint (styles Figma mobile / tablet / desktop). */
const LAYOUT_COLUMNS = { mobile: 4, tablet: 8, laptop: 12 } as const;

/**
 * Cadre d'écran avec la grille de mise en page **visible** : marges de Page,
 * 4 / 8 / 12 colonnes et gouttières 16 / 24 / 32 px selon le breakpoint. La
 * surimpression rose est posée au-dessus du contenu, comme le calque de
 * grille Figma, et laisse passer les clics. Les enfants sont des `Grid.Col`.
 */
function LayoutGridFrame({ children }: { children: ReactNode }) {
  return (
    <div className={styles["frame"]}>
      <div className={styles["overlay"]} aria-hidden="true">
        <Grid columns={LAYOUT_COLUMNS} className={styles["layoutGrid"]}>
          {Array.from({ length: LAYOUT_COLUMNS.laptop }, (_, i) => (
            <Grid.Col key={i} className={styles["column"]}>
              {null}
            </Grid.Col>
          ))}
        </Grid>
      </div>
      <Grid
        columns={LAYOUT_COLUMNS}
        rowGap="300"
        className={`${styles["layoutGrid"]} ${styles["content"]}`}
      >
        {children}
      </Grid>
    </div>
  );
}

function Tile({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card appearance="outlined">
      <div style={{ padding: "var(--space200)" }}>
        <Stack gap="100">
          <Text size="small" color="subtle">
            {title}
          </Text>
          {children}
        </Stack>
      </div>
    </Card>
  );
}

const layoutGridDoc = (bp: string) =>
  `Grille de mise en page visible (${bp}) : colonnes en surimpression, gouttières blanches, marges latérales de la Page. Miroir du style de grille Figma du même nom.`;

/**
 * **Mobile** — 4 colonnes, gouttières de 16 px, marges de 12 px. Écran de
 * connexion Comète Link : chaque bloc occupe les 4 colonnes.
 */
export const LayoutGridMobile: Story = {
  name: "Layout grid / Mobile",
  globals: { viewport: { value: "cometeMobileAgent", isRotated: false } },
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: { description: { story: layoutGridDoc("mobile, 4 colonnes") } },
  },
  render: () => (
    <LayoutGridFrame>
      <Grid.Col span={4}>
        <Stack align="center">
          <Logo entity="mce" size={48} aria-label="Comète MCE" />
        </Stack>
      </Grid.Col>
      <Grid.Col span={4}>
        <Text align="center" color="subtle">
          Saisissez votre code société pour accéder à votre espace Comète Link.
        </Text>
      </Grid.Col>
      <Grid.Col span={4}>
        <Field label="Votre code société">
          <TextField aria-label="Votre code société" />
        </Field>
      </Grid.Col>
      <Grid.Col span={4}>
        <SectionMessage appearance="information">
          Pour obtenir votre code, contactez votre société ou votre manager.
        </SectionMessage>
      </Grid.Col>
      <Grid.Col span={4}>
        <Button appearance="contained" color="comete" density="touch" isFullWidth>
          Accéder à la société
        </Button>
      </Grid.Col>
      <Grid.Col span={4}>
        <Text size="xsmall" align="center" color="subtlest">
          Version 1.11.4 - 29/07/2026 12:34
        </Text>
      </Grid.Col>
    </LayoutGridFrame>
  ),
};

/**
 * **Tablet** — 8 colonnes, gouttières de 24 px, marges de 12 px. Formulaire
 * en deux colonnes de 4, message et actions sur 8.
 */
export const LayoutGridTablet: Story = {
  name: "Layout grid / Tablet",
  globals: { viewport: { value: "cometeTabletManager", isRotated: false } },
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: { description: { story: layoutGridDoc("tablet, 8 colonnes") } },
  },
  render: () => (
    <LayoutGridFrame>
      <Grid.Col span={8}>
        <Heading size="medium" as="h1">
          Nouveau site
        </Heading>
      </Grid.Col>
      <Grid.Col span={4}>
        <Field label="Nom du site">
          <TextField aria-label="Nom du site" defaultValue="Centre commercial Les Arcades" />
        </Field>
      </Grid.Col>
      <Grid.Col span={4}>
        <Field label="Client">
          <TextField aria-label="Client" defaultValue="Groupe Alpha" />
        </Field>
      </Grid.Col>
      <Grid.Col span={8}>
        <SectionMessage appearance="information">
          Le site est rattaché au client ; ses consignes s&apos;appliquent à toutes les missions.
        </SectionMessage>
      </Grid.Col>
      <Grid.Col span={4}>
        <Tile title="Missions du jour">
          <Heading size="small">128</Heading>
        </Tile>
      </Grid.Col>
      <Grid.Col span={4}>
        <Tile title="Agents affectés">
          <Heading size="small">42</Heading>
        </Tile>
      </Grid.Col>
      <Grid.Col span={2} start={7}>
        <Button appearance="contained" color="comete" isFullWidth>
          Créer le site
        </Button>
      </Grid.Col>
    </LayoutGridFrame>
  ),
};

/**
 * **Laptop** (desktop) — 12 colonnes, gouttières de 32 px, marges de 24 px.
 * Indicateurs sur 3 colonnes, liste sur 8 et panneau de détail sur 4.
 */
export const LayoutGridLaptop: Story = {
  name: "Layout grid / Laptop",
  globals: { viewport: { value: "cometeDesktopExploitation", isRotated: false } },
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: { description: { story: layoutGridDoc("laptop, 12 colonnes") } },
  },
  render: () => (
    <LayoutGridFrame>
      <Grid.Col span={12}>
        <Heading size="large" as="h1">
          Tableau de bord
        </Heading>
      </Grid.Col>
      {["Missions du jour", "Agents en poste", "Alertes", "Pointages"].map((title, i) => (
        <Grid.Col key={title} span={3}>
          <Tile title={title}>
            <Heading size="small">{[128, 42, 3, 96][i]}</Heading>
          </Tile>
        </Grid.Col>
      ))}
      <Grid.Col span={8}>
        <Tile title="Missions à venir">
          <Text>Centre commercial Les Arcades · Lun. 24/11 · 07:30 – 19:30 · 2 agents</Text>
          <Text>Résidence du Parc · Lun. 24/11 · 20:00 – 06:00 · 1 agent</Text>
        </Tile>
      </Grid.Col>
      <Grid.Col span={4}>
        <Tile title="Détail">
          <Field label="Responsable de site">
            <TextField aria-label="Responsable de site" defaultValue="Claire Martin" />
          </Field>
        </Tile>
      </Grid.Col>
    </LayoutGridFrame>
  ),
};
