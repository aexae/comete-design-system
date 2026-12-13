# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Règles d'intégration Figma (MCP) : @docs/figma-mcp-rules.md

## Commandes essentielles

```bash
# Dépendances
pnpm install

# Build (génère dist/)
pnpm build

# Tests
pnpm test                # Lance une fois (vitest run)
pnpm test:watch          # Mode watch

# Lint & format
pnpm lint                # Vérification (zéro warning toléré)
pnpm lint:fix            # Auto-correction sur src/
pnpm format              # Prettier --write sur tout le dépôt (racine + storybook/)
pnpm format:check        # Vérification Prettier (bloquante en CI)

# Storybook (catalogue de composants)
cd storybook && pnpm install && pnpm start  # → http://localhost:6006
# ou via Docker :
docker compose -f compose.dev.yml up        # → http://localhost:6060

# Nettoyage
pnpm clean
```

## Architecture

**Comète Design System** est une librairie React publiée sur GitHub Packages (`@aexae/comete-design-system`). Elle utilise React Aria (headless accessible) + CSS Modules + design tokens.

### Stack

- **React 18/19** + **TypeScript strict** (`strict: true`, `noUncheckedIndexedAccess`, `noUnusedLocals/Parameters`)
- **React Aria** (`react-aria-components`) — primitives accessibles headless
- **CSS Modules** — styling scopé, 100% design tokens, zéro valeur hardcodée
- **@aexae/comete-design-tokens** (peer dep) — CSS custom properties (primitives + semantic light/dark)
- **Vite** (mode library, `vite.lib.config.ts`) — JS + CSS en ESM, `preserveModules`, CSS injectée par `vite-plugin-lib-inject-css`, bannière `"use client"`. Tout import « bare » (node_modules) est externalisé
- **tsup** (`--dts-only`, `tsup.config.ts`) — uniquement les `.d.ts` bundlés par point d'entrée
- Chaîne `pnpm build` : `css-types` → Vite → `scripts/plainify-css.mjs` → tsup → `scripts/smoke-dist.mjs`
- **Vitest** + jsdom + @testing-library/react pour les tests
- **Storybook 10** dans `storybook/` (workspace pnpm séparé)

### Structure des sources (`src/`)

```
src/
├── components/          # ~60 composants, un dossier par composant (voir docs/figma-mcp-rules.md §3)
│   ├── Button/          # Button.tsx, Button.module.css(.d.ts), Button.test.tsx, index.ts
│   ├── …
│   └── _states/         # DataStateMessage (états de données partagés)
├── contexts/            # DensityContext (compact/default/touch), InputContext (disabled → icônes), ThemeScopeContext (thème et marque du bloc)
├── hooks/               # useTheme, useThemeScope, useHoverIntent, useSlidingIndicator, useTableSelection
├── providers/           # ThemeProvider (data-theme), BrandProvider (couleur client, OKLCH)
├── styles/              # typography.module.css, scrollbar.module.css, themeScope.module.css (partagés)
├── tokens/              # BREAKPOINTS + gardes anti-drift (cssTokens, breakpoints, tokens dépréciés)
├── css-modules.d.ts     # Déclaration TS pour les imports .module.css
└── index.ts             # Entry point principal
```

### Points d'export (package.json `exports`)

- `.` → `src/index.ts` — export principal (composants + providers + hooks)
- `./components` → composants uniquement
- `./providers` → ThemeProvider, BrandProvider
- `./hooks` → useTheme, useThemeScope, useHoverIntent, useSlidingIndicator, useTableSelection

### Thème

Le thème fonctionne via l'attribut `data-theme`, posé sur `<html>` ou sur un bloc :

- `ThemeProvider` pose le thème de la page sur `<html>` et expose un contexte pour switcher light/dark
- `useTheme` retourne le mode actif et les fonctions de bascule
- `Theme` (`<Theme mode="dark">`) thème un bloc, quel que soit le thème de la page. Ne jamais écrire `data-theme` à la main : seul `Theme` transmet le thème aux calques flottants
- Les tokens redéclarent le sémantique, les tokens de composant et `color-scheme` sur tout élément `[data-theme]`
- **Calque rendu en portail** : passer par une enveloppe, `components/Popover` ou `components/_overlay/ModalOverlay`, qui reprend le thème du bloc. Ce sont les deux seuls fichiers autorisés à importer `Popover`, `ModalOverlay`, `Modal`, `Tooltip` de React Aria ou `createPortal` (règle ESLint, `eslint/index.js`)
- **Calque rendu sur place** (sélecteurs en mode saisie) : passer par `PopoverPanel`, qui le fait monter dans la couche supérieure du navigateur. Un panneau en `position: absolute` écrit à la main serait rogné par `Card`, dont la couche de contenu est rognée
- **Card** : le contenu est rogné sur l'arrondi par une couche intérieure, la carte elle-même ne coupe rien. Un élément qui doit dépasser de la carte passe par la prop `decoration`. L'espacement intérieur se pose sur le contenu, pas sur la carte
- **Nouveau composant qui ouvre un calque** : ajouter son entrée dans `storybook/stories/_overlayRegistry.tsx`. Elle est alors jouée par la matrice (`ThemeOverlays.stories.tsx`) dans Chromium, WebKit et Firefox. Sans entrée, `src/tokens/overlayCoverage.test.ts` échoue
- **Jamais de `[data-theme="dark"] .classe`, de `prefers-color-scheme` ni de `light-dark()` dans un CSS Module** : la différence de thème se porte par un token (garde `src/tokens/themeScope.test.ts`)

