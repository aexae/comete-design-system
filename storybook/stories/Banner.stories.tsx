// Banner — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { within, expect, userEvent, waitFor } from "storybook/test";
import {
  Banner,
  Button,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
  Theme,
} from "@aexae/comete-design-system/components";
import type { BannerAppearance } from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { UsageExamples } from "./_usage";
import * as usageExamples from "./usage/Banner.usage";
import usageSource from "./usage/Banner.usage.tsx?raw";
import { GuidelinesFlat, SectionHeading } from "./_guidelines";
import { Labeled } from "./_labeled";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

// Texte de remplissage neutre pour les stories d’apparence : le sens réel de
// chaque message est porté par la doctrine (Guidelines + « All appearances »),
// pas par ces vignettes qui ne montrent que le rendu visuel.
const LOREM = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";

// -----------------------------------------------------------------------
// Doctrine — un exemple conforme par apparence, réutilisé par les stories,
// l’onglet Guidelines et le JSDoc du composant. « Le sens d’abord » : chaque
// apparence répond à une question précise (cf. APPEARANCE_CASES).

const DOCTRINE: Record<BannerAppearance, string> = {
  warning: "Connexion instable. Vos dernières modifications ne sont pas encore enregistrées.",
  critical: "Vous êtes hors connexion. Vos modifications ne sont pas enregistrées.",
  announcement: "Nouveau : export PDF des plannings.",
  success: "De nouveau en ligne.",
  information: "Maintenance prévue dimanche de 2h à 4h. Le service restera accessible.",
};

const APPEARANCE_CASES: { appearance: BannerAppearance; cas: string }[] = [
  {
    appearance: "warning",
    cas: "Un mode dégradé mais non bloquant : l’utilisateur continue en le sachant (connexion instable, quota bientôt atteint). La perte totale de connexion, elle, est bloquante → critical.",
  },
  {
    appearance: "critical",
    cas: "Quelque chose bloque l’usage : hors connexion (perte du réseau), service indisponible, échec serveur — une action devient impossible.",
  },
  {
    appearance: "announcement",
    cas: "Une nouveauté ou une évolution majeure du produit (nouvelle fonctionnalité, changement notable).",
  },
  {
    appearance: "success",
    cas: "Un retour global à la normale, à l’échelle de l’app. Transitoire : c’est le consommateur qui le retire. Pas un retour après une action ponctuelle → Snackbar.",
  },
  {
    appearance: "information",
    cas: "Une information neutre et non urgente qui vaut pour l’app (maintenance programmée, changement de politique, quota).",
  },
];

// -----------------------------------------------------------------------
// Doctrine riche — injectée dans l’onglet Guidelines, à la suite de
// GuidelinesFlat (même pattern que List → LeadingTrailingDoc).

