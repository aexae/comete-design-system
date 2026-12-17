// Noms des jours des calendriers : abrégés, sans point final, en capitales par le CSS
// (« LUN », « MAR »… en français, « MON », « TUE »… en anglais), comme dans Figma.

/** Retire le point d'abréviation d'un nom de jour (« lun. » → « lun »). */
export function formatWeekday(day: string): string {
  return day.replace(/\.$/, "");
}