### Conventions composants

Chaque composant suit la structure :

```
ComponentName/
├── ComponentName.tsx          # Composant (React Aria)
├── ComponentName.module.css   # Styles (100% tokens)
├── ComponentName.test.tsx     # Tests unitaires
└── index.ts                   # Export public
```

### Styling

- **Aucune valeur hardcodée** — tout passe par les CSS custom properties de `@aexae/comete-design-tokens`
- Les CSS Modules utilisent les data-attributes React Aria : `[data-hovered]`, `[data-pressed]`, `[data-focus-visible]`, `[data-disabled]`
- Build : `typed-css-modules` (`pnpm css-types`) génère les `.module.css.d.ts` avant Vite
- Variables CSS posées par le TSX : préfixe `--_` ; toute autre variable runtime se déclare dans `RUNTIME_PROPERTIES` de `src/tokens/cssTokens.test.ts`

### Tests

Tests unitaires avec Vitest + jsdom + @testing-library/react. Fichiers `.test.tsx` au même niveau que le fichier testé :

```bash
pnpm test                           # Tous les tests
pnpm test -- --reporter=verbose     # Mode verbose
```

---

## Processus de création d'un composant

> **Déclencheur** : toute demande de création d'un nouveau composant.
> Exécuter les étapes dans l'ordre, sans sauter d'étape, jusqu'à la PR.

### 0. Branche dédiée

```bash
git checkout main && git pull origin main
git checkout -b component-name   # kebab-case du nom du composant
```

### 1. Extraction Figma

Le fichier du DS est `YO9cW75K8aLcM5BbojZAqB`. **Voie par défaut : le MCP Figma**
(`get_design_context`, `get_screenshot`, `get_variable_defs`), selon
`docs/figma-mcp-rules.md`. Le REST API reste utile pour les extractions massives
(audit de toutes les variantes) ; le token est dans `.env` sous la clé `FIGMA_TOKEN`.

```bash
curl -s -H "X-Figma-Token: $FIGMA_TOKEN" \
  "https://api.figma.com/v1/files/YO9cW75K8aLcM5BbojZAqB/nodes?ids=NODE_ID" \
  | python3 -m json.tool > "${TMPDIR:-/tmp}/component_node.json"
```

Extraire via des scripts Python inline (`python3 -c "..."`) :

- **Props/variantes** : structure du COMPONENT_SET (`children[].name`)
- **Dimensions** : `absoluteBoundingBox`, `cornerRadius`, `paddingTop/Right/Bottom/Left`, `itemSpacing`
- **Couleurs** : `fills[].color` (RGB 0–1) → convertir en hex → matcher dans `tokens.flat.json`
- **Typographie** : `style.fontSize`, `fontWeight`, `lineHeightPx`, `letterSpacing`
- **Node IDs** des variantes représentatives pour les stories

Matcher les couleurs RGB aux tokens sémantiques, depuis l'export plat (jamais en cherchant
un sélecteur dans le CSS : la liste et l'ordre des sélecteurs ne sont pas un contrat) :

```bash
python3 -c "
import json
flat = json.load(open('node_modules/@aexae/comete-design-tokens/build/tokens.flat.json'))
for t in flat['tokens']:
    if t['deprecated'] is None and '#HEXVALUE' in (t['light'].lower(), t['dark'].lower()):
        print(t['css'], t['tier'], 'clair', t['light'], 'sombre', t['dark'])
"
```

**Choisir un token** : lire `node_modules/@aexae/comete-design-tokens/build/TOKENS.md` (description de chaque token, valeurs claire et sombre, dépréciés à part) ou `build/tokens.flat.json`. Voir `docs/figma-mcp-rules.md` §2.

**Priorité tokens** : token de composant (`--button-*`, `--side-nav-*`…) > token sémantique (`--background-*`, `--text-*`, `--border-*`) > primitive (`--cool-grey-*`, `--space*`…). Sans correspondance, demander avant de créer un token (dans `comete-design-tokens`).

### 2. Fichiers à créer

**`src/components/ComponentName/ComponentName.tsx`**

- `export function ComponentName(props): ReactElement` (pas de forwardRef sauf si ref explicitement nécessaire, comme `Button`)
- Utiliser React Aria (`react-aria-components`) uniquement pour les composants interactifs
- Types exportés : `ComponentNameAppearance`, `ComponentNameSize`, `ComponentNameProps`
- JSDoc sur la fonction et les props non évidentes. Deux premiers paragraphes = description du composant, puis `@keywords` (règle dans `docs/figma-mcp-rules.md` §3, vérifiée par `src/components/descriptions.test.ts`), reprise dans la story et dans Figma

