// Guidelines — helper partagé pour la doc des composants.
// - `GuidelinesFlat` : rendu riche (cartes À faire/À éviter, sections, encart
//   accessibilité, chips de code, liens auto vers les composants cités).
// - `Guidelines` : ancienne variante à onglets (conservée pour compat).
// Fichier non-story (glob = *.stories.@(ts|tsx)).
import { Fragment } from "react";
import type { ReactElement, ReactNode } from "react";
import {
  Card,
  Icon,
  SectionMessage,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from "@aexae/comete-design-system/components";
import type { IconColor, IconName } from "@aexae/comete-icons";

// -----------------------------------------------------------------------
// Liens automatiques vers les composants cités dans les guidelines.
// Nom (tel qu'écrit dans le texte) → id de page docs Storybook. Les
// sous-composants sans page dédiée pointent vers la page de leur parent.
const COMPONENT_DOC_IDS: Record<string, string> = {
  Accordion: "components-accordion",
  Avatar: "components-avatar",
  AvatarGroup: "components-avatargroup",
  Badge: "components-badge",
  Banner: "components-banner",
  Blanket: "components-blanket",
  Bleed: "layout-bleed",
  BottomNav: "navigation-bottomnav",
  Breadcrumbs: "components-breadcrumbs",
  Button: "components-button",
  ButtonGroup: "components-buttongroup",
  Calendar: "components-calendar",
  Card: "components-card",
  Checkbox: "components-checkbox",
  CheckboxGroup: "components-checkboxgroup",
  Cluster: "layout-cluster",
  Code: "components-code",
  DatePicker: "components-datepicker",
  Divider: "components-divider",
  Drawer: "components-drawer",
  DropIndicator: "components-dropindicator",
  Field: "components-field",
  FocusRing: "components-focusring",
  Grid: "layout-grid",
  Heading: "components-heading",
  Hero: "components-hero",
  Icon: "components-icon",
  IconTile: "components-icontile",
  Illustration: "components-illustration",
  InformativeState: "components-informativestate",
  InputContainer: "components-inputcontainer",
  Kbd: "components-kbd",
  List: "components-list",
  Logo: "components-logo",
  Menu: "components-menu",
  MenuItem: "components-menu-menuitem",
  ModalDialog: "components-modaldialog",
  MonthCalendar: "components-calendar-monthcalendar",
  MonthPicker: "components-monthpicker",
  Page: "layout-page",
  Popover: "components-popover",
  Popup: "components-popup",
  ProgressBar: "components-progressbar",
  ProgressIndicator: "components-progressindicator",
  Radio: "components-radio",
  RadioGroup: "components-radiogroup",
  RangeCalendar: "components-calendar-rangecalendar",
  SearchField: "components-searchfield",
  SectionMessage: "components-sectionmessage",
  Select: "components-select",
  SideNav: "navigation-sidenav",
  Skeleton: "components-skeleton",
  Snackbar: "components-snackbar",
  Spotlight: "components-spotlight",
  Stack: "layout-stack",
  Stepper: "components-stepper",
  Switch: "components-switch",
  Tab: "components-tabs-tab",
  Table: "components-table",
  Tabs: "components-tabs",
  Tag: "components-tag",
  Text: "components-text",
  TextField: "components-textfield",
  TimeList: "components-calendar-timelist",
  TimePicker: "components-timepicker",
  ToggleButtonGroup: "components-togglebuttongroup",
  WeekCalendar: "components-calendar-weekcalendar",
  WeekPicker: "components-weekpicker",
  YearCalendar: "components-calendar-yearcalendar",
  YearPicker: "components-yearpicker",
  // Sous-composants / API composée → page du parent
  ListItem: "components-list",
  TablePagination: "components-table",
  "Table.View": "components-table",
  MenuSection: "components-menu",
  BottomNavItem: "navigation-bottomnav-item",
  QuickActionsMenu: "navigation-bottomnav-quickactionsmenu",
  SideNavItem: "navigation-sidenav-item",
  SideNavSection: "navigation-sidenav-section",
  DrawerHeader: "components-drawer",
  "Page.Body": "layout-page",
};

// Clés triées par longueur décroissante → matche les noms les plus longs
// d'abord (RadioGroup avant Radio, TextField avant Text, SideNavItem avant
// SideNav…).
const LINK_KEYS = Object.keys(COMPONENT_DOC_IDS).sort((a, b) => b.length - a.length);

/** Un caractère est une borne de mot s'il n'est ni une lettre ni un chiffre. */
function isBoundary(ch: string): boolean {
  return ch === "" || !/[A-Za-z0-9]/.test(ch);
}

// Un lien dans un paragraphe suit le style des liens du DS (Button
// `appearance="link"`, couleur neutre) : texte par défaut, souligné, même
// épaisseur et même décalage de soulignement.
const LINK_STYLE = {
  color: "var(--text-neutral-boldest-default)",
  textDecoration: "underline",
  textDecorationThickness: "12%",
  textUnderlineOffset: "16%",
} as const;

const PILL_STYLE = {
  color: "var(--text-information-bold-default)",
  background: "var(--background-selected-subtle-default)",
  border: "1px solid var(--border-neutral-subtlest)",
  borderRadius: "var(--radius150)",
  padding: "0.1em 0.5em",
  fontWeight: "var(--font-weight-medium)",
  textDecoration: "none",
  whiteSpace: "nowrap",
} as const;

/**
 * Transforme les noms de composants cités dans un texte en liens vers leur
 * page Storybook. Matching sensible à la casse (noms en PascalCase) et sur des
 * bornes de mot, pour ne pas casser « texte », « code » ou « iconBefore ».
 * `pill` active un rendu en pastille (colonne « Plutôt utiliser »).
 */
function linkify(text: string, pill = false): ReactNode[] {
  const nodes: ReactNode[] = [];
  let buffer = "";
  let i = 0;
  let linkKey = 0;
  while (i < text.length) {
    const match = LINK_KEYS.find(
      (name) =>
        text.startsWith(name, i) &&
        isBoundary(text.charAt(i - 1)) &&
        isBoundary(text.charAt(i + name.length))
    );
    if (match) {
      if (buffer) {
        nodes.push(buffer);
        buffer = "";
      }
      nodes.push(
        <a
          key={`lk-${linkKey++}`}
          href={`./?path=/docs/${COMPONENT_DOC_IDS[match]}--docs`}
          target="_top"
          style={pill ? PILL_STYLE : LINK_STYLE}
        >
          {match}
        </a>
      );
      i += match.length;
    } else {
      buffer += text.charAt(i);
      i += 1;
    }
  }
  if (buffer) {
    nodes.push(buffer);
  }
  return nodes;
}

/** Chip de code inline (valeur de prop, token…), marqué par des backticks. */
function CodeChip({ children }: { children: ReactNode }): ReactElement {
  return (
    <code
      style={{
        fontFamily: "var(--font-family-code), monospace",
        fontSize: "0.85em",
        background: "var(--background-neutral-subtle-default)",
        color: "var(--text-neutral-boldest-default)",
        border: "1px solid var(--border-neutral-subtlest)",
        borderRadius: "var(--radius150)",
        padding: "0.05em 0.4em",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </code>
  );
}

/**
 * Rend un texte enrichi : `code` → chip, noms de composants → liens.
 */
function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  text.split(/(`[^`]+`)/g).forEach((part, idx) => {
    if (!part) return;
    if (part.length > 1 && part.startsWith("`") && part.endsWith("`")) {
      out.push(<CodeChip key={`code-${idx}`}>{part.slice(1, -1)}</CodeChip>);
    } else {
      out.push(<Fragment key={`txt-${idx}`}>{linkify(part)}</Fragment>);
    }
  });
  return out;
}

export interface GuidelinesProps {
  /** Quand utiliser le composant. */
  when: string[];
  /** Quand l'éviter — format « raison → Composant » pour lier l'alternative. */
  avoid: string[];
  /** Bonnes pratiques (optionnel). */
  best?: string[];
  /** Points d'accessibilité (optionnel) — affichés dans un encart. */
  accessibility?: string[];
  /** Exemple « À faire » (optionnel) — rendu visuel + légende. */
  doExample?: { example: ReactNode; caption: string };
  /** Exemple « À éviter » (optionnel) — rendu visuel + légende. */
  dontExample?: { example: ReactNode; caption: string };
  /**
   * Comparatif avec les composants voisins (optionnel), placé avant « Quand l'utiliser ».
   * `components` : le composant documenté en premier, puis ses voisins. Chaque ligne donne un
   * critère et une cellule par composant, dans le même ordre.
   */
  compare?: GuidelinesCompare;
}

/** Tableau « choisir entre » : un critère par ligne, un composant par colonne. */
export interface GuidelinesCompare {
  /** Phrase d'introduction, par exemple la question à se poser. */
  intro?: string;
  /** Composants comparés, le composant documenté en premier. */
  components: string[];
  /** Critères : libellé et une cellule par composant. */
  rows: { label: string; cells: string[] }[];
}

// -----------------------------------------------------------------------
// Ancienne variante à onglets (conservée pour usage standalone).

function GuidelineList({
  items,
  icon,
  color,
}: {
  items: string[];
  icon: IconName;
  color: IconColor;
}): ReactElement {
  return (
    <ul
      style={{
        listStyle: "none",
        margin: 0,
        padding: "var(--space200) 0 0",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space150)",
      }}
    >
      {items.map((text, i) => (
        <li key={i} style={{ display: "flex", gap: "var(--space100)", alignItems: "flex-start" }}>
          <span style={{ flex: "none", marginTop: 1 }}>
            <Icon icon={icon} size={18} color={color} appearance="filled" />
          </span>
          <span
            style={{
              fontFamily: "var(--font-family-primary)",
              fontSize: "var(--font-size-ui-xs)",
              lineHeight: "var(--line-height-ui-m)",
              color: "var(--text-neutral-boldest-default)",
            }}
          >
            {renderInline(text)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Guidelines à onglets (When to use / À éviter / Bonnes pratiques). */
export function Guidelines({ when, avoid, best }: GuidelinesProps): ReactElement {
  return (
    <div style={{ maxWidth: 720 }}>
      <Tabs defaultSelectedKey="when">
        <TabList aria-label="Guidelines">
          <Tab id="when" iconBefore="CheckCircle">
            When to use
          </Tab>
          <Tab id="avoid" iconBefore="Block">
            À éviter
          </Tab>
          {best ? (
            <Tab id="best" iconBefore="Lightbulb">
              Bonnes pratiques
            </Tab>
          ) : null}
        </TabList>
        <TabPanel id="when">
          <GuidelineList items={when} icon="CheckCircle" color="success" />
        </TabPanel>
        <TabPanel id="avoid">
          <GuidelineList items={avoid} icon="Block" color="critical" />
        </TabPanel>
        {best ? (
          <TabPanel id="best">
            <GuidelineList items={best} icon="Lightbulb" color="brand" />
          </TabPanel>
        ) : null}
      </Tabs>
    </div>
  );
}

// -----------------------------------------------------------------------
// Rendu riche (GuidelinesFlat)

/** Puce colorée précédant un titre de section. */
function Dot({ color }: { color: string }): ReactElement {
  return (
    <span
      style={{
        width: 8,
        height: 8,
        borderRadius: "50%",
        background: color,
        flex: "none",
        display: "inline-block",
      }}
    />
  );
}

export function SectionHeading({
  dot,
  children,
}: {
  dot: string;
  children: ReactNode;
}): ReactElement {
  return (
    <h3
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space100)",
        margin: 0,
        fontFamily: "var(--font-family-primary)",
        fontSize: "var(--font-size-ui-s)",
        fontWeight: "var(--font-weight-semibold)",
        letterSpacing: "var(--letter-spacing-negative-tight)",
        color: "var(--text-neutral-boldest-default)",
      }}
    >
      <Dot color={dot} />
      {children}
    </h3>
  );
}

/** Liste à puces enrichie (chips + liens). */
function BulletList({ items }: { items: string[] }): ReactElement {
  return (
    <ul
      style={{
        margin: 0,
        padding: 0,
        paddingTop: "var(--space150)",
        paddingInlineStart: "var(--space300)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space100)",
        listStyle: "disc",
      }}
    >
      {items.map((text, i) => (
        <li
          key={i}
          style={{
            fontFamily: "var(--font-family-primary)",
            fontSize: "var(--font-size-ui-xs)",
            lineHeight: "var(--line-height-ui-m)",
            letterSpacing: "var(--letter-spacing-negative-tight)",
            color: "var(--text-neutral-boldest-default)",
          }}
        >
          {renderInline(text)}
        </li>
      ))}
    </ul>
  );
}

/** Ligne « Plutôt utiliser » : raison → pastille(s) du composant alternatif. */
function AltRow({ item }: { item: string }): ReactElement {
  // Chrome de carte confié au DS : une guideline qui enseigne le système doit
  // elle-même en être faite. Ne reste ici que la disposition interne.
  //
  // `flexWrap` + `minWidth: 0` : la colonne de droite porte une phrase entière,
  // qui dépassait du cadre faute de pouvoir se replier (elle était en
  // `flex: none`). Elle passe maintenant à la ligne, et sous une certaine
  // largeur c'est la rangée entière qui se casse en deux.
  //
  // `flexDirection: "row"` est indispensable : `Card` est en colonne dans son
  // CSS, et sans cette ligne le `flex-basis` de la colonne de droite partait
  // sur la hauteur (carte de 296px au lieu d'une rangée).
  const rowStyle = {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "var(--space100) var(--space200)",
    padding: "var(--space150) var(--space200)",
  } as const;
  const textStyle = {
    fontFamily: "var(--font-family-primary)",
    fontSize: "var(--font-size-ui-xs)",
    lineHeight: "var(--line-height-ui-m)",
    color: "var(--text-neutral-boldest-default)",
  } as const;

  const idx = item.indexOf("→");
  if (idx === -1) {
    return (
      <Card appearance="subtle" style={rowStyle}>
        <span style={textStyle}>{renderInline(item)}</span>
      </Card>
    );
  }
  const reason = item.slice(0, idx).trimEnd();
  const target = item
    .slice(idx + 1)
    .trim()
    .replace(/\.$/, "");
  return (
    <Card appearance="subtle" style={rowStyle}>
      <span style={{ ...textStyle, flex: "0 1 auto", minWidth: 0 }}>{renderInline(reason)}</span>
      <span
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: "var(--space100)",
          flex: "1 1 240px",
          minWidth: 0,
        }}
      >
        <span style={{ color: "var(--text-neutral-subtlest-default)", flex: "none" }}>→</span>
        <span style={textStyle}>{linkify(target, true)}</span>
      </span>
    </Card>
  );
}

/** Carte À faire / À éviter avec exemple rendu et légende. */
function DoDontCard({
  kind,
  example,
  caption,
}: {
  kind: "do" | "dont";
  example: ReactNode;
  caption: string;
}): ReactElement {
  const isDo = kind === "do";
  const titleColor = isDo
    ? "var(--text-success-bold-default)"
    : "var(--text-critical-bold-default)";
  return (
    // `Card` du DS plutôt qu'un cadre redessiné : la couleur sémantique porte
    // la bordure entière, au lieu d'un filet haut rapporté à la main.
    <Card
      appearance="outlined"
      color={isDo ? "success" : "critical"}
      style={{ flex: "1 1 240px", minWidth: 0, overflow: "hidden" }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space100)",
          padding: "var(--space150) var(--space200)",
          color: titleColor,
        }}
      >
        <Icon
          icon={isDo ? "CheckCircle" : "Close"}
          size={16}
          color={isDo ? "success" : "critical"}
          appearance="filled"
        />
        <span
          style={{
            fontFamily: "var(--font-family-primary)",
            fontSize: "var(--font-size-ui-xs)",
            fontWeight: "var(--font-weight-semibold)",
          }}
        >
          {isDo ? "À faire" : "À éviter"}
        </span>
      </div>
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "var(--space400) var(--space200)",
          minHeight: 96,
          background: "var(--background-neutral-subtlest-default)",
        }}
      >
        {example}
      </div>
      <div
        style={{
          padding: "var(--space200)",
          fontFamily: "var(--font-family-primary)",
          fontSize: "var(--font-size-ui-xs)",
          lineHeight: "var(--line-height-ui-m)",
          color: "var(--text-neutral-subtle-default)",
        }}
      >
        {renderInline(caption)}
      </div>
    </Card>
  );
}

/** Encart Accessibilité (bleu info). */
function AccessibilityCallout({ items }: { items: string[] }): ReactElement {
  // `SectionMessage` plutôt qu'une carte : c'est le composant d'alerte en ligne
  // du DS, et il porte déjà le titre, l'icône et le ton `information`.
  return (
    <SectionMessage appearance="information" title="Accessibilité">
      <BulletList items={items} />
    </SectionMessage>
  );
}

/**
 * GuidelinesFlat — rendu riche façon Zeroheight :
 * cartes À faire / À éviter, « Quand l'utiliser », « Plutôt utiliser »
 * (alternatives liées), « Bonnes pratiques » et encart Accessibilité.
 * Les cartes et l'encart ne s'affichent que si leurs données sont fournies.
 */
/** Cellule du comparatif : texte enrichi (chips + liens), bordure basse. */
const COMPARE_CELL = {
  padding: "var(--space150) var(--space200)",
  borderBottom: "var(--border-width-default) solid var(--border-neutral-subtle)",
  fontFamily: "var(--font-family-primary)",
  fontSize: "var(--font-size-ui-xs)",
  lineHeight: "var(--line-height-ui-m)",
  letterSpacing: "var(--letter-spacing-negative-tight)",
  color: "var(--text-neutral-boldest-default)",
  textAlign: "start",
  verticalAlign: "top",
} as const;

function CompareTable({ compare }: { compare: GuidelinesCompare }): ReactElement {
  return (
    <section>
      <SectionHeading dot="var(--text-comete-primary-bold-default)">
        Choisir entre {compare.components.join(", ")}
      </SectionHeading>
      {compare.intro ? (
        <p
          style={{
            margin: "var(--space150) 0 var(--space100)",
            fontFamily: "var(--font-family-primary)",
            fontSize: "var(--font-size-ui-xs)",
            color: "var(--text-neutral-subtle-default)",
          }}
        >
          {renderInline(compare.intro)}
        </p>
      ) : null}
      <div style={{ overflowX: "auto" }}>
        {/* `sb-unstyled` : sans lui, Storybook pose ses lignes alternées et ses bordures, qui ne
            suivent pas les tokens (gris marqué en thème sombre). */}
        <div className="sb-unstyled">
          <table
            style={{ width: "100%", borderCollapse: "collapse", marginTop: "var(--space100)" }}
          >
            <thead>
              <tr>
                <th scope="col" style={{ ...COMPARE_CELL, width: "16%" }}>
                  <span style={{ color: "var(--text-neutral-subtle-default)" }}>Critère</span>
                </th>
                {compare.components.map((name, i) => (
                  <th
                    key={name}
                    scope="col"
                    style={{
                      ...COMPARE_CELL,
                      fontWeight: "var(--font-weight-semibold)",
                      background:
                        i === 0 ? "var(--background-neutral-subtlest-default)" : undefined,
                    }}
                  >
                    {i === 0 ? name : renderInline(name)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compare.rows.map((row) => (
                <tr key={row.label}>
                  <th
                    scope="row"
                    style={{
                      ...COMPARE_CELL,
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--text-neutral-subtle-default)",
                    }}
                  >
                    {row.label}
                  </th>
                  {row.cells.map((cell, i) => (
                    <td
                      key={i}
                      style={{
                        ...COMPARE_CELL,
                        background:
                          i === 0 ? "var(--background-neutral-subtlest-default)" : undefined,
                      }}
                    >
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function GuidelinesFlat({
  when,
  avoid,
  best,
  accessibility,
  doExample,
  dontExample,
  compare,
}: GuidelinesProps): ReactElement {
  return (
    <div
      style={{
        maxWidth: 760,
        paddingTop: "var(--space400)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space400)",
      }}
    >
      {doExample && dontExample ? (
        <div
          style={{
            display: "flex",
            gap: "var(--space300)",
            flexWrap: "wrap",
            alignItems: "stretch",
          }}
        >
          <DoDontCard kind="do" example={doExample.example} caption={doExample.caption} />
          <DoDontCard kind="dont" example={dontExample.example} caption={dontExample.caption} />
        </div>
      ) : null}

      {compare ? <CompareTable compare={compare} /> : null}

      <section>
        <SectionHeading dot="var(--text-success-bold-default)">
          Quand l&apos;utiliser
        </SectionHeading>
        <BulletList items={when} />
      </section>

      <section>
        <SectionHeading dot="var(--text-information-bold-default)">Plutôt utiliser</SectionHeading>
        <p
          style={{
            margin: "var(--space150) 0 var(--space100)",
            fontFamily: "var(--font-family-primary)",
            fontSize: "var(--font-size-ui-xs)",
            color: "var(--text-neutral-subtle-default)",
          }}
        >
          Dans ces cas, un autre composant est plus adapté :
        </p>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space100)",
          }}
        >
          {avoid.map((it, i) => (
            <AltRow key={i} item={it} />
          ))}
        </div>
      </section>

      {best ? (
        <section>
          <SectionHeading dot="var(--text-warning-bold-default)">Bonnes pratiques</SectionHeading>
          <BulletList items={best} />
        </section>
      ) : null}

      {accessibility && accessibility.length > 0 ? (
        <AccessibilityCallout items={accessibility} />
      ) : null}
    </div>
  );
}
