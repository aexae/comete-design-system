// CalendarCell — états visuels de la cellule de calendrier.
// Chaque état est rendu par le vrai composant CalendarCell : la page suit les tokens calendar.*.

import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarCell, type CalendarCellProps } from "@aexae/comete-design-system";
import { Labeled } from "./_labeled";

type CellState = Omit<CalendarCellProps, "children">;

function CellPreview({ label, ...state }: { label: string } & CellState) {
  return (
    <Labeled label={label} style={{ whiteSpace: "nowrap" }}>
      <div style={{ width: "var(--calendar-cell-size-default)" }}>
        <CalendarCell interactive={false} {...state}>
          15
        </CalendarCell>
      </div>
    </Labeled>
  );
}

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";

const meta = {
  title: "Components/Calendar/Cellule",
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    design: {
      type: "figma",
      url: `${FIGMA_FILE}?node-id=3147-10692`,
    },
    docs: {
      description: {
        component:
          "Référence design des états visuels de la cellule de Calendar (défaut, survol, sélectionné, plage, aujourd'hui, désactivé). La cellule n'est pas un composant à utiliser directement : elle est rendue par Calendar et DatePicker. Cette page sert de spécification visuelle des états.",
      },
    },
  },
} satisfies Meta;

export default meta;

// -----------------------------------------------------------------------
// Story unique — tous les états côte à côte

export const AllStates: StoryObj = {
  name: "All states",
  render: () => (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "var(--space300)",
        alignItems: "flex-end",
      }}
    >
      <CellPreview label="Défaut" />
      <CellPreview label="Survol" isHovered />
      <CellPreview label="Pressé" isPressed />
      <CellPreview label="Aujourd'hui" isToday />
      <CellPreview label="Sélectionné" isSelected />
      <CellPreview label="Plage — début" isSelected isSelectionStart />
      <CellPreview label="Plage — milieu" isSelected isRangePart />
      <CellPreview label="Plage — fin" isSelected isSelectionEnd />
      <CellPreview label="Plage — seule" isSelected isSelectionStart isSelectionEnd />
      <CellPreview label="Hors du mois" isOutsideMonth />
      <CellPreview label="Indisponible" isUnavailable />
      <CellPreview label="Désactivé" isDisabled />
      <CellPreview label="Focus" isFocusVisible />
    </div>
  ),
};
