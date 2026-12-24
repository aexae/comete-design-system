import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ListItemText } from "../List";
import { ListView, ListViewItem } from "./ListView";

function Agents(props: Partial<Parameters<typeof ListView>[0]>) {
  return (
    <ListView aria-label="Agents" {...props}>
      <ListViewItem id="marie" textValue="Marie Dupont">
        <ListItemText primary="Marie Dupont" />
      </ListViewItem>
      <ListViewItem id="bob" textValue="Bob Martin">
        <ListItemText primary="Bob Martin" />
      </ListViewItem>
      <ListViewItem id="ines" textValue="Inès Petit">
        <ListItemText primary="Inès Petit" />
      </ListViewItem>
    </ListView>
  );
}

describe("ListView", () => {
  it("should render a grid with one row per item", () => {
    render(<Agents />);
    const grid = screen.getByRole("grid", { name: "Agents" });
    expect(within(grid).getAllByRole("row")).toHaveLength(3);
  });

  it("should apply the List classes and data attributes", () => {
    render(<Agents isDense hasDividers isBordered />);
    const grid = screen.getByRole("grid");
    expect(grid).toHaveClass("list", "listView");
    expect(grid).toHaveAttribute("data-dense", "true");
    expect(grid).toHaveAttribute("data-dividers", "true");
    expect(grid).toHaveAttribute("data-bordered", "true");
    expect(screen.getAllByRole("row")[0]).toHaveClass("item", "itemButton", "row");
  });

  it("should keep a single tab stop and move with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<Agents />);
    await user.tab();
    const rows = screen.getAllByRole("row");
    expect(rows[0]).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(rows[1]).toHaveFocus();
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("should show a checkbox per row in multiple selection", () => {
    render(<Agents selectionMode="multiple" />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
  });

  it("should not show checkboxes in single selection", () => {
    render(<Agents selectionMode="single" />);
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("should select rows with the space key and report the keys", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(<Agents selectionMode="multiple" onSelectionChange={onSelectionChange} />);
    await user.tab();
    await user.keyboard(" ");
    await user.keyboard("{ArrowDown} ");
    const calls = onSelectionChange.mock.calls;
    const last = calls[calls.length - 1]?.[0] as Set<string>;
    expect([...last]).toEqual(["marie", "bob"]);
    expect(screen.getAllByRole("row")[0]).toHaveAttribute("aria-selected", "true");
  });

  it("should call onAction with the row key", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<Agents onAction={onAction} />);
    await user.click(screen.getByText("Bob Martin"));
    expect(onAction).toHaveBeenCalledWith("bob");
  });

  it("should render a link row when href is set", () => {
    render(
      <ListView aria-label="Rubriques">
        <ListViewItem id="profil" textValue="Profil" href="/profil">
          <ListItemText primary="Profil" />
        </ListViewItem>
      </ListView>
    );
    expect(screen.getByRole("row")).toHaveAttribute("data-href", "/profil");
  });

  it("should render the empty state when there is no row", () => {
    render(
      <ListView aria-label="Agents" emptyTitle="Aucun agent" items={[]}>
        {[]}
      </ListView>
    );
    expect(screen.getByText("Aucun agent")).toBeInTheDocument();
  });

  it("should render a single loading status when isLoading", () => {
    render(<Agents isLoading />);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });
});