**`src/components/ComponentName/ComponentName.module.css`**

- Zéro valeur hardcodée — uniquement `var(--token)`
- Structure : base → dimensions/tailles → apparences × états
- **Priorité des overrides** : les sélecteurs composés (`.appearance.importance`) ont spécificité `(0,2,0)`. Les états prioritaires (`.disabled`, `.badge.disabled`) doivent être déclarés **en dernier** pour gagner par ordre de source à spécificité égale. Ne jamais utiliser `!important`.

**`src/components/ComponentName/ComponentName.test.tsx`**

- Couvrir : rendu de base, valeurs par défaut, chaque prop, combinaisons, états (disabled, etc.)
- Nommage : `"should [comportement] when [condition]"`
- CSS Modules en test = proxy identité → asserter sur le nom de classe brut (ex: `"medium"` pas `"ComponentName_medium__xxx"`)

**`src/components/ComponentName/index.ts`**

```ts
export { ComponentName } from "./ComponentName";
export type {
  ComponentNameProps,
  ComponentNameAppearance,
  ComponentNameSize,
} from "./ComponentName";
```

### 3. Brancher les exports

```ts
// src/components/index.ts
export * from "./ComponentName";
```

### 4. Validation — obligatoire avant tout commit

```bash
pnpm format             # Prettier --write systématique (tout le dépôt, storybook inclus)
pnpm build              # TypeScript strict + génère dist/
pnpm test               # Tous les tests unitaires
pnpm lint               # Zéro warning (root)
pnpm format:check       # Zéro écart Prettier (bloquant en CI)
cd storybook && pnpm lint && npx tsc --noEmit   # Zéro warning + zéro erreur TS (storybook)
```

Aucune erreur ni warning toléré. Corriger avant de continuer. Prettier s'applique
systématiquement à tout code écrit ou modifié (la CI exécute `pnpm format:check`).

### 5. Story Storybook

Créer `storybook/stories/ComponentName.stories.tsx` :

- `meta` avec `argTypes` pour chaque prop contrôlable et `parameters.design` pointant sur le COMPONENT_SET Figma
- Chaque story individuelle lie son propre node Figma via `parameters.design`
- **Play functions** : Storybook les joue à l'ouverture de la story. Une play function qui
  manipule la story (clic, saisie, clavier, focus, calque ouvert puis fermé) va dans une story
  jumelle `<Nom>Test` avec `tags: ["!dev", "!autodocs"]` (littéral exigé par l'indexeur), absente
  du menu et de la doc mais jouée par Vitest. Une play function qui ne fait que vérifier, ou qui
  amène la story dans un état à montrer, reste sur la story visible
- Stories couvrant au minimum : toutes les apparences, tous les états (disabled, etc.), variantes de contenu

```ts
// Pattern URL Figma réutilisable dans chaque fichier story
const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;
```

#### Props de type icône (`React.ReactNode`)

Les props acceptant une icône (`icon`, `startIcon`, `endIcon`, etc.) ne sont pas sérialisables dans `args`. Utiliser le pattern `mapping` :

```ts
import type { ReactNode } from "react";
import { Person } from "@aexae/comete-icons";

// REASON: React.ReactNode n'est pas sérialisable dans Storybook args.
// Storybook résout la clé string en valeur ReactNode avant de passer au composant.
const ICON_MAPPING: Record<string, ReactNode> = {
  none: undefined,
  Person: <Person spacing="none" variant="filled" />,
};
const ICON_OPTIONS = Object.keys(ICON_MAPPING);

// Dans argTypes :
icon: { control: "select", options: ICON_OPTIONS, mapping: ICON_MAPPING },
// Dans args :
args: { icon: "Person" },
```

Toujours inclure au minimum `none` et une icône représentative de `@aexae/comete-icons`.

### 6. Commit, push et PR

```bash
git add src/components/ComponentName/ src/components/index.ts storybook/stories/ComponentName.stories.tsx
git commit -m "feat(component-name): add ComponentName component"
git push -u origin component-name
gh pr create --title "feat(component-name): add ComponentName" --body "..." --base main
```

La PR doit inclure dans son body :

- Résumé des props et variantes implémentées
- Lien vers le node Figma
- Test plan (build, tests, lint, Storybook)

> **CHANGELOG** : à chaque PR de composant (ajout, modification d'API, breaking change),
> mettre à jour la section `## [Unreleased]` de `CHANGELOG.md` (format Keep a Changelog).
> Marquer explicitement les changements cassants sous `### Changements cassants (BREAKING)`.

---

### Distribution

Publication sur GitHub Packages (registry configuré dans `.npmrc`). Les apps consommatrices installent via `pnpm add @aexae/comete-design-system`. Ce design-system est un outil utile aux designers pour exprimer leurs besoins, il n'a pas vocation à être consommé pour le moment.