function BannerDoctrineDoc() {
  return (
    <section
      style={{
        marginTop: "var(--space300)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space250)",
      }}
    >
      {/* Les règles — regroupées dans un Table (règle / en pratique). */}
      <section style={{ display: "flex", flexDirection: "column", gap: "var(--space150)" }}>
        <SectionHeading dot="var(--text-neutral-boldest-default)">Les règles</SectionHeading>
        <Table aria-label="Règles d’usage du Banner" rowSeparation="dividers">
          <TableHead>
            <TableRow>
              <TableHeaderCell width={180}>Règle</TableHeaderCell>
              <TableHeaderCell>En pratique</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody columnCount={2}>
            <TableRow>
              <TableCell>
                <Text size="small" weight="medium" as="span">
                  La règle d’or
                </Text>
              </TableCell>
              <TableCell>
                <Text size="small" color="subtle" as="p">
                  Un Banner concerne toute l’application, jamais une partie de l’écran : pleine
                  largeur, en haut du contenu, un seul à la fois. Il porte un fait qui vaut pour
                  l’app entière (panne, mode dégradé, annonce, retour à la normale). Pour un message
                  rattaché à une section, c’est <strong>SectionMessage</strong> ; pour un retour
                  après une action ponctuelle, <strong>Snackbar</strong> ; pour une décision
                  bloquante, <strong>ModalDialog</strong>.
                </Text>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <Text size="small" weight="medium" as="span">
                  Règle de régie
                </Text>
              </TableCell>
              <TableCell>
                <Stack gap="100">
                  <Text size="small" color="subtle" as="p">
                    Le Banner affiche, l’app orchestre : le composant n’a ni <code>onDismiss</code>{" "}
                    ni minuteur, il affiche ce qu’on lui passe. C’est l’application qui décide quel
                    Banner monter, quand le remplacer et quand le retirer — par son état.
                  </Text>
                  <Text size="small" color="subtle" as="p">
                    Le <strong>success</strong> « De nouveau en ligne » qui laisse place au vide
                    après quelques secondes, c’est l’app qui l’orchestre (voir la story « Retour en
                    ligne »). Un seul Banner à la fois : à la régie de trancher la priorité
                    (critical &gt; warning &gt; information…).
                  </Text>
                </Stack>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </section>

      {/* Les 5 apparences, par le sens */}
      <section style={{ display: "flex", flexDirection: "column", gap: "var(--space150)" }}>
        <SectionHeading dot="var(--text-information-bold-default)">
          Les 5 apparences, par le sens
        </SectionHeading>
        <Stack gap="150">
          {APPEARANCE_CASES.map(({ appearance, cas }) => (
            <div
              key={appearance}
              style={{ display: "flex", flexDirection: "column", gap: "var(--space075)" }}
            >
              <Banner appearance={appearance}>{DOCTRINE[appearance]}</Banner>
              <Text size="small" color="subtle" as="p">
                <strong>{appearance}</strong> — {cas}
              </Text>
            </div>
          ))}
        </Stack>
      </section>
    </section>
  );
}

// -----------------------------------------------------------------------
// Meta

const meta = {
  title: "Components/Banner",
  component: Banner,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Banner signale un état qui concerne toute l’application, comme une maintenance ou une perte de connexion.\n\nPour un message lié à une section, utiliser SectionMessage. Pour confirmer une action, utiliser Snackbar.",
      },
      page: () => (
        <DocsTabsPage
          usage={<UsageExamples source={usageSource} examples={usageExamples} />}
          guidelines={
            <>
              <GuidelinesFlat
                doExample={{
                  example: <Banner appearance="warning">{DOCTRINE.warning}</Banner>,
                  caption: "Message global, pleine largeur, qui vaut pour toute l’app.",
                }}
                dontExample={{
                  example: (
                    <Banner appearance="information">
                      3 fichiers n’ont pas pu être importés dans ce tableau.
                    </Banner>
                  ),
                  caption:
                    "Ne pas l’utiliser pour un message limité à une section → SectionMessage.",
                }}
                when={[
                  "Communiquer un fait qui vaut pour toute la page / l’app : panne, mode dégradé, annonce, retour à la normale.",
                  "Message pleine largeur, placé en haut du contenu, un seul à la fois.",
                ]}
                avoid={[
                  "Un message lié à une section précise → SectionMessage.",
                  "Un retour transitoire après une action de l’utilisateur → Snackbar.",
                  "Une décision bloquante qui exige un choix → ModalDialog.",
                  "Une maintenance longue ou détaillée → page dédiée, pas un Banner permanent.",
                ]}
                best={[
                  "Choisir l’apparence par le sens : `warning` = dégradé non bloquant, `critical` = bloquant (hors connexion, service indisponible), `success` = retour à la normale (transitoire), `information` = neutre non urgent (maintenance programmée), `announcement` = nouveauté.",
                  "Un message concis + au plus une action.",
                  "Un seul Banner à la fois ; la priorité et le retrait appartiennent à l’app, pas au composant (pas d’`onDismiss`, pas de minuteur).",
                ]}
                accessibility={[
                  "Le rôle suit l’urgence : `alert` (annonce immédiate) pour `critical` et `warning`, `status` (annonce polie) pour `success`, `information` et `announcement`. Rien à poser côté application.",
                  "L’apparence sémantique ne doit pas être le seul indicateur — garder un texte explicite.",
                ]}
              />
              <BannerDoctrineDoc />
            </>
          }
        />
      ),
    },
    layout: "fullscreen",
    design: { type: "figma", url: figmaUrl("4559-5335") },
  },
  argTypes: {
    appearance: {
      control: "select",
      options: [
        "warning",
        "critical",
        "announcement",
        "success",
        "information",
      ] satisfies BannerAppearance[],
    },
    children: { control: "text" },
  },
  args: {
    appearance: "warning",
    children: LOREM,
  },
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof Banner>;

