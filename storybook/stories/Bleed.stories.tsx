// Bleed — stories Storybook
// Démontre le composant Bleed dans des layouts mobile et desktop complets.

import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Bleed,
  Page,
  Stack,
  Card,
  Heading,
  Text,
  Divider,
  SideNav,
  Logo,
  BottomNav,
  BottomNavItem,
  Avatar,
  Button,
  Icon,
  Tag,
} from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { PageTrailingActions } from "./_pageChrome";
import { AppNav, AppFooterBrand, APP_SPACE_LABEL } from "./_appShell";

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Layout/Bleed",
  component: Bleed,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Fait déborder un contenu au-delà du padding de son conteneur. Pour un média, un fond ou un séparateur bord à bord. Pas pour un simple espacement : utiliser Stack, ni pour la mise en page générale (Page, Grid).",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Faire déborder un contenu au-delà du padding de son conteneur (média pleine largeur, séparateur bord à bord).",
                "isFull pour occuper toute la largeur disponible.",
              ]}
              avoid={[
                "Un simple espacement → gap/padding via Stack.",
                "Une mise en page globale → Page/Grid.",
                "Détourer un overlay → Blanket.",
              ]}
              best={[
                "Réserver aux cas de débordement volontaire ; vérifier le rendu responsive.",
                "Associer à Card/Page pour les médias bord à bord.",
              ]}
              accessibility={[
                "Bleed ne fait que déborder visuellement : aucune sémantique ajoutée.",
                "Vérifier que le contenu débordant reste lisible et atteignable au clavier.",
              ]}
            />
          }
        />
      ),
    },
    layout: "fullscreen",
  },
  argTypes: {
    isFull: { control: "boolean" },
    isBordered: { control: "boolean" },
    color: {
      control: "select",
      options: [
        undefined,
        "neutral",
        "comete",
        "brand",
        "success",
        "warning",
        "critical",
        "information",
        "accentPurple",
        "accentTeal",
        "accentTurquoise",
        "accentMagenta",
        "accentBlueGrey",
        "subtlest",
        "subtle",
        "bold",
      ],
    },
    inline: {
      control: "select",
      options: [undefined, "0", "050", "100", "150", "200", "300"],
    },
    block: {
      control: "select",
      options: [undefined, "0", "050", "100", "150", "200", "300"],
    },
  },
  args: {
    isFull: true,
    isBordered: false,
    color: undefined,
    inline: undefined,
    block: undefined,
    children: null,
  },
} satisfies Meta<typeof Bleed>;

export default meta;
type Story = StoryObj<typeof meta>;

// -----------------------------------------------------------------------
// Shared helpers

function SampleCard({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <Card appearance="outlined">
      <Stack padding="200" gap="075">
        <Heading size="xsmall" as="span">
          {title}
        </Heading>
        <Text size="small" as="span" color="subtlest">
          {subtitle}
        </Text>
      </Stack>
    </Card>
  );
}

function BleedBanner() {
  return (
    <div style={{ padding: "var(--space300)" }}>
      <Stack gap="100" align="center">
        <Icon icon="Campaign" size={32} />
        <Heading size="small" as="span">
          Bannière full-bleed
        </Heading>
        <Text size="small" as="span" color="subtlest" align="center">
          Ce contenu traverse les gouttières de Page et va bord-à-bord.
        </Text>
      </Stack>
    </div>
  );
}

// -----------------------------------------------------------------------
// Default — interactive controls

/** Story interactive : testez les props via le panneau Controls. */
export const Default: Story = {
  args: {
    color: "comete",
  },

  parameters: { layout: "fullscreen" },

  render: (args) => (
    <div style={{ display: "flex", height: "100vh" }}>
      <Page globalActions={null} style={{ flex: 1 }}>
        <Page.Bar title="Bleed playground" />
        <Page.Body>
          <Stack gap="200">
            <Text as="span" color="subtle">
              Contenu standard — respecte les gouttières de Page.
            </Text>

            <SampleCard title="Carte normale" subtitle="Dans les gouttières" />

            <Bleed {...args}>
              <BleedBanner />
            </Bleed>

            <SampleCard title="Autre carte" subtitle="Toujours dans les gouttières" />
          </Stack>
        </Page.Body>
      </Page>
    </div>
  ),
};

