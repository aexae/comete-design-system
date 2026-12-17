# @aexae/comete-design-system

Design system Comète — composants React accessibles, thémables et 100% pilotés par des design tokens.

## Installation

Les deux packages sont publiés sur **GitHub Packages**. Le registre se déclare dans le `.npmrc` du projet :

```ini
@aexae:registry=https://npm.pkg.github.com
```

Le jeton, lui, va dans le `.npmrc` **utilisateur** (`~/.npmrc`) : depuis pnpm 12, un `.npmrc` de dépôt ne peut plus lire de variable d'environnement dans ses identifiants (la ligne est ignorée et l'installation échoue en 401).

```ini
//npm.pkg.github.com/:_authToken=${NPM_AUTH_TOKEN}
```

GitHub Packages exige un token même en lecture, et l'org `aexae` **interdit les PAT classic > 90 jours**. Le plus simple est le token OAuth de la CLI `gh` :

```bash
gh auth refresh -h github.com -s read:packages
export NPM_AUTH_TOKEN=$(gh auth token)
```

```bash
pnpm add @aexae/comete-design-system @aexae/comete-design-tokens
```

## Utilisation

```tsx
import { Button, ThemeProvider } from "@aexae/comete-design-system";
import "@aexae/comete-design-tokens/css";

function App() {
  return (
    <ThemeProvider mode="light">
      <Button appearance="contained" color="brand" iconBefore="Lock">
        Connexion
      </Button>
    </ThemeProvider>
  );
}
```

## Composants

### Button

```tsx
<Button appearance="contained" color="brand">Valider</Button>
<Button appearance="outlined" color="critical" density="compact">Supprimer</Button>
<Button appearance="link" color="information" iconAfter="ChevronRight">Voir plus</Button>
```

- **Apparences** (`appearance`) : `contained`, `outlined`, `subtle`, `link`, `link-subtle`
- **Couleurs** (`color`) : `default`, `subtle`, `subtlest`, `brand`, `success`, `critical`, `warning`, `information`
- **Densité** (`density`) : `compact`, `default`, `touch` — dimension + padding + radius, pilotable globalement via `DensityProvider`
- **Icônes** : `iconBefore` / `iconAfter` reçoivent un `IconName` (string) de `@aexae/comete-icons` — couleur résolue automatiquement selon `appearance` + `color`
- **Accessibilité** : React Aria (ARIA, clavier, focus management)

### ThemeProvider & useTheme

```tsx
import { ThemeProvider, useTheme } from "@aexae/comete-design-system";

// Provider
<ThemeProvider mode="light">
  <App />
</ThemeProvider>;

// Hook
const { mode, toggleTheme, setMode } = useTheme();
```

Gère le light/dark mode via l'attribut `data-theme` sur `<html>`, synchronisé avec les CSS custom properties de `@aexae/comete-design-tokens`.

### Theme : thémer un bloc

```tsx
import { Theme } from "@aexae/comete-design-system";

<Theme mode="dark">
  <Card>Aperçu sombre dans une page claire</Card>
</Theme>;
```

`Theme` thème un bloc quel que soit le thème de la page : tokens, couleur du texte, surface et contrôles natifs. Les calques flottants ouverts depuis le bloc (Popup, Menu, Select, ModalDialog, Drawer…) reprennent son thème. Les blocs s'imbriquent, le plus proche gagne. Ne pas écrire `data-theme` à la main : seul le composant transmet le thème aux calques. `useThemeScope()` retourne le thème et la marque du bloc le plus proche.

Pour interdire `data-theme` écrit à la main dans une application (ESLint 9 et plus, configuration plate) :

```js
import comete from "@aexae/comete-design-system/eslint";

export default [...comete.configs.app];
```

`configs.strict` interdit en plus de créer un portail (`Popover`, `ModalOverlay`, `createPortal`…) hors du design system.

## Points d'entrée

| Import                                   | Contenu                               |
| ---------------------------------------- | ------------------------------------- |
| `@aexae/comete-design-system`            | Tout (composants + providers + hooks) |
| `@aexae/comete-design-system/components` | Composants uniquement                 |
| `@aexae/comete-design-system/providers`  | ThemeProvider, DensityProvider        |
| `@aexae/comete-design-system/hooks`      | useTheme, useThemeScope, useDensity   |

## Développement

```bash
pnpm install
pnpm build              # Build ESM dans dist/
pnpm test               # Tests unitaires (Vitest)
pnpm lint               # Lint strict (zéro warning)
```

### Storybook

```bash
cd storybook && pnpm install && pnpm start   # → http://localhost:6006
```

Catalogue complet des composants avec tests d'interaction intégrés. Lien Figma via `@storybook/addon-designs`.

### Publication

Automatisée par la CI (`.github/workflows/publish.yml`) au push d'un tag `v*`, via le `GITHUB_TOKEN` d'Actions (`packages: write`) — **aucun PAT requis**. Les pré-releases (tag contenant `-`, ex. `v1.0.0-alpha.156`) sont publiées sous le dist-tag `alpha`, puis `latest` est repointé dessus.

```bash
# bump la version dans package.json, committer, puis :
git tag v1.0.0-alpha.156
git push origin main v1.0.0-alpha.156   # le tag déclenche le workflow Publish
```

## Architecture

- **React Aria Components** — Accessibilité native headless
- **CSS Modules** — Styles scopés, zéro valeur hardcodée
- **100% token-driven** — Toutes les valeurs visuelles proviennent de `@aexae/comete-design-tokens`
- **Build** — **Vite (library mode)** pour le JS + CSS Modules (code splitting, tree-shaking, injection auto de la feuille par composant) ; `tsup --dts-only` pour les déclarations de types **bundlées** (résolution correcte, y compris Node16 ESM)

## Stack

- React 18/19, TypeScript strict, ESM uniquement
- React Aria Components ^1.16.0
- CSS Modules + typed-css-modules
- tsup, Vitest, Storybook 10

## Écosystème

Ce package consomme `@aexae/comete-design-tokens` (theming + styles) et `@aexae/comete-icons` (icônes dans les composants). Les trois packages forment la base de l'écosystème Comète.

## Licence

AGPL-3.0-only — voir [`package.json`](./package.json).