// -----------------------------------------------------------------------
// Stories — une apparence, un exemple conforme à la doctrine.

export const Default: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("4559-5188") } },
};

export const Warning: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("4559-5188") } },
  args: { appearance: "warning", children: LOREM },
};

export const Critical: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("4559-5336") } },
  args: { appearance: "critical", children: LOREM },
};

/** Nouveautés et mises à jour majeures (accent purple). */
export const Announcement: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("20735-6929") } },
  args: { appearance: "announcement", children: LOREM },
};

export const Success: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("20735-6917") } },
  args: { appearance: "success", children: LOREM },
};

export const Information: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("20735-6923") } },
  args: { appearance: "information", children: LOREM },
};

export const AllAppearances: Story = {
  name: "All appearances",
  parameters: { design: { type: "figma", url: figmaUrl("4559-5335") } },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {(["warning", "critical", "announcement", "success", "information"] as const).map(
        (appearance) => (
          <Labeled key={appearance} label={appearance} align="stretch">
            <Banner appearance={appearance}>{DOCTRINE[appearance]}</Banner>
          </Labeled>
        )
      )}
    </div>
  ),
};

const ACTION_APPEARANCES = [
  "warning",
  "critical",
  "announcement",
  "success",
  "information",
] as const;

function ActionBanners() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {ACTION_APPEARANCES.map((appearance) => (
        <Labeled key={appearance} label={appearance} align="stretch">
          <Banner
            appearance={appearance}
            action={{ label: "En savoir plus", onPress: () => undefined }}
          >
            {DOCTRINE[appearance]}
          </Banner>
        </Labeled>
      ))}
    </div>
  );
}

/** Vérifie que l'action a la couleur du message : fixe, quel que soit le thème. */
async function expectActionLikeMessage(canvasElement: HTMLElement) {
  const buttons = within(canvasElement).getAllByRole("button", { name: "En savoir plus" });
  await expect(buttons).toHaveLength(ACTION_APPEARANCES.length * 2);
  for (const button of buttons) {
    const banner = button.closest("[role]") as HTMLElement;
    await expect(getComputedStyle(button).color).toBe(getComputedStyle(banner).color);
  }
}

/**
 * **Avec action** : une seule action, en bouton `link` à droite du message (`action`). Sa
 * couleur est fixe comme le fond : foncée sur `warning`, claire ailleurs, dans les deux thèmes
 * (`Button color="onLightSurface"` ou `"onDarkSurface"`).
 */
export const WithAction: Story = {
  name: "Avec action",
  parameters: { design: { type: "figma", url: figmaUrl("4559-5335") } },
  render: () => (
    <Stack gap="300">
      <ActionBanners />
      <Theme mode="dark">
        <div style={{ padding: "var(--space200)", background: "var(--surface-default)" }}>
          <ActionBanners />
        </div>
      </Theme>
    </Stack>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expectActionLikeMessage(canvasElement);
  },
};

// -----------------------------------------------------------------------
// « Retour en ligne » — la transition est du ressort du consommateur.
//
// Le Banner n’a ni onDismiss ni minuteur : la séquence hors connexion (critical) →
// reconnexion (success) → retrait vit ici, dans l’état de l’app (useState +
// setTimeout). C’est volontaire : le composant reste un affichage pur.

const RECONNECT_AFTER = 1400; // hors connexion affiché avant la reconnexion
const SUCCESS_VISIBLE = 2400; // succès affiché avant son retrait
const FADE_MS = 300; // doit refléter --duration-slow (300 ms)

type OnlinePhase = "offline" | "online" | "gone";

/** Respecte prefers-reduced-motion : pas d’animation si l’utilisateur la refuse. */
function usePrefersReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduce;
}

