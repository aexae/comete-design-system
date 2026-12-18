import { readFileSync } from "node:fs";
// Tests unitaires des composants Calendar et RangeCalendar
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CalendarDate, Time } from "@internationalized/date";
import { Calendar } from "./Calendar.js";
import { RangeCalendar } from "../RangeCalendar/RangeCalendar.js";
import { WeekCalendar } from "../WeekCalendar/WeekCalendar.js";
import { TimeList } from "../TimeList/TimeList.js";
import { CalendarCell } from "./CalendarCell.js";

// NOTE: React Aria utilise la locale du navigateur (en-US dans jsdom) pour les labels
// des boutons de navigation — on évite de dépendre de ces strings localisées.

// -----------------------------------------------------------------------
// Calendar (date unique)

describe("Calendar", () => {
  describe("rendu de base", () => {
    it("should render a calendar grid", () => {
      render(<Calendar aria-label="Choisir une date" />);
      expect(screen.getByRole("grid")).toBeInTheDocument();
    });

    it("should render two navigation buttons", () => {
      render(<Calendar aria-label="Choisir une date" />);
      // React Aria render prev + next buttons (locale-dependent names — on vérifie juste le count)
      expect(screen.getAllByRole("button").length).toBeGreaterThanOrEqual(2);
    });

    it("should render a heading with month and year", () => {
      render(
        <Calendar aria-label="Choisir une date" defaultValue={new CalendarDate(2024, 3, 1)} />
      );
      expect(screen.getByRole("heading")).toBeInTheDocument();
    });

    it("should render day-of-week header cells", () => {
      const { container } = render(<Calendar aria-label="Choisir une date" />);
      // React Aria rend les entêtes de jours comme <th> dans un <thead>
      const ths = container.querySelectorAll("thead th");
      expect(ths.length).toBeGreaterThanOrEqual(7);
    });
  });

  describe("prop value (contrôlé)", () => {
    it("should mark the selected date as selected", () => {
      render(<Calendar aria-label="Choisir une date" value={new CalendarDate(2024, 3, 15)} />);
      const selectedCell = screen.getByRole("gridcell", { selected: true });
      expect(selectedCell).toBeInTheDocument();
    });
  });

  describe("prop defaultValue", () => {
    it("should display the default month/year when defaultValue is provided", () => {
      render(
        <Calendar aria-label="Choisir une date" defaultValue={new CalendarDate(2024, 3, 1)} />
      );
      expect(screen.getByRole("heading")).toHaveTextContent(/2024/);
    });
  });

  describe("prop onChange", () => {
    it("should render selectable date cells when onChange is provided", () => {
      // NOTE: L'interaction réelle (click → onChange) est gérée par React Aria et testée
      // dans ses propres tests. On vérifie ici que les cellules cliquables sont rendues.
      const handleChange = vi.fn();
      const { container } = render(
        <Calendar
          aria-label="Choisir une date"
          defaultValue={new CalendarDate(2024, 3, 1)}
          onChange={handleChange}
        />
      );
      const tds = container.querySelectorAll("tbody td");
      expect(tds.length).toBeGreaterThan(0);
    });
  });

  describe("prop isDisabled", () => {
    it("should set data-disabled on navigation buttons when isDisabled is true", () => {
      render(
        <Calendar
          aria-label="Choisir une date"
          isDisabled
          defaultValue={new CalendarDate(2024, 3, 1)}
        />
      );
      const buttons = screen.getAllByRole("button");
      expect(buttons.some((b) => b.hasAttribute("data-disabled"))).toBe(true);
    });
  });

  describe("navigation", () => {
    it("should navigate to a different month when clicking a nav button", async () => {
      render(
        <Calendar aria-label="Choisir une date" defaultValue={new CalendarDate(2024, 3, 1)} />
      );
      const headingBefore = screen.getByRole("heading").textContent;
      const [prevButton] = screen.getAllByRole("button");
      await userEvent.click(prevButton!);
      expect(screen.getByRole("heading").textContent).not.toBe(headingBefore);
    });

    it("should navigate forward when clicking the next button", async () => {
      render(
        <Calendar aria-label="Choisir une date" defaultValue={new CalendarDate(2024, 3, 1)} />
      );
      const headingBefore = screen.getByRole("heading").textContent;
      const buttons = screen.getAllByRole("button");
      await userEvent.click(buttons[buttons.length - 1]!);
      expect(screen.getByRole("heading").textContent).not.toBe(headingBefore);
    });
  });
});

