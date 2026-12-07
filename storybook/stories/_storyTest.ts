// Repère des tests de stories : `.storybook/vitest.setup.ts` le pose sous Vitest seulement.

declare global {
  var __COMETE_STORY_TEST__: boolean | undefined;
}

/** Vrai quand la story est jouée par Vitest (CI, `pnpm test`), faux dans le navigateur. */
export const isStoryTest = (): boolean => globalThis.__COMETE_STORY_TEST__ === true;

/**
 * Play function jouée seulement sous Vitest. Pour un test qui manipule la story (ouvre des
 * calques, saisit une recherche, déplace le focus) et gênerait la personne qui la consulte.
 */
export function testOnly<Args extends unknown[]>(
  play: (...args: Args) => Promise<void>
): (...args: Args) => Promise<void> {
  return async (...args) => {
    if (isStoryTest()) await play(...args);
  };
}
