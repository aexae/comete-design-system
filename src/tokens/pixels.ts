// Pas d'espacement et d'arrondi en pixels, pour les API qui attendent un nombre et ne lisent pas
// une variable CSS : React Aria (`offset`, `containerPadding`), positionnement calculé en JS
// (Spotlight). Miroir des tokens `--space*` et `--radius*`, vérifié par `pixels.test.ts`.
// Interne : non exporté par le paquet.

/** Valeur en pixels des pas d'espacement employés en JS (`--space050`, `--space100`). */
export const SPACE_PX = {
  space050: 4,
  space100: 8,
} as const;

/** Valeur en pixels des pas d'arrondi employés en JS (`--radius050`). */
export const RADIUS_PX = {
  radius050: 4,
} as const;