function RetourEnLigneDemo() {
  const [phase, setPhase] = useState<OnlinePhase>("offline");
  const [visible, setVisible] = useState(true);
  const [run, setRun] = useState(0);
  const reduce = usePrefersReducedMotion();

  // L’app orchestre la séquence ET son fondu : le critical s’estompe, bascule en
  // success, qui apparaît, puis s’estompe avant le retrait. Le Banner, lui, ne
  // connaît ni le temps ni l’opacité — tout vit dans l’état du consommateur.
  useEffect(() => {
    setPhase("offline");
    setVisible(true);
    const timers = [
      window.setTimeout(() => setVisible(false), RECONNECT_AFTER),
      window.setTimeout(() => {
        setPhase("online");
        setVisible(true);
      }, RECONNECT_AFTER + FADE_MS),
      window.setTimeout(() => setVisible(false), RECONNECT_AFTER + FADE_MS + SUCCESS_VISIBLE),
      window.setTimeout(() => setPhase("gone"), RECONNECT_AFTER + 2 * FADE_MS + SUCCESS_VISIBLE),
    ];
    return () => timers.forEach(clearTimeout);
  }, [run]);

  return (
    <Stack gap="200">
      {/* Hauteur réservée : le fondu ne fait pas sauter la mise en page. */}
      <div style={{ minHeight: 56 }}>
        {phase !== "gone" && (
          <div
            style={{
              opacity: visible ? 1 : 0,
              transform: reduce || visible ? "none" : "translateY(-4px)",
              transition: reduce
                ? "none"
                : "opacity var(--duration-slow) var(--easing-default), transform var(--duration-slow) var(--easing-default)",
            }}
          >
            {phase === "offline" ? (
              <Banner appearance="critical">
                Vous êtes hors connexion. Vos modifications ne sont pas enregistrées.
              </Banner>
            ) : (
              <Banner appearance="success">De nouveau en ligne.</Banner>
            )}
          </div>
        )}
      </div>
      <Button
        appearance="outlined"
        style={{ alignSelf: "flex-start" }}
        onPress={() => setRun((n) => n + 1)}
      >
        Rejouer la séquence
      </Button>
    </Stack>
  );
}

/**
 * **Retour en ligne** — la séquence que l’app orchestre elle-même : hors connexion
 * (`critical`) → reconnexion (`success`) → retrait du Banner après quelques
 * secondes. Le composant `Banner` n’a ni `onDismiss` ni minuteur : toute la
 * transition vit dans l’état du consommateur (ici `useState` + `setTimeout`).
 * Le passage d’un état à l’autre se fait par un **fondu léger** (opacité + léger
 * glissement, `--duration-slow`), désactivé si `prefers-reduced-motion`.
 * « Rejouer la séquence » relance le cycle.
 */
export const RetourEnLigne: Story = {
  name: "Retour en ligne",
  parameters: {
    controls: { disable: true },
    design: { type: "figma", url: figmaUrl("20735-6917") },
  },
  render: () => <RetourEnLigneDemo />,
};

// Test (masqué du sidebar) : vérifie la séquence critical → success →
// disparition, puis le rejeu. Le play observe les transitions pilotées par l’app.
export const RetourEnLigneInteractions: Story = {
  name: "Retour en ligne (test)",
  tags: ["!dev"],
  parameters: { controls: { disable: true } },
  render: () => <RetourEnLigneDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 1. Hors connexion — critical.
    await waitFor(() => expect(canvas.getByText(/hors connexion/i)).toBeInTheDocument());
    // 2. Reconnexion — success « De nouveau en ligne ».
    await waitFor(() => expect(canvas.getByText(/De nouveau en ligne/i)).toBeInTheDocument(), {
      timeout: RECONNECT_AFTER + FADE_MS + 2000,
    });
    // 3. Disparition — l’app a retiré le Banner (après le fondu de sortie).
    await waitFor(
      () => expect(canvas.queryByText(/De nouveau en ligne/i)).not.toBeInTheDocument(),
      { timeout: SUCCESS_VISIBLE + 2 * FADE_MS + 2000 }
    );
    // 4. Rejouer — retour à l’état hors connexion.
    await userEvent.click(canvas.getByRole("button", { name: /Rejouer la séquence/i }));
    await waitFor(() => expect(canvas.getByText(/hors connexion/i)).toBeInTheDocument());
  },
};
