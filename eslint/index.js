// Règles ESLint du thème de bloc — @aexae/comete-design-system/eslint
//
// Source unique : le design system applique ces règles à son propre code, et les
// applications les importent dans leur configuration plate (ESLint 9 et plus) :
//
//   import comete from "@aexae/comete-design-system/eslint";
//   export default [...comete.configs.app];

const THEME_MESSAGE =
  'Ne pas écrire data-theme à la main : utiliser <Theme mode="…"> de @aexae/comete-design-system. Seul le composant transmet le thème aux calques flottants (Popover, Menu, Select, ModalDialog, Drawer…), rendus hors du bloc.';

const OVERLAY_MESSAGE =
  "Un calque rendu en portail doit passer par les enveloppes du design system (components/Popover ou components/_overlay), qui reprennent le thème et la marque du bloc. Sinon il prend le thème de la page.";

/** Interdit l'attribut JSX `data-theme` (littéral ou dans un objet étalé sur un élément). */
export const themeRules = {
  "no-restricted-syntax": [
    "error",
    { selector: "JSXAttribute[name.name='data-theme']", message: THEME_MESSAGE },
    {
      selector: "JSXSpreadAttribute > ObjectExpression > Property[key.value='data-theme']",
      message: THEME_MESSAGE,
    },
  ],
};

/** Interdit de créer un portail hors des enveloppes du design system. */
export const overlayRules = {
  "no-restricted-imports": [
    "error",
    {
      paths: [
        {
          name: "react-aria-components",
          importNames: ["Popover", "ModalOverlay", "Modal", "Tooltip"],
          message: OVERLAY_MESSAGE,
        },
        {
          name: "react-aria",
          importNames: ["Overlay", "useOverlay", "usePopover", "useModalOverlay", "useTooltip"],
          message: OVERLAY_MESSAGE,
        },
        { name: "react-dom", importNames: ["createPortal"], message: OVERLAY_MESSAGE },
      ],
    },
  ],
};

const JSX_FILES = ["**/*.{jsx,tsx}"];

const comete = {
  rules: { theme: themeRules, overlay: overlayRules },
  configs: {
    /** Application : pas de `data-theme` écrit à la main. */
    app: [{ name: "comete/theme", files: JSX_FILES, rules: themeRules }],
    /** Application stricte : en plus, pas de portail hors du design system. */
    strict: [
      { name: "comete/theme", files: JSX_FILES, rules: themeRules },
      { name: "comete/overlay", files: ["**/*.{js,jsx,ts,tsx}"], rules: overlayRules },
    ],
  },
};

export default comete;