// -----------------------------------------------------------------------
// 1. MOBILE — Page.Bar + Page + BottomNav

/**
 * **BleedMobile** — Layout mobile complet avec Page.Bar et BottomNav.
 *
 * Le `<Bleed isFull>` traverse les gouttières de `<Page>` pour aller
 * bord-à-bord dans la zone de contenu. En mobile, cela correspond
 * au viewport complet (pas de SideNav).
 *
 * - **`--page-gutter`** : 12 px (`--page-spacing-gutter-mobile`), 24 px (`--page-spacing-gutter-laptop`)
 *   quand la **Page** atteint le breakpoint `laptop` (container query, pas la largeur de l'écran)
 * - Le contenu standard reste indenté par les gouttières
 * - `<Bleed isFull>` atteint les bords du viewport
 */
export const BleedMobile: Story = {
  name: "Mobile (Page.Bar + BottomNav)",
  parameters: {
    layout: "centered",
  },
  render: () => (
    <div
      style={{
        width: 402,
        height: 874,
        border: "3px solid var(--border-neutral-subtle)",
        borderRadius: "58px",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <Page globalActions={<Avatar size="small" initials="AC" />} style={{ flex: 1, minHeight: 0 }}>
        <Page.Bar
          size="compact"
          title="Accueil"
          leading={<Button appearance="subtle" iconBefore="ChevronLeft" aria-label="Retour" />}
        />
        <Page.Body>
          <Stack gap="200">
            <Heading size="medium" as="span">
              Bonjour Axel
            </Heading>
            <Text as="span" color="subtle">
              Contenu standard — indenté par les gouttières.
            </Text>

            <SampleCard title="Carte normale" subtitle="Respecte les gouttières de Page" />

            <Divider />

            {/* ---- Bleed isFull ---- */}
            <Bleed isFull>
              <BleedBanner />
            </Bleed>

            <Divider />

            <SampleCard title="Agent DUPONT" subtitle="151.67h — Conforme" />
            <SampleCard title="Agent MARTIN" subtitle="140.00h — Delta -11.67h" />

            <Divider />

            {/* ---- Second bleed ---- */}
            <Bleed isFull>
              <div
                style={{
                  background: "var(--background-neutral-subtlest-default)",
                  padding: "var(--space200)",
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: "var(--space100)",
                  }}
                >
                  <Stack gap="0" align="center">
                    <Heading size="medium" as="span">
                      42
                    </Heading>
                    <Text size="xsmall" as="span" color="subtlest">
                      Vacations
                    </Text>
                  </Stack>
                  <Stack gap="0" align="center">
                    <Heading size="medium" as="span">
                      3
                    </Heading>
                    <Text size="xsmall" as="span" color="subtlest">
                      Alertes
                    </Text>
                  </Stack>
                  <Stack gap="0" align="center">
                    <Heading size="medium" as="span">
                      0
                    </Heading>
                    <Text size="xsmall" as="span" color="subtlest">
                      Retards
                    </Text>
                  </Stack>
                </div>
              </div>
            </Bleed>

            <SampleCard title="Site — Carrefour Market" subtitle="30 vacations, 0% couverture" />
          </Stack>
        </Page.Body>
      </Page>

      <BottomNav>
        <BottomNavItem label="Accueil" icon="Home" isSelected />
        <BottomNavItem label="Agents" icon="Agent" />
        <BottomNavItem label="Sites" icon="LocationOn" />
        <BottomNavItem label="Profil" icon="Person" />
      </BottomNav>
    </div>
  ),
};

// -----------------------------------------------------------------------
// 2. DESKTOP — SideNav + Page

/**
 * **BleedDesktop** — Layout desktop complet avec SideNav.
 *
 * Le `<Bleed isFull>` traverse les gouttières de `<Page>` pour aller
 * bord-à-bord dans la **zone de contenu** (viewport − SideNav).
 * Le bleed ne passe PAS sous la SideNav.
 *
 * - **`--page-gutter`** : 12 px (`--page-spacing-gutter-mobile`), 24 px (`--page-spacing-gutter-laptop`)
 *   quand la **Page** atteint le breakpoint `laptop` (container query, pas la largeur de l'écran)
 * - Page.Body utilise un content-grid : gouttières = colonnes CSS Grid
 * - `Bleed isFull` compense `--page-gutter` via margins négatives (CSS pur)
 */
export const BleedDesktop: Story = {
  name: "Desktop (SideNav + Page)",
  parameters: {
    viewport: { defaultViewport: "responsive" },
  },
  render: () => (
    <div style={{ display: "flex", height: "100vh" }}>
      <SideNav>
        <SideNav.Header
          logo={<Logo format="icon" />}
          companyName="Pro Sécurité"
          description={APP_SPACE_LABEL}
        />
        <AppNav />
        <SideNav.Footer>
          <AppFooterBrand />
        </SideNav.Footer>
      </SideNav>

      <Page globalActions={null} style={{ flex: 1, minHeight: 0 }}>
        <Page.Bar
          title="Accueil"
          trailing={
            <Stack direction="row" gap="100" align="center">
              <PageTrailingActions density="compact" />
            </Stack>
          }
        />
        <Page.Body>
          <Stack gap="300">
            <Text as="span" color="subtle">
              Le contenu respecte les gouttières de Page (24 px quand la Page atteint laptop). Les
              sections <code>&lt;Bleed isFull&gt;</code> les traversent pour aller bord-à-bord.
            </Text>

            <Stack gap="200">
              <Heading size="small" as="span">
                Chiffres clés
              </Heading>
              <Stack direction="row" gap="200">
                <SampleCard title="42" subtitle="Vacations affectées" />
                <SampleCard title="3" subtitle="Alertes" />
                <SampleCard title="1" subtitle="Retard" />
                <SampleCard title="0" subtitle="PDS manquées" />
              </Stack>
            </Stack>

            {/* ---- Bleed isFull ---- */}
            <Bleed isFull>
              <BleedBanner />
            </Bleed>

            <Stack gap="200">
              <Heading size="small" as="span">
                Agents récents
              </Heading>
              <Stack direction="row" gap="200">
                {[
                  { initials: "DM", name: "DUPONT Marie", tag: "Conforme" },
                  { initials: "MJ", name: "MARTIN Jean", tag: "En attente" },
                  { initials: "BS", name: "BERNARD Sophie", tag: "Alerte" },
                ].map((a) => (
                  <Card key={a.initials} appearance="outlined">
                    <Stack padding="200" gap="100">
                      <Stack direction="row" gap="100" align="center">
                        <Avatar size="small" initials={a.initials} />
                        <Heading size="xsmall" as="span">
                          {a.name}
                        </Heading>
                      </Stack>
                      <Tag label={a.tag} />
                    </Stack>
                  </Card>
                ))}
              </Stack>
            </Stack>

            <Divider />

            {/* ---- Second bleed ---- */}
            <Bleed isFull>
              <div
                style={{
                  background: "var(--background-neutral-subtlest-default)",
                  padding: "var(--space400) var(--space300)",
                }}
              >
                <Stack gap="100" align="center">
                  <Heading size="medium" as="span">
                    Section pleine largeur
                  </Heading>
                  <Text as="span" color="subtlest" align="center">
                    Cette section traverse les gouttières de Page. Elle va du bord gauche (après la
                    SideNav) au bord droit du viewport.
                  </Text>
                  <Button color="comete" iconBefore="Add">
                    Action
                  </Button>
                </Stack>
              </div>
            </Bleed>

            <SampleCard title="Contenu normal" subtitle="De retour dans les gouttières" />
          </Stack>
        </Page.Body>
      </Page>
    </div>
  ),
};
