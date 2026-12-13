// EventLogo — stories Storybook
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  EventLogo,
  type EventEntity,
  type EventLogoTheme,
} from "@aexae/comete-design-system/components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { Labeled, LabeledRow, Legend } from "./_labeled";

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

const EVENTS = ["club", "cafe"] satisfies EventEntity[];
const THEMES = ["light", "dark"] satisfies EventLogoTheme[];

/** Fond de démonstration du cartouche : `theme` désigne le fond, pas le thème de la page. */
const BACKGROUND: Record<EventLogoTheme, string> = {
  light: "var(--white-100)",
  dark: "var(--comete-blue-950)",
};

const meta = {
  title: "Components/EventLogo",
  component: EventLogo,
  tags: ["autodocs"],
  argTypes: {
    event: { control: "inline-radio", options: EVENTS },
    theme: { control: "inline-radio", options: THEMES },
    size: { control: { type: "range", min: 24, max: 138, step: 3 } },
  },
  args: { event: "club", theme: "light", size: 69 },
  render: (args) => (
    <div style={{ background: BACKGROUND[args.theme ?? "light"], padding: 24, borderRadius: 8 }}>
      <EventLogo {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "EventLogo affiche le cartouche d’un événement Comète, le Club ou le Café, en version claire ou sombre selon le fond.\n\nPour un logiciel de la gamme, utiliser Logo.",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Signer un support du Comète Club ou du Café Comète : invitation, page d'inscription, bannière.",
              ]}
              avoid={[
                "Un logiciel de la gamme : Logo.",
                "Les entités club et cafe du Logo, dépréciées : EventLogo les remplace.",
              ]}
              best={[
                "Choisir theme selon le fond : light sur fond clair, dark sur fond sombre ou photo.",
                "Ne pas recolorer le cartouche ni changer ses proportions.",
              ]}
              accessibility={[
                "Passer aria-label avec le nom de l'événement quand il n'est pas écrit à côté.",
              ]}
            />
          }
        />
      ),
    },
    layout: "centered",
    design: { type: "figma", url: figmaUrl("19215:1078") },
  },
} satisfies Meta<typeof EventLogo>;

export default meta;
type Story = StoryObj<typeof EventLogo>;

/** Cartouche du Comète Club, version claire. */
export const Club: Story = {
  parameters: { design: { type: "figma", url: figmaUrl("19215:1075") } },
};

/** Cartouche du Café Comète, version claire. */
export const Cafe: Story = {
  name: "Café",
  args: { event: "cafe" },
  parameters: { design: { type: "figma", url: figmaUrl("19215:1057") } },
};

/** Version sombre, pour un fond sombre ou une photo. */
export const Dark: Story = {
  args: { theme: "dark" },
};

/** Les deux événements dans les deux versions. */
export const AllVariants: Story = {
  name: "All variants",
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {THEMES.map((theme) => (
        <div key={theme} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Legend>{theme}</Legend>
          <LabeledRow>
            {EVENTS.map((event) => (
              <Labeled key={event} label={event}>
                <div style={{ background: BACKGROUND[theme], padding: 16, borderRadius: 8 }}>
                  <EventLogo event={event} theme={theme} size={args.size} />
                </div>
              </Labeled>
            ))}
          </LabeledRow>
        </div>
      ))}
    </div>
  ),
};
