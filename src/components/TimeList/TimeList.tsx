// TimeList — Comète Design System
import { useEffect, useMemo, useRef, useState, type ReactElement, type CSSProperties } from "react";
import {
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  type Key,
  type Selection,
  type TimeValue,
} from "react-aria-components";
import { Time } from "@internationalized/date";
import { ScrollArea } from "../ScrollArea/ScrollArea.js";
import styles from "./TimeList.module.css";

// -----------------------------------------------------------------------
// Types publics

export interface TimeListProps {
  /** Heure sélectionnée (mode contrôlé). */
  value?: TimeValue | null;
  /** Heure sélectionnée au départ (mode non contrôlé). */
  defaultValue?: TimeValue | null;
  /** Callback appelé à chaque sélection. */
  onChange?: (time: Time) => void;
  /**
   * Intervalle en minutes entre chaque créneau.
   * @default 15
   */
  step?: number;
  /** Désactive la liste. */
  isDisabled?: boolean;
  /** Libellé accessible de la liste. @default "Sélecteur d'heure" */
  "aria-label"?: string;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: CSSProperties;
}

// -----------------------------------------------------------------------
// Helpers

/** Génère tous les créneaux d'une journée avec le pas donné. */
function generateTimeSlots(step: number): Time[] {
  const slots: Time[] = [];
  for (let minutes = 0; minutes < 24 * 60; minutes += step) {
    slots.push(new Time(Math.floor(minutes / 60), minutes % 60));
  }
  return slots;
}

/** Formate une heure en "HH : MM". */
function formatTimeSlot(time: Time): string {
  const h = String(time.hour).padStart(2, "0");
  const m = String(time.minute).padStart(2, "0");
  return `${h} : ${m}`;
}

/** Clé stable d'un créneau. */
function slotKey(time: TimeValue): string {
  return `${time.hour}:${time.minute}`;
}

// -----------------------------------------------------------------------
// Composant

/**
 * TimeList — Comète Design System
 *
 * TimeList fait choisir une heure dans une liste de créneaux réguliers, comme toutes les quinze
 * minutes.
 *
 * Pour une heure dans un formulaire, utiliser TimePicker.
 *
 * Flèches, Début, Fin et saisie des premiers chiffres au clavier. Au montage, le créneau choisi
 * est centré dans la zone.
 *
 * ```tsx
 * <TimeList defaultValue={new Time(14, 30)} onChange={(t) => console.log(t)} />
 * ```
 *
 * @keywords heure, time, créneau, horaire, liste d’heures, time slot, rendez-vous
 */
export function TimeList({
  value,
  defaultValue = null,
  onChange,
  step = 15,
  isDisabled = false,
  "aria-label": ariaLabel = "Sélecteur d'heure",
  className,
  style,
}: TimeListProps): ReactElement {
  const listRef = useRef<HTMLDivElement>(null);
  const slots = useMemo(() => generateTimeSlots(step), [step]);
  const [internalValue, setInternalValue] = useState<TimeValue | null>(defaultValue);
  const current = value !== undefined ? value : internalValue;
  const selectedKeys = current ? [slotKey(current)] : [];

  // Centre le créneau choisi au montage. REASON: la ListBox de React Aria rend ses options
  // après le premier rendu, sans nouveau rendu de ce composant : on attend leur arrivée image
  // par image. `scrollIntoView` remonte jusqu'au défileur du `ScrollArea`.
  useEffect(() => {
    let frame = 0;
    let tries = 0;
    const center = () => {
      const selected = listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]');
      if (selected) selected.scrollIntoView({ block: "center" });
      else if (tries++ < 10) frame = requestAnimationFrame(center);
    };
    center();
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleSelectionChange = (keys: Selection) => {
    if (keys === "all") return;
    const [key] = [...keys];
    const time = slots.find((t) => slotKey(t) === key);
    if (!time) return;
    if (value === undefined) setInternalValue(time);
    onChange?.(time);
  };

  const disabledKeys: Key[] = isDisabled ? slots.map(slotKey) : [];

  return (
    /* La zone défilante est un `ScrollArea`. Elle enveloppe la listbox plutôt que de se
       confondre avec elle : le rôle ARIA et le nom accessible restent sur la liste,
       l'ascenseur sur la zone. Ascenseur toujours visible : sans lui, rien n'indique qu'une
       liste de 96 créneaux défile. */
    <ScrollArea visibility="always" hasOverflowShadows className={styles.scroll} style={style}>
      <AriaListBox
        ref={listRef}
        aria-label={ariaLabel}
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={selectedKeys}
        onSelectionChange={handleSelectionChange}
        disabledKeys={disabledKeys}
        className={[styles.list, className].filter(Boolean).join(" ")}
        data-disabled={isDisabled || undefined}
      >
        {slots.map((time) => (
          <AriaListBoxItem
            key={slotKey(time)}
            id={slotKey(time)}
            className={styles.timeOption}
            textValue={formatTimeSlot(time)}
          >
            {formatTimeSlot(time)}
          </AriaListBoxItem>
        ))}
      </AriaListBox>
    </ScrollArea>
  );
}
