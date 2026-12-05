import type { Linter } from "eslint";

/** Interdit l'attribut JSX `data-theme` écrit à la main. */
export declare const themeRules: Linter.RulesRecord;
/** Interdit de créer un portail hors des enveloppes du design system. */
export declare const overlayRules: Linter.RulesRecord;

declare const comete: {
  rules: { theme: Linter.RulesRecord; overlay: Linter.RulesRecord };
  configs: { app: Linter.Config[]; strict: Linter.Config[] };
};

export default comete;
