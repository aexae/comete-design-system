import { useState } from "react";
import { CalendarDate, type DateValue } from "@internationalized/date";
import { Calendar, Stack, Text } from "@aexae/comete-design-system";

/**
 * Choisir un jour
 * Sans libellé visible, `aria-label` nomme le calendrier. `defaultValue` fixe le jour choisi au
 * départ.
 */
export function Basic() {
  return <Calendar aria-label="Date du rendez-vous" defaultValue={new CalendarDate(2026, 4, 15)} />;
}

/**
 * Valeur contrôlée
 * `value` et `onChange` gardent la date dans l’état de l’écran, par exemple pour charger le
 * planning du jour choisi.
 */
export function Controlled() {
  const [date, setDate] = useState<DateValue>(new CalendarDate(2026, 4, 15));
  return (
    <Stack gap="200">
      <Calendar aria-label="Jour du planning" value={date} onChange={setDate} />
      <Text size="small" color="subtle">
        Planning affiché : {date.toString()}
      </Text>
    </Stack>
  );
}

/**
 * Période limitée
 * `minValue` et `maxValue` rendent indisponibles les jours hors de la période, comme les jours
 * hors de la campagne d’entretiens.
 */
export function Bounded() {
  return (
    <Calendar
      aria-label="Date de l’entretien annuel"
      defaultValue={new CalendarDate(2026, 4, 8)}
      minValue={new CalendarDate(2026, 4, 6)}
      maxValue={new CalendarDate(2026, 4, 24)}
    />
  );
}

/**
 * Deux mois côte à côte
 * `panels={2}` montre deux mois, pour un choix proche d’un changement de mois. Il demande de la
 * largeur, en garder un seul sous `tablet`.
 */
export function TwoPanels() {
  return (
    <Calendar
      aria-label="Date de début de mission"
      panels={2}
      defaultValue={new CalendarDate(2026, 4, 28)}
    />
  );
}
