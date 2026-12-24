// Tests unitaires pour le composant List et ses sous-composants
import { readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Avatar } from "../Avatar";
import {
  List,
  ListHead,
  ListSection,
  ListItem,
  ListItemAvatar,
  ListItemButton,
  ListItemIcon,
  ListItemSecondaryAction,
  ListItemText,
  ListItemTrailing,
} from "./List";

describe("List", () => {
  // -------------------------------------------------------------------
  // Rendu de base
  // -------------------------------------------------------------------

  it("should render as a <ul>", () => {
    render(
      <List aria-label="Items">
        <ListItem>A</ListItem>
      </List>
    );
    expect(screen.getByRole("list")).toBeInTheDocument();
  });

  it("should expose aria-label on the root <ul>", () => {
    render(
      <List aria-label="My list">
        <ListItem>A</ListItem>
      </List>
    );
    expect(screen.getByRole("list")).toHaveAttribute("aria-label", "My list");
  });

  it("should apply data-dense when isDense is true", () => {
    render(
      <List aria-label="dense" isDense>
        <ListItem>A</ListItem>
      </List>
    );
    expect(screen.getByRole("list")).toHaveAttribute("data-dense", "true");
  });

  it("should NOT apply data-dense by default", () => {
    render(
      <List aria-label="default">
        <ListItem>A</ListItem>
      </List>
    );
    expect(screen.getByRole("list")).not.toHaveAttribute("data-dense");
  });

  it("should apply data-dividers when hasDividers is true", () => {
    render(
      <List aria-label="divided" hasDividers>
        <ListItem>A</ListItem>
        <ListItem>B</ListItem>
      </List>
    );
    expect(screen.getByRole("list")).toHaveAttribute("data-dividers", "true");
  });

  it("should NOT apply data-dividers by default", () => {
    render(
      <List aria-label="plain">
        <ListItem>A</ListItem>
      </List>
    );
    expect(screen.getByRole("list")).not.toHaveAttribute("data-dividers");
  });

  it("should mark a ListItem as unread (data-unread + hidden « Non lu »)", () => {
    render(
      <List aria-label="messages">
        <ListItem isUnread>Message</ListItem>
        <ListItem>Lu</ListItem>
      </List>
    );
    const [unread, read] = screen.getAllByRole("listitem");
    expect(unread).toHaveAttribute("data-unread", "true");
    expect(unread).toHaveTextContent("Non lu");
    expect(read).not.toHaveAttribute("data-unread");
    expect(read).not.toHaveTextContent("Non lu");
  });

  it("should mark a ListItemButton as unread and keep it a single accessible button", () => {
    render(
      <List aria-label="messages">
        <ListItemButton isUnread>Message</ListItemButton>
      </List>
    );
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("data-unread", "true");
    expect(button).toHaveAccessibleName(/Non lu/);
  });

  it("should expose the Avatar size on ListItemAvatar (data-size, « medium » by default)", () => {
    render(
      <List aria-label="contacts" hasDividers>
        <ListItem>
          <ListItemAvatar>
            <Avatar size="large" initials="AB" />
          </ListItemAvatar>
          <ListItemText primary="Large" />
        </ListItem>
        <ListItem>
          <ListItemAvatar>
            <Avatar initials="CD" />
          </ListItemAvatar>
          <ListItemText primary="Défaut" />
        </ListItem>
      </List>
    );
    const slots = document.querySelectorAll("[data-size]");
    expect([...slots].map((s) => s.getAttribute("data-size"))).toEqual(["large", "medium"]);
  });

  it("should apply data-gap when gap is set", () => {
    render(
      <List aria-label="spaced" gap="150">
        <ListItem>A</ListItem>
        <ListItem>B</ListItem>
      </List>
    );
    expect(screen.getByRole("list")).toHaveAttribute("data-gap", "150");
  });

  it("should NOT apply data-gap by default", () => {
    render(
      <List aria-label="joined">
        <ListItem>A</ListItem>
      </List>
    );
    expect(screen.getByRole("list")).not.toHaveAttribute("data-gap");
  });

  it("should merge custom className on the list root", () => {
    render(
      <List aria-label="x" className="custom">
        <ListItem>A</ListItem>
      </List>
    );
    expect(screen.getByRole("list").className).toContain("custom");
  });

  // -------------------------------------------------------------------
  // ListHead
  // -------------------------------------------------------------------

  it("should render ListHead text", () => {
    render(
      <List aria-label="x">
        <ListHead>Section title</ListHead>
        <ListItem>A</ListItem>
      </List>
    );
    expect(screen.getByText("Section title")).toBeInTheDocument();
  });

  it("should render ListHead with role=presentation", () => {
    render(
      <List aria-label="x">
        <ListHead>Section</ListHead>
      </List>
    );
    // role="presentation" élève le head hors de l'arbre accessible — il n'est
    // pas exposé comme `listitem`. Pour vérifier, on s'assure que la liste
    // n'a aucun rôle `listitem` enfant (seul le head est présent).
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("should mark the head sticky via data-sticky when isSticky", () => {
    const { container } = render(
      <List aria-label="x">
        <ListHead isSticky>Aujourd&apos;hui</ListHead>
      </List>
    );
    expect(container.querySelector('[data-sticky="true"]')).not.toBeNull();
  });

  it("should NOT be sticky by default", () => {
    const { container } = render(
      <List aria-label="x">
        <ListHead>Aujourd&apos;hui</ListHead>
      </List>
    );
    expect(container.querySelector("[data-sticky]")).toBeNull();
  });

  it("should NOT apply the head flush class by default", () => {
    render(
      <List aria-label="x">
        <ListHead>Section</ListHead>
      </List>
    );
    expect(screen.getByText("Section").className).not.toContain("headFlush");
  });

  it("should apply the head flush class when isFlush", () => {
    render(
      <List aria-label="x">
        <ListHead isFlush>Section</ListHead>
      </List>
    );
    expect(screen.getByText("Section").className).toContain("headFlush");
  });

  // -------------------------------------------------------------------
  // ListItem
  // -------------------------------------------------------------------

  it("should render ListItem as a <li> with role=listitem", () => {
    render(
      <List aria-label="x">
        <ListItem>A</ListItem>
      </List>
    );
    expect(screen.getByRole("listitem")).toBeInTheDocument();
  });

  it("should mark a ListItem as selected via data-selected + aria-current", () => {
    render(
      <List aria-label="x">
        <ListItem isSelected>Selected</ListItem>
      </List>
    );
    const item = screen.getByRole("listitem");
    expect(item).toHaveAttribute("data-selected", "true");
    expect(item).toHaveAttribute("aria-current", "true");
  });

  it("should mark a ListItem as disabled (visual only via data-disabled)", () => {
    render(
      <List aria-label="x">
        <ListItem isDisabled>Disabled</ListItem>
      </List>
    );
    // aria-disabled n'est pas autorisé sur role=listitem ; on signale
    // l'état uniquement via le data-attribute (utilisé par le CSS).
    expect(screen.getByRole("listitem")).toHaveAttribute("data-disabled", "true");
  });

  // -------------------------------------------------------------------
  // ListItemButton
  // -------------------------------------------------------------------

  it("should render ListItemButton as an accessible button", () => {
    render(
      <List aria-label="x">
        <ListItemButton>Click me</ListItemButton>
      </List>
    );
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument();
  });

  it("should not apply the flush class by default", () => {
    render(
      <List aria-label="x">
        <ListItemButton>Click me</ListItemButton>
      </List>
    );
    expect(screen.getByRole("button", { name: "Click me" }).className).not.toContain("itemFlush");
  });

  it("should apply the flush class when isFlush", () => {
    render(
      <List aria-label="x">
        <ListItemButton isFlush>Click me</ListItemButton>
      </List>
    );
    expect(screen.getByRole("button", { name: "Click me" }).className).toContain("itemFlush");
  });

  it("should call onPress when ListItemButton is clicked", () => {
    const handlePress = vi.fn();
    render(
      <List aria-label="x">
        <ListItemButton onPress={handlePress}>Tap</ListItemButton>
      </List>
    );
    fireEvent.click(screen.getByRole("button", { name: "Tap" }));
    expect(handlePress).toHaveBeenCalledTimes(1);
  });

  it("should NOT call onPress when ListItemButton is disabled", () => {
    const handlePress = vi.fn();
    render(
      <List aria-label="x">
        <ListItemButton isDisabled onPress={handlePress}>
          Tap
        </ListItemButton>
      </List>
    );
    fireEvent.click(screen.getByRole("button", { name: "Tap" }));
    expect(handlePress).not.toHaveBeenCalled();
  });

  it("should mark a ListItemButton as selected via aria-current", () => {
    render(
      <List aria-label="x">
        <ListItemButton isSelected>Selected</ListItemButton>
      </List>
    );
    expect(screen.getByRole("button", { name: "Selected" })).toHaveAttribute(
      "aria-current",
      "true"
    );
  });

  // -------------------------------------------------------------------
  // ListItemText
  // -------------------------------------------------------------------

  it("should render primary and secondary text", () => {
    render(
      <List aria-label="x">
        <ListItem>
          <ListItemText primary="Primary" secondary="Secondary" />
        </ListItem>
      </List>
    );
    expect(screen.getByText("Primary")).toBeInTheDocument();
    expect(screen.getByText("Secondary")).toBeInTheDocument();
  });

  it("should render an overline above the primary text", () => {
    const { container } = render(
      <List aria-label="x">
        <ListItem>
          <ListItemText overline="Ronde" primary="Toiture terrasse" />
        </ListItem>
      </List>
    );
    expect(screen.getByText("Ronde")).toBeInTheDocument();
    expect(screen.getByText("Toiture terrasse")).toBeInTheDocument();
    // Le surtitre est rendu AVANT le primary dans le flux.
    const text = container.querySelector('[class*="itemText"]');
    const kids = text ? Array.from(text.children) : [];
    expect(kids[0]?.textContent).toBe("Ronde");
    expect(kids[1]?.textContent).toBe("Toiture terrasse");
  });

  it("should clamp the primary to N lines when lineClamp is set", () => {
    const { container } = render(
      <List aria-label="x">
        <ListItem>
          <ListItemText primary="Un titre d'incident très long" lineClamp={2} />
        </ListItem>
      </List>
    );
    const primary = container.querySelector<HTMLElement>('[data-clamp="true"]');
    expect(primary).not.toBeNull();
    expect(primary?.getAttribute("style") ?? "").toMatch(/line-clamp:\s*2/);
  });

  it("should NOT set data-clamp when lineClamp is omitted", () => {
    const { container } = render(
      <List aria-label="x">
        <ListItem>
          <ListItemText primary="Titre court" />
        </ListItem>
      </List>
    );
    expect(container.querySelector("[data-clamp]")).toBeNull();
  });

  it("should render only primary when secondary is omitted", () => {
    render(
      <List aria-label="x">
        <ListItem>
          <ListItemText primary="Primary only" />
        </ListItem>
      </List>
    );
    expect(screen.getByText("Primary only")).toBeInTheDocument();
  });

  it("should render arbitrary children when no primary is provided", () => {
    render(
      <List aria-label="x">
        <ListItem>
          <ListItemText>
            <span>Free content</span>
          </ListItemText>
        </ListItem>
      </List>
    );
    expect(screen.getByText("Free content")).toBeInTheDocument();
  });

  // -------------------------------------------------------------------
  // ListItemIcon / ListItemAvatar
  // -------------------------------------------------------------------

  it("should render ListItemIcon with aria-hidden", () => {
    const { container } = render(
      <List aria-label="x">
        <ListItem>
          <ListItemIcon>
            <span data-testid="icon">★</span>
          </ListItemIcon>
        </ListItem>
      </List>
    );
    const iconWrapper = container.querySelector("[aria-hidden='true']");
    expect(iconWrapper).not.toBeNull();
    expect(screen.getByTestId("icon")).toBeInTheDocument();
  });

  it("should render ListItemAvatar contents", () => {
    render(
      <List aria-label="x">
        <ListItem>
          <ListItemAvatar>
            <span data-testid="avatar">AB</span>
          </ListItemAvatar>
        </ListItem>
      </List>
    );
    expect(screen.getByTestId("avatar")).toBeInTheDocument();
  });

  // -------------------------------------------------------------------
  // ListItemSecondaryAction
  // -------------------------------------------------------------------

  it("should render ListItemSecondaryAction inside a ListItem", () => {
    render(
      <List aria-label="x">
        <ListItem>
          <ListItemText primary="Item" />
          <ListItemSecondaryAction>
            <button type="button">Action</button>
          </ListItemSecondaryAction>
        </ListItem>
      </List>
    );
    expect(screen.getByRole("button", { name: "Action" })).toBeInTheDocument();
  });

  it("should extract ListItemSecondaryAction out of the ListItemButton's <button>", () => {
    const { container } = render(
      <List aria-label="x">
        <ListItemButton>
          <ListItemText primary="Notifications" />
          <ListItemSecondaryAction>
            <button type="button" data-testid="action">
              Toggle
            </button>
          </ListItemSecondaryAction>
        </ListItemButton>
      </List>
    );
    // Le bouton d'action doit être en dehors du `<button>` principal
    // (imbrication interactive interdite).
    const mainButton = container.querySelector<HTMLButtonElement>('button[class*="itemButton"]');
    const action = screen.getByTestId("action");
    expect(mainButton).not.toBeNull();
    expect(mainButton?.contains(action)).toBe(false);
  });

  it("should NOT trigger ListItemButton's onPress when the secondary action button is clicked", () => {
    const handlePress = vi.fn();
    render(
      <List aria-label="x">
        <ListItemButton onPress={handlePress}>
          <ListItemText primary="Notifications" />
          <ListItemSecondaryAction>
            <button type="button">Toggle</button>
          </ListItemSecondaryAction>
        </ListItemButton>
      </List>
    );
    fireEvent.click(screen.getByRole("button", { name: "Toggle" }));
    expect(handlePress).not.toHaveBeenCalled();
  });
});

describe("List — états natifs", () => {
  it("should render skeleton items when isLoading", () => {
    const { container } = render(<List aria-label="l" isLoading skeletonItems={3} />);
    expect(container.querySelectorAll('ul > li[aria-hidden="true"]')).toHaveLength(3);
  });

  it("should announce loading once when isLoading", () => {
    render(<List aria-label="l" isLoading skeletonItems={4} />);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent("Chargement…");
    expect(screen.getByRole("list", { hidden: true })).toHaveAttribute("aria-busy", "true");
  });

  it("should not mark the list busy when not loading", () => {
    render(
      <List aria-label="l">
        <ListItem>Item</ListItem>
      </List>
    );
    expect(screen.getByRole("list")).not.toHaveAttribute("aria-busy");
  });

  it("should render the empty state when isEmpty", () => {
    render(<List aria-label="l" isEmpty emptyTitle="Vide" />);
    expect(screen.getByText("Vide")).toBeInTheDocument();
  });

  it("should render the error state with a retry button", () => {
    const onRetry = vi.fn();
    render(<List aria-label="l" error="Oups" onRetry={onRetry} />);
    expect(screen.getByText("Oups")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("should render children when no state flag is set", () => {
    render(
      <List aria-label="l">
        <ListItem>Item</ListItem>
      </List>
    );
    expect(screen.getByText("Item")).toBeInTheDocument();
  });
});

describe("ListItemTrailing", () => {
  it("should render its free content", () => {
    render(
      <List aria-label="x">
        <ListItem>
          <ListItemText primary="Ronde" />
          <ListItemTrailing>
            <span>14:05</span>
          </ListItemTrailing>
        </ListItem>
      </List>
    );
    expect(screen.getByText("14:05")).toBeInTheDocument();
  });

  it("should stay INSIDE the ListItemButton (single tab stop, unlike SecondaryAction)", () => {
    render(
      <List aria-label="x">
        <ListItemButton>
          <ListItemText primary="Ronde" />
          <ListItemTrailing>
            <span>14:05</span>
          </ListItemTrailing>
        </ListItemButton>
      </List>
    );
    // Un seul bouton, et le trailing est contenu DEDANS (non extrait) → la
    // ligne reste un seul arrêt de tabulation.
    const button = screen.getByRole("button");
    expect(button).toHaveTextContent("14:05");
  });

  it("should default align to end", () => {
    const { container } = render(
      <List aria-label="x">
        <ListItem>
          <ListItemTrailing>x</ListItemTrailing>
        </ListItem>
      </List>
    );
    expect(container.querySelector('[data-align="end"]')).not.toBeNull();
  });

  it("should apply align=start (bord commun)", () => {
    const { container } = render(
      <List aria-label="x">
        <ListItem>
          <ListItemTrailing align="start">x</ListItemTrailing>
        </ListItem>
      </List>
    );
    expect(container.querySelector('[data-align="start"]')).not.toBeNull();
  });

  it("should render legitimately empty without error (slot facultatif)", () => {
    const { container } = render(
      <List aria-label="x">
        <ListItem>
          <ListItemText primary="Contact sans trailing" />
          <ListItemTrailing />
        </ListItem>
      </List>
    );
    expect(container.querySelector('[data-align="end"]')).not.toBeNull();
    expect(screen.getByText("Contact sans trailing")).toBeInTheDocument();
  });
});

describe("List — boîte (isBordered)", () => {
  it("should size the root in border-box so a bordered list never overflows its parent", () => {
    // `width: 100%` + bordure en content-box dépasse de 2 × la bordure : un parent en
    // `overflow: auto` affiche alors un défilement horizontal.
    const css = readFileSync("src/components/List/List.module.css", "utf8").replace(
      /\/\*[\s\S]*?\*\//g,
      ""
    );
    const root = /\.list\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(root).toMatch(/width:\s*100%/);
    expect(root).toMatch(/box-sizing:\s*border-box/);
  });
});

describe("ListItemButton — lien (href)", () => {
  it("should render a link when href is set", () => {
    render(
      <List aria-label="l">
        <ListItemButton href="/profil">
          <ListItemText primary="Profil" />
        </ListItemButton>
      </List>
    );
    const link = screen.getByRole("link", { name: "Profil" });
    expect(link).toHaveAttribute("href", "/profil");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("should set aria-current=page on a selected link", () => {
    render(
      <List aria-label="l">
        <ListItemButton href="/profil" isSelected>
          <ListItemText primary="Profil" />
        </ListItemButton>
      </List>
    );
    expect(screen.getByRole("link")).toHaveAttribute("aria-current", "page");
  });

  it("should forward target and rel to the link", () => {
    render(
      <List aria-label="l">
        <ListItemButton href="https://exemple.fr" target="_blank" rel="noopener noreferrer">
          <ListItemText primary="Aide" />
        </ListItemButton>
      </List>
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("should keep the secondary action outside the link", () => {
    render(
      <List aria-label="l">
        <ListItemButton href="/notifications">
          <ListItemText primary="Notifications" />
          <ListItemSecondaryAction>
            <button type="button">Action</button>
          </ListItemSecondaryAction>
        </ListItemButton>
      </List>
    );
    const link = screen.getByRole("link");
    expect(link).not.toContainElement(screen.getByRole("button", { name: "Action" }));
  });
});

describe("ListSection", () => {
  it("should name the nested list with its title", () => {
    render(
      <List aria-label="Réglages">
        <ListSection title="Compte">
          <ListItem>Profil</ListItem>
          <ListItem>Sécurité</ListItem>
        </ListSection>
      </List>
    );
    const section = screen.getByRole("list", { name: "Compte" });
    expect(section.querySelectorAll(":scope > li")).toHaveLength(2);
  });

  it("should inherit density, dividers and gap from the parent list", () => {
    render(
      <List aria-label="Réglages" isDense hasDividers gap="100">
        <ListSection title="Compte">
          <ListItem>Profil</ListItem>
        </ListSection>
      </List>
    );
    const section = screen.getByRole("list", { name: "Compte" });
    expect(section).toHaveAttribute("data-dense", "true");
    expect(section).toHaveAttribute("data-dividers", "true");
    expect(section).toHaveAttribute("data-gap", "100");
    expect(section).not.toHaveAttribute("data-bordered");
  });

  it("should make the title sticky when isSticky", () => {
    render(
      <List aria-label="Réglages">
        <ListSection title="Compte" isSticky>
          <ListItem>Profil</ListItem>
        </ListSection>
      </List>
    );
    expect(screen.getByText("Compte")).toHaveAttribute("data-sticky", "true");
  });
});
