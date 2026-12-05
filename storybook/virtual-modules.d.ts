// Types des modules virtuels fournis par les plugins Vite de `.storybook/`.
// (Les types sont répétés ici : une déclaration de module ambiant ne peut pas importer par chemin relatif.)
declare module "virtual:welcome-releases" {
  const releases: {
    version: string;
    /** Date ISO (AAAA-MM-JJ). */
    date: string;
    changes: { title: string; author: string }[];
  }[];
  export default releases;
}

// Feuille de tokens importée en side-effect (preview, setup des tests). Le paquet ne
// livre pas de types pour cette entrée CSS, et TypeScript 6 vérifie par défaut que les
// imports side-effect se résolvent (`noUncheckedSideEffectImports`).
declare module "@aexae/comete-design-tokens/css";

// Export plat des tokens (JSON) : chemin à points, version d'introduction, descriptions de familles.
declare module "@aexae/comete-design-tokens/flat" {
  const flat: {
    version: string;
    groups: { path: string; tier: string; description: string; since?: string }[];
    tokens: {
      path: string;
      css: string;
      tier: string;
      /** Valeur résolue en thème clair. */
      light: string;
      /** Valeur résolue en thème sombre. */
      dark: string;
      description: string | null;
      deprecated: string | null;
      alias: string | null;
      since?: string;
      pairs?: Record<string, string[]>;
    }[];
  };
  export default flat;
}