// -----------------------------------------------------------------------
// RangeCalendar

describe("RangeCalendar", () => {
  describe("rendu de base", () => {
    it("should render a grid", () => {
      render(<RangeCalendar aria-label="Choisir une plage" />);
      expect(screen.getByRole("grid")).toBeInTheDocument();
    });

    it("should render two navigation buttons", () => {
      render(<RangeCalendar aria-label="Choisir une plage" />);
      expect(screen.getAllByRole("button").length).toBeGreaterThanOrEqual(2);
    });
  });

  describe("prop value (contrôlé)", () => {
    it("should mark the range start and end as selected", () => {
      render(
        <RangeCalendar
          aria-label="Choisir une plage"
          value={{
            start: new CalendarDate(2024, 3, 10),
            end: new CalendarDate(2024, 3, 15),
          }}
        />
      );
      const selectedCells = screen.getAllByRole("gridcell", { selected: true });
      expect(selectedCells.length).toBeGreaterThan(1);
    });
  });

  describe("prop onChange", () => {
    it("should render selectable date cells when onChange is provided", () => {
      const handleChange = vi.fn();
      const { container } = render(
        <RangeCalendar
          aria-label="Choisir une plage"
          defaultValue={{
            start: new CalendarDate(2024, 3, 1),
            end: new CalendarDate(2024, 3, 1),
          }}
          onChange={handleChange}
        />
      );
      const tds = container.querySelectorAll("tbody td");
      expect(tds.length).toBeGreaterThan(0);
    });
  });
});

// -----------------------------------------------------------------------
// Rendu de la refonte : noms des jours, densité, sélecteur de semaine, liste horaire

describe("Calendar refonte", () => {
  it("should show abbreviated weekday names without period when rendering a date grid", () => {
    const { container } = render(
      <Calendar aria-label="Calendrier" defaultValue={new CalendarDate(2026, 4, 15)} />
    );
    // React Aria masque l'en-tête aux lecteurs d'écran : chaque cellule porte sa date complète.
    const headers = [...container.querySelectorAll("thead th")].map((h) => h.textContent);
    expect(headers).toHaveLength(7);
    headers.forEach((h) => expect(h).not.toMatch(/\.$/));
    expect(headers.every((h) => (h ?? "").length >= 2)).toBe(true);
  });

  it("should mark cells as touch when density is touch", () => {
    const { container } = render(
      <Calendar
        aria-label="Calendrier"
        density="touch"
        defaultValue={new CalendarDate(2026, 4, 15)}
      />
    );
    expect(container.querySelector('[data-density="touch"]')).not.toBeNull();
  });

  it("should expose a single tab stop and selected state when rendering the week grid", () => {
    render(
      <WeekCalendar
        defaultValue={{ start: new CalendarDate(2026, 4, 13), end: new CalendarDate(2026, 4, 19) }}
      />
    );
    const rows = screen.getAllByRole("row").filter((r) => r.hasAttribute("aria-selected"));
    expect(rows.filter((r) => r.tabIndex === 0)).toHaveLength(1);
    const selected = rows.find((r) => r.getAttribute("aria-selected") === "true");
    expect(selected).toHaveAttribute("tabindex", "0");
    expect(selected?.getAttribute("aria-label")).toMatch(
      /^Semaine 16, du 13 avril 2026 au 19 avril 2026$/
    );
  });

  it("should move focus to the next week when pressing ArrowDown in the week grid", async () => {
    const user = userEvent.setup();
    render(
      <WeekCalendar
        defaultValue={{ start: new CalendarDate(2026, 4, 13), end: new CalendarDate(2026, 4, 19) }}
      />
    );
    const rows = screen.getAllByRole("row").filter((r) => r.hasAttribute("aria-selected"));
    const selectedIndex = rows.findIndex((r) => r.getAttribute("aria-selected") === "true");
    rows[selectedIndex]?.focus();
    await user.keyboard("{ArrowDown}");
    expect(rows[selectedIndex + 1]).toHaveFocus();
    expect(rows[selectedIndex + 1]).toHaveAttribute("tabindex", "0");
  });

  it("should select a time slot when clicking it in uncontrolled mode", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimeList defaultValue={new Time(14, 30)} onChange={onChange} />);
    await user.click(screen.getByRole("option", { name: "14 : 45" }));
    expect(screen.getByRole("option", { name: "14 : 45" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ hour: 14, minute: 45 }));
  });
});

