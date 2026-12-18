// Tests unitaires de TimeList — zone défilante
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Time } from "@internationalized/date";
import { TimeList } from "./TimeList.js";

describe("TimeList — zone défilante", () => {
  const css = readFileSync("src/components/TimeList/TimeList.module.css", "utf8")
    // Les commentaires citent volontairement l'ancienne couche.
    .replace(/\/\*[\s\S]*?\*\//g, "");

  it("should wrap the listbox in a ScrollArea rather than scrolling it", () => {
    render(<TimeList value={new Time(14, 30)} />);
    const liste = screen.getByRole("listbox", { name: "Sélecteur d'heure" });
    // La zone défilante ENVELOPPE la liste : le rôle et le nom accessible
    // restent sur la liste, l'ascenseur va sur la zone.
    const viewport = liste.closest(".viewport");
    expect(viewport).not.toBeNull();
    expect(viewport).toHaveClass("shadows");
    expect(viewport?.parentElement).toHaveClass("root");
  });

  it("should style slots like a List item when the tokens are read", () => {
    // Figma dessine la liste horaire avec ❖ List : rendu d'un ListItem, sans
    // famille de tokens propre aux créneaux (supprimée dans les tokens 0.94.0).
    expect(css).not.toMatch(/--calendar-time-option-/);
    expect(css).toMatch(/var\(--calendar-time-spacing-padding-x\)/);
    expect(css).toMatch(/var\(--calendar-time-spacing-padding-y\)/);
    expect(css).toMatch(/var\(--background-selected-subtle-default\)/);
    expect(css).toMatch(/var\(--text-selected-default\)/);
  });

  it("should keep the height cap on the scroll area, not on the list", () => {
    // Posé sur la liste, le plafond la ferait déborder de la zone au lieu de
    // la faire défiler.
    expect(css).toMatch(/\.scroll\s*\{[^}]*max-height/);
    expect(css).not.toMatch(/\.timeCalendar\s*\{[^}]*max-height/);
  });

  it("should draw no scrollbar of its own", () => {
    expect(css).not.toMatch(/scrollbar/);
    expect(css).not.toMatch(/overflow-y/);
  });
});
