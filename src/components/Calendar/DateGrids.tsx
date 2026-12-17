// DateGrids — Comète Design System
// Grilles de jours internes : date unique et plage, sur un ou deux mois. Rendues par Calendar et
// RangeCalendar, qui portent l'API publique.
import { useContext, useState, type CSSProperties, type ReactElement } from "react";
import {
  Calendar as AriaCalendar,
  RangeCalendar as AriaRangeCalendar,
  RangeCalendarStateContext,
  CalendarStateContext,
  CalendarCell as AriaCalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  ButtonContext,
  type DateValue,
  useLocale,
} from "react-aria-components";
import type { RangeValue } from "react-aria-components";
import { type CalendarDate } from "@internationalized/date";
import { Button } from "../Button/index.js";
import { CalendarCell as CometeCalendarCell } from "./CalendarCell.js";
import { MainHeader } from "./MainHeader.js";
import { MonthGrid } from "./MonthGrid.js";
import { useCalendarDensity } from "./useCalendarDensity.js";
import { formatWeekday } from "./weekday.js";
import styles from "./Calendar.module.css";

// -----------------------------------------------------------------------
// Types internes

interface DateGridCommonProps {
  isDisabled?: boolean;
  isReadOnly?: boolean;
  minValue?: DateValue;
  maxValue?: DateValue;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  autoFocus?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** Sélection d'une date unique. */
export interface DateSelectionProps extends DateGridCommonProps {
  value?: DateValue;
  defaultValue?: DateValue;
  onChange?: (value: DateValue) => void;
}

/** Sélection d'une plage de dates. */
export interface DateRangeSelectionProps extends DateGridCommonProps {
  value?: RangeValue<DateValue>;
  defaultValue?: RangeValue<DateValue>;
  onChange?: (value: RangeValue<DateValue>) => void;
}

// -----------------------------------------------------------------------
// Utilitaire — formatage du mois visible (interne)

function formatVisibleMonth(date: CalendarDate, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(new Date(date.year, date.month - 1, 1));
}

// -----------------------------------------------------------------------
// Header interne pour AriaCalendar (lit CalendarStateContext)

/**
 * Lit le mois visible depuis CalendarStateContext et rend un MainHeader slot-based.
 * Doit être placé à l'intérieur d'un AriaCalendar.
 */
function CalendarDateHeader({
  onDrillUp,
  isDisabled,
}: {
  onDrillUp: (date: CalendarDate) => void;
  isDisabled?: boolean;
}): ReactElement | null {
  const state = useContext(CalendarStateContext);
  const { locale } = useLocale();

  if (!state) return null;

  const visibleDate = state.visibleRange.start;
  const label = formatVisibleMonth(visibleDate, locale);

  return (
    <MainHeader
      label={label}
      slotNav
      onHeadingPress={() => onDrillUp(visibleDate)}
      isDisabled={isDisabled}
    />
  );
}

// -----------------------------------------------------------------------
// Heading mensuel pour le double calendrier lié (interne)

/**
 * Affiche le nom du mois/année correspondant à l'offset donné depuis le début de la plage visible.
 * Rend un bouton interactif (drill-up) ou un span non interactif selon onDrillUp.
 * Passe la date du panel cliqué et le côté ("left" | "right") au callback.
 */
function DualPanelHeadingButton({
  offset,
  className,
  onDrillUp,
  isDisabled,
}: {
  offset: number;
  className?: string;
  onDrillUp?: (date: CalendarDate, panel: "left" | "right") => void;
  isDisabled?: boolean;
}): ReactElement | null {
  // Le double calendrier à date unique vit dans un Calendar, celui de plage dans un RangeCalendar.
  const singleState = useContext(CalendarStateContext);
  const rangeState = useContext(RangeCalendarStateContext);
  const state = singleState ?? rangeState;
  const { locale } = useLocale();

  if (!state) return null;

  const leftDate = state.visibleRange.start;
  const date = leftDate.add({ months: offset });
  const panel: "left" | "right" = offset === 0 ? "left" : "right";
  const label = formatVisibleMonth(date, locale);

  if (onDrillUp) {
    return (
      // WORKAROUND: ButtonContext.Provider value={{}} efface le contexte de slots
      // d'AriaRangeCalendar qui exigerait slot="previous"/"next" sur tout AriaButton enfant.
      <ButtonContext.Provider value={{}}>
        <Button
          className={[styles.headingButton, className].filter(Boolean).join(" ")}
          onPress={() => onDrillUp(date, panel)}
          isDisabled={isDisabled}
          aria-label={`Niveau supérieur — ${label}`}
          iconAfter="ArrowDropDown"
          appearance="subtle"
        >
          <span>{label}</span>
        </Button>
      </ButtonContext.Provider>
    );
  }

  return <span className={[styles.heading, className].filter(Boolean).join(" ")}>{label}</span>;
}

// -----------------------------------------------------------------------
// Header interne pour AriaRangeCalendar simple (lit RangeCalendarStateContext)

function RangeCalendarDateHeader({
  onDrillUp,
  isDisabled,
}: {
  onDrillUp: (date: CalendarDate) => void;
  isDisabled?: boolean;
}): ReactElement | null {
  const state = useContext(RangeCalendarStateContext);
  const { locale } = useLocale();

  if (!state) return null;

  const visibleDate = state.visibleRange.start;
  const label = formatVisibleMonth(visibleDate, locale);

  return (
    <MainHeader
      label={label}
      slotNav
      onHeadingPress={() => onDrillUp(visibleDate)}
      isDisabled={isDisabled}
    />
  );
}

// -----------------------------------------------------------------------
// Grille date simple (interne)

export function DateGrid({ className, isDisabled, ...props }: DateSelectionProps) {
  // Niveau d'affichage : "date" = grille date React Aria, "month" = MonthGrid drill-up.
  const [drillLevel, setDrillLevel] = useState<"date" | "month">("date");
  // Date pivot capturée lors du drill-up — initialise MonthGrid au bon mois.
  const [pivotDate, setPivotDate] = useState<CalendarDate | undefined>(undefined);
  // Clé de remontage d'AriaCalendar après drill-down (force defaultFocusedValue).
  const [calendarKey, setCalendarKey] = useState(0);

  const handleDrillUp = (visibleDate: CalendarDate) => {
    setPivotDate(visibleDate);
    setDrillLevel("month");
  };

  const handleMonthSelect = (month: CalendarDate) => {
    // Drill-down : revenir à la grille date en centrant sur le mois sélectionné.
    setPivotDate(month);
    setCalendarKey((k) => k + 1);
    setDrillLevel("date");
  };

  if (drillLevel === "month") {
    return (
      <MonthGrid
        defaultValue={pivotDate}
        isDisabled={isDisabled}
        className={className}
        onChange={handleMonthSelect}
      />
    );
  }

  return (
    <AriaCalendar
      key={calendarKey}
      {...props}
      isDisabled={isDisabled}
      // NOTE: defaultFocusedValue initialise le mois affiché après un drill-down.
      // Quand value est fourni, React Aria l'utilise prioritairement pour le focus initial.
      defaultFocusedValue={pivotDate ?? props.defaultValue ?? props.value}
      className={[styles.calendar, className].filter(Boolean).join(" ")}
    >
      <CalendarDateHeader onDrillUp={handleDrillUp} isDisabled={isDisabled} />
      <CalendarGrid weekdayStyle="short" className={styles.grid}>
        <CalendarGridHeader>
          {(day) => (
            <CalendarHeaderCell className={styles.headerCell}>
              {formatWeekday(day)}
            </CalendarHeaderCell>
          )}
        </CalendarGridHeader>
        <SingleCalendarGridBody calendarDisabled={isDisabled ?? false} />
      </CalendarGrid>
    </AriaCalendar>
  );
}

// -----------------------------------------------------------------------
// Double grille date liée (calendars=2)

/**
 * Affiche deux mois liés côte à côte avec navigation synchronisée et sélection de plage.
 *
 * NOTE: Utilise AriaCalendar avec visibleDuration={{ months: 2 }} pour lier les deux
 * calendriers. La navigation prev/next fait défiler les deux mois simultanément.
 * Les flèches internes (droite du calendrier gauche, gauche du calendrier droit) n'existent
 * pas — un seul bouton prev et un seul bouton next couvrent l'ensemble.
 */
export function DualDateCalendar({
  className,
  defaultValue,
  value,
  minValue,
  maxValue,
  isDisabled,
  isReadOnly,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  onChange,
}: Omit<DateSelectionProps, "autoFocus">) {
  const density = useCalendarDensity();
  // NOTE: value/defaultValue proviennent de DateSelectionProps (DateValue unique).
  // On les utilise uniquement pour initialiser le mois visible via defaultFocusedValue.
  // REASON: focusedValue (contrôlé) sans onFocusChange bloque la gestion interne du focus
  // par React Aria et provoque une sélection de plage immédiate au premier clic.
  // defaultFocusedValue initialise sans contrôler — React Aria gère ensuite librement.
  const initialFocus = value ?? defaultValue;

  // Niveau d'affichage : "date" = double grille React Aria, "month" = MonthGrid drill-up (simple).
  const [drillLevel, setDrillLevel] = useState<"date" | "month">("date");
  // Date du panel cliqué (pivot pour initialiser le MonthGrid).
  const [pivotDate, setPivotDate] = useState<CalendarDate | undefined>(undefined);
  // Panel ayant déclenché le drill-up : détermine quel panel est mis à jour au retour.
  const [drilledPanel, setDrilledPanel] = useState<"left" | "right">("left");
  // Clé de remontage — force AriaRangeCalendar à se remonter avec le bon mois après drill-down.
  const [calendarKey, setCalendarKey] = useState(0);

  const handleDrillUp = (date: CalendarDate, panel: "left" | "right") => {
    setPivotDate(date);
    setDrilledPanel(panel);
    setDrillLevel("month");
  };

  // Drill-down depuis le sélecteur de mois simple :
  // - panel gauche → left = sélection, right = sélection + 1 (defaultFocusedValue = sélection)
  // - panel droit  → right = sélection, left = sélection - 1 (defaultFocusedValue = sélection - 1)
  const handleMonthSelect = (month: CalendarDate) => {
    const newPivot = drilledPanel === "right" ? month.subtract({ months: 1 }) : month;
    setPivotDate(newPivot);
    setCalendarKey((k) => k + 1);
    setDrillLevel("date");
  };

  if (drillLevel === "month") {
    return (
      <MonthGrid
        defaultValue={pivotDate}
        isDisabled={isDisabled}
        className={className}
        onChange={handleMonthSelect}
      />
    );
  }

  return (
    <AriaCalendar
      key={calendarKey}
      visibleDuration={{ months: 2 }}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      defaultFocusedValue={pivotDate ?? initialFocus}
      minValue={minValue}
      maxValue={maxValue}
      isDisabled={isDisabled}
      isReadOnly={isReadOnly}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      className={[styles.dualLinkedCalendar, className].filter(Boolean).join(" ")}
    >
      {/* Panel gauche — header flex : chevron + heading (flex: 1) + spacer */}
      <div className={styles.dualPanelHeaderLeft}>
        <Button
          slot="previous"
          className={styles.navButton}
          density={density}
          aria-label="Précédent"
          appearance="subtle"
          iconBefore="ChevronLeft"
        />
        <DualPanelHeadingButton
          offset={0}
          className={styles.dualPanelHeading}
          onDrillUp={handleDrillUp}
          isDisabled={isDisabled}
        />
        <span className={styles.navSpacer} data-density={density} aria-hidden="true" />
      </div>
      {/* Panel droit — header flex : spacer + heading (flex: 1) + chevron */}
      <div className={styles.dualPanelHeaderRight}>
        <span className={styles.navSpacer} data-density={density} aria-hidden="true" />
        <DualPanelHeadingButton
          offset={1}
          className={styles.dualPanelHeading}
          onDrillUp={handleDrillUp}
          isDisabled={isDisabled}
        />
        <Button
          slot="next"
          className={styles.navButton}
          density={density}
          aria-label="Suivant"
          appearance="subtle"
          iconBefore="ChevronRight"
        />
      </div>
      <CalendarGrid weekdayStyle="short" className={[styles.grid, styles.dualGrid1].join(" ")}>
        <CalendarGridHeader>
          {(day) => (
            <CalendarHeaderCell className={styles.headerCell}>
              {formatWeekday(day)}
            </CalendarHeaderCell>
          )}
        </CalendarGridHeader>
        <SingleCalendarGridBody calendarDisabled={isDisabled ?? false} />
      </CalendarGrid>
      <CalendarGrid
        weekdayStyle="short"
        offset={{ months: 1 }}
        className={[styles.grid, styles.dualGrid2].join(" ")}
      >
        <CalendarGridHeader>
          {(day) => (
            <CalendarHeaderCell className={styles.headerCell}>
              {formatWeekday(day)}
            </CalendarHeaderCell>
          )}
        </CalendarGridHeader>
        <SingleCalendarGridBody calendarDisabled={isDisabled ?? false} />
      </CalendarGrid>
    </AriaCalendar>
  );
}

// -----------------------------------------------------------------------
// Grille date range simple (isRange=true, calendars=1)

export function DateRangeGrid({ className, isDisabled, ...props }: DateRangeSelectionProps) {
  const [drillLevel, setDrillLevel] = useState<"date" | "month">("date");
  const [pivotDate, setPivotDate] = useState<CalendarDate | undefined>(undefined);
  const [calendarKey, setCalendarKey] = useState(0);

  const handleDrillUp = (visibleDate: CalendarDate) => {
    setPivotDate(visibleDate);
    setDrillLevel("month");
  };

  const handleMonthSelect = (month: CalendarDate) => {
    setPivotDate(month);
    setCalendarKey((k) => k + 1);
    setDrillLevel("date");
  };

  if (drillLevel === "month") {
    return (
      <MonthGrid
        defaultValue={pivotDate}
        isDisabled={isDisabled}
        className={className}
        onChange={handleMonthSelect}
      />
    );
  }

  return (
    <AriaRangeCalendar
      key={calendarKey}
      value={props.value}
      defaultValue={props.defaultValue}
      onChange={props.onChange}
      isDisabled={isDisabled}
      isReadOnly={props.isReadOnly}
      minValue={props.minValue}
      maxValue={props.maxValue}
      defaultFocusedValue={pivotDate ?? props.defaultValue?.start ?? props.value?.start}
      aria-label={props["aria-label"]}
      aria-labelledby={props["aria-labelledby"]}
      className={[styles.calendar, className].filter(Boolean).join(" ")}
    >
      <RangeCalendarDateHeader onDrillUp={handleDrillUp} isDisabled={isDisabled} />
      <CalendarGrid weekdayStyle="short" className={styles.grid}>
        <CalendarGridContent calendarDisabled={isDisabled ?? false} />
      </CalendarGrid>
    </AriaRangeCalendar>
  );
}

// -----------------------------------------------------------------------
// Double grille date range liée (isRange=true, calendars=2)

export function DualDateRangeCalendar({
  className,
  defaultValue,
  value,
  onChange,
  minValue,
  maxValue,
  isDisabled,
  isReadOnly,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: Omit<DateRangeSelectionProps, "autoFocus">) {
  const density = useCalendarDensity();
  const initialFocus = value?.start ?? defaultValue?.start;

  const [drillLevel, setDrillLevel] = useState<"date" | "month">("date");
  const [pivotDate, setPivotDate] = useState<CalendarDate | undefined>(undefined);
  const [drilledPanel, setDrilledPanel] = useState<"left" | "right">("left");
  const [calendarKey, setCalendarKey] = useState(0);

  const handleDrillUp = (date: CalendarDate, panel: "left" | "right") => {
    setPivotDate(date);
    setDrilledPanel(panel);
    setDrillLevel("month");
  };

  const handleMonthSelect = (month: CalendarDate) => {
    const newPivot = drilledPanel === "right" ? month.subtract({ months: 1 }) : month;
    setPivotDate(newPivot);
    setCalendarKey((k) => k + 1);
    setDrillLevel("date");
  };

  if (drillLevel === "month") {
    return (
      <MonthGrid
        defaultValue={pivotDate}
        isDisabled={isDisabled}
        className={className}
        onChange={handleMonthSelect}
      />
    );
  }

  return (
    <AriaRangeCalendar
      key={calendarKey}
      visibleDuration={{ months: 2 }}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      defaultFocusedValue={pivotDate ?? initialFocus}
      minValue={minValue}
      maxValue={maxValue}
      isDisabled={isDisabled}
      isReadOnly={isReadOnly}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      className={[styles.dualLinkedCalendar, className].filter(Boolean).join(" ")}
    >
      {/* Panel gauche — header flex : chevron + heading (flex: 1) + spacer */}
      <div className={styles.dualPanelHeaderLeft}>
        <Button
          slot="previous"
          className={styles.navButton}
          density={density}
          aria-label="Précédent"
          appearance="subtle"
          iconBefore="ChevronLeft"
        />
        <DualPanelHeadingButton
          offset={0}
          className={styles.dualPanelHeading}
          onDrillUp={handleDrillUp}
          isDisabled={isDisabled}
        />
        <span className={styles.navSpacer} data-density={density} aria-hidden="true" />
      </div>
      {/* Panel droit — header flex : spacer + heading (flex: 1) + chevron */}
      <div className={styles.dualPanelHeaderRight}>
        <span className={styles.navSpacer} data-density={density} aria-hidden="true" />
        <DualPanelHeadingButton
          offset={1}
          className={styles.dualPanelHeading}
          onDrillUp={handleDrillUp}
          isDisabled={isDisabled}
        />
        <Button
          slot="next"
          className={styles.navButton}
          density={density}
          aria-label="Suivant"
          appearance="subtle"
          iconBefore="ChevronRight"
        />
      </div>
      <CalendarGrid weekdayStyle="short" className={[styles.grid, styles.dualGrid1].join(" ")}>
        <CalendarGridContent calendarDisabled={isDisabled ?? false} />
      </CalendarGrid>
      <CalendarGrid
        weekdayStyle="short"
        offset={{ months: 1 }}
        className={[styles.grid, styles.dualGrid2].join(" ")}
      >
        <CalendarGridContent calendarDisabled={isDisabled ?? false} />
      </CalendarGrid>
    </AriaRangeCalendar>
  );
}

// -----------------------------------------------------------------------
// Contenu de grille réutilisable (interne)

/**
 * Grille date pour AriaCalendar (single).
 * Les cellules hors-mois sont rendues en <button> interactif et appellent
 * state.setFocusedDate pour naviguer vers le mois cliqué.
 * NOTE: React Aria marque les cellules hors visible range comme isDisabled,
 * bloquant les clics. On bypass en rendant la cellule comme button indépendant.
 */
function SingleCalendarGridBody({ calendarDisabled }: { calendarDisabled: boolean }) {
  const state = useContext(CalendarStateContext);
  return (
    <CalendarGridBody>
      {(date) => (
        <AriaCalendarCell date={date} className={styles.ariaDateCell}>
          {({
            formattedDate,
            isFocusVisible,
            isHovered,
            isPressed,
            isSelected,
            isSelectionStart,
            isSelectionEnd,
            isToday,
            isDisabled: cellDisabled,
            isUnavailable,
            isOutsideMonth,
          }) => {
            if (isOutsideMonth) {
              return (
                <CometeCalendarCell
                  interactive={true}
                  isOutsideMonth={true}
                  isToday={isToday}
                  isDisabled={calendarDisabled}
                  onClick={() => state?.setFocusedDate(date)}
                >
                  {formattedDate}
                </CometeCalendarCell>
              );
            }
            return (
              <CometeCalendarCell
                interactive={false}
                isSelected={isSelected}
                isSelectionStart={isSelectionStart}
                isSelectionEnd={isSelectionEnd}
                isToday={isToday}
                isHovered={isHovered}
                isPressed={isPressed}
                isDisabled={cellDisabled}
                isUnavailable={isUnavailable}
                isFocusVisible={isFocusVisible}
              >
                {formattedDate}
              </CometeCalendarCell>
            );
          }}
        </AriaCalendarCell>
      )}
    </CalendarGridBody>
  );
}

/**
 * Header + body d'un CalendarGrid pour AriaRangeCalendar (dual).
 * Même logique de bypass pour les cellules hors-mois.
 */
function CalendarGridContent({ calendarDisabled }: { calendarDisabled: boolean }) {
  const state = useContext(RangeCalendarStateContext);
  // Quand le calendrier entier est désactivé, React Aria ne marque plus les
  // cellules intermédiaires comme isSelected → on calcule manuellement le
  // range-part à partir de state.value pour garder le style continu.
  // REASON: En mode interactif, state.value peut refléter transitoirement
  // l'ancre + hover pendant la sélection, ce qui provoquerait un highlight
  // incorrect. La fallback reste donc limitée au cas disabled.
  const selectedRange = calendarDisabled ? (state?.value ?? null) : null;
  return (
    <>
      <CalendarGridHeader>
        {(day) => (
          <CalendarHeaderCell className={styles.headerCell}>
            {formatWeekday(day)}
          </CalendarHeaderCell>
        )}
      </CalendarGridHeader>
      <CalendarGridBody>
        {(date) => (
          <AriaCalendarCell date={date} className={styles.ariaDateCell}>
            {({
              formattedDate,
              isFocusVisible,
              isHovered,
              isPressed,
              isSelected,
              isSelectionStart,
              isSelectionEnd,
              isToday,
              isDisabled: cellDisabled,
              isUnavailable,
              isOutsideMonth,
            }) => {
              if (isOutsideMonth) {
                return (
                  <CometeCalendarCell
                    interactive={true}
                    isOutsideMonth={true}
                    isToday={isToday}
                    isDisabled={calendarDisabled}
                    onClick={() => state?.setFocusedDate(date)}
                  >
                    {formattedDate}
                  </CometeCalendarCell>
                );
              }
              const isInRange = selectedRange
                ? date.compare(selectedRange.start) >= 0 && date.compare(selectedRange.end) <= 0
                : false;
              const isRangePart = (isSelected || isInRange) && !isSelectionStart && !isSelectionEnd;
              return (
                <CometeCalendarCell
                  interactive={false}
                  isSelected={isSelected || isInRange}
                  isSelectionStart={isSelectionStart}
                  isSelectionEnd={isSelectionEnd}
                  isRangePart={isRangePart}
                  isToday={isToday}
                  isHovered={isHovered}
                  isPressed={isPressed}
                  isDisabled={cellDisabled}
                  isUnavailable={isUnavailable}
                  isFocusVisible={isFocusVisible}
                >
                  {formattedDate}
                </CometeCalendarCell>
              );
            }}
          </AriaCalendarCell>
        )}
      </CalendarGridBody>
    </>
  );
}