describe("Calendar tokens", () => {
  const files = [
    "Calendar.module.css",
    "CalendarCell.module.css",
    "WeekGrid.module.css",
    "TimeDrumPicker.module.css",
  ];

  it.each(files)("should read its colors from calendar tokens when styling %s", (file) => {
    const css = readFileSync(`src/components/Calendar/${file}`, "utf8");
    // Fond de sélection pris sur un token de bordure, texte choisi sur un rôle de statut,
    // repère du jour sur l'anneau de focus : remplacés par la famille calendar.
    expect(css).not.toMatch(/var\(--border-comete/);
    expect(css).not.toMatch(/var\(--text-information/);
    expect(css).not.toMatch(/var\(--background-comete/);
    expect(css).not.toMatch(/var\(--text-inverted/);
    expect(css).not.toMatch(/:\s*\d+px/);
  });
});

describe("Calendar jour courant", () => {
  it("should draw a round indicator behind the number when the cell is today", () => {
    const { container } = render(<CalendarCell isToday>18</CalendarCell>);
    const cell = container.querySelector("[data-today]");
    expect(cell?.firstElementChild).toHaveClass("todayIndicator");
    expect(cell?.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(cell).toHaveTextContent("18");
  });

  it("should not draw the indicator when the cell is not today", () => {
    const { container } = render(<CalendarCell>17</CalendarCell>);
    expect(container.querySelector(".todayIndicator")).toBeNull();
  });

  it("should mark the current week number with the same indicator when the week is shown", () => {
    render(<WeekCalendar aria-label="Semaine" />);
    const rowheaders = screen.getAllByRole("rowheader");
    const marked = rowheaders.filter((h) => h.querySelector(".todayIndicator"));
    expect(marked).toHaveLength(1);
  });

  it("should label the week number column SEM. when rendering a WeekCalendar", () => {
    const { container } = render(<WeekCalendar aria-label="Semaine" />);
    expect(container.querySelector(".weekHeaderNum")).toHaveTextContent("SEM.");
  });

  it("should color the indicator by cell state when styled", () => {
    const css = readFileSync("src/components/Calendar/CalendarCell.module.css", "utf8");
    expect(css).toMatch(/var\(--calendar-today-color-indicator\)/);
    expect(css).toMatch(/var\(--calendar-today-color-indicator-selected\)/);
    expect(css).toMatch(/var\(--calendar-today-color-indicator-range\)/);
    // Numéro clair sur la pastille du jour choisi, dans les deux thèmes.
    expect(css).toMatch(/var\(--calendar-today-color-text-selected\)/);
    // Le numéro du jour courant reste en graisse normale.
    expect(css).not.toMatch(/font-weight-semibold/);
  });
});
