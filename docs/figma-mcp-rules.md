# Règles d'intégration Figma (MCP) — Comète Design System

> Règles à suivre pour transformer un design Figma en code avec le serveur MCP Figma
> (`get_design_context`, `get_screenshot`, `get_variable_defs`, `search_design_system`…).
> Ce fichier est importé par `CLAUDE.md`. Analyse du 2026-11-27 (DS `1.0.0-alpha.204`,
> tokens `0.48.0`, icônes `0.14.0`).

## 0. Règles absolues

1. **Le code généré par Figma est une référence, jamais du code final.** Le MCP renvoie
   souvent du React + Tailwind avec des valeurs en dur : ne jamais le recopier. Le
   traduire en composants du DS, en CSS Modules et en `var(--token)`.
2. **Réutiliser avant de créer.** Toute instance Figma `❖ Nom` correspond en général à
   `src/components/Nom/`. Chercher d'abord dans `src/components/index.ts`.
3. **Zéro valeur en dur** dans les CSS Modules : couleurs, tailles, espacements, rayons,
   ombres, durées, z-index passent par `var(--…)`. Seules exceptions documentées : les
   seuils `@media` / `@container` (voir §6). Épaisseurs : `--border-width-default`, `-selected`,
   `-focused` (tokens ≥ 0.67.0) ou le token de composant. Les `1px` / `2px` encore écrits en dur
   sont à migrer (TODO.md), pas à reproduire.
4. **Priorité : token de composant > token sémantique > primitive.** Si le composant a sa
   famille (`--button-*`, `--side-nav-*`…), l'utiliser ; sinon un sémantique
   (`--text-neutral-boldest-default`, `--border-focused-default`…) ; une primitive (`--cool-grey-950`,
   `--space200`) seulement quand aucun des deux ne couvre le besoin.
5. **Si aucun token ne correspond, demander.** Ne jamais deviner ni créer de token sans
   accord explicite (la création se fait dans `comete-design-tokens`).
6. **Icônes et illustrations : jamais de SVG inline ni d'asset téléchargé depuis Figma.**
   Elles viennent de `@aexae/comete-icons` et `@aexae/comete-illustrations` (§4, §5).
7. **Accessibilité** : les composants interactifs reposent sur `react-aria-components`.
   Ne pas recréer un bouton, menu, select, dialog… à partir de `<div>`.

## 1. Fichiers Figma de référence

| Fichier              | fileKey                  | Contenu                                        |
| -------------------- | ------------------------ | ---------------------------------------------- |
| Comète Design System | `YO9cW75K8aLcM5BbojZAqB` | Composants `❖ …`, variables, exemples de pages |
| Comète Icons Set     | `3rYV3P1VzRh0q22HNhgCZv` | Icônes (frame `1:965`, **ne pas supprimer**)   |

- URL : `figma.com/design/:fileKey/:fileName?node-id=1-2` → `nodeId = "1:2"`.
- Workflow MCP : `create_session` (fileKey) → `get_design_context` (nodeId) →
  `get_screenshot` pour valider visuellement → `get_variable_defs` pour lire les
  variables liées. Charger le skill `/figma-design-to-code` avant `get_design_context`.
- Les **variables Figma** portent les mêmes chemins que les tokens :
  `button/color/selected/background/default` ↔ `--button-color-selected-background-default`,
  `text/neutral/boldest/default` ↔ `--text-neutral-boldest-default`. Conversion : `/` et `.` → `-`,
  préfixe `--`.
- Le REST API Figma (`curl` + `FIGMA_TOKEN` du `.env`) reste possible pour les
  extractions massives (audit de variantes), mais le MCP est la voie par défaut.

## 2. Design tokens

### Où et comment

- **Dépôt source** : `../comete-design-tokens/tokens/` (JSON au format DTCG : `$type`,
  `$value`, `$description`, `$deprecated`).
  - `tokens/base/*/tokens.json` — primitives (couleur, size, spacing, radius, typo,
    shadow, animation, opacity, z-index, control, breakpoints).
  - `tokens/theme/light.json`, `dark.json` — sémantique : `background`, `surface`,
    `text`, `border`, `icon`, `logo`, `blanket`.
  - `tokens/component/<composant>/` — tokens de composant (`button`, `avatar`,
    `avatar-group`, `badge`, `banner`, `blanket`, `card`, `illustration`, `page`, `page-bar`,
    `page-toolbar`, `side-nav`, `bottom-nav`, `quick-actions-menu`, `spinner`,
    `autosave-indicator`, `drawer`, `popover`, `spotlight`). Ils aliasent le sémantique, donc héritent du thème.
- **Transformation** : Style Dictionary 5 (`build.ts`) produit
  - `build/css/comete-tokens.css` — fichier unique : primitives `:root`, sémantique clair
    `[data-theme="light"], :root`, sombre `[data-theme="dark"]` + `prefers-color-scheme: dark`
    (hors `[data-theme="light"]`), composants `[data-theme], :root` (en `var(--…)`), et
    `color-scheme` sur chaque thème. Ne pas lire ce fichier par sélecteur : passer par
    `build/tokens.flat.json` ;
  - `build/omnis/*.omnis.json` — sortie pour Comète SQL (Omnis), couleurs en entier.
- **Consommation** : `import "@aexae/comete-design-tokens/css";` une fois à la racine de
  l'app (fait dans `storybook/.storybook/preview.tsx`). Le DS l'a en `peerDependency`.
- **Descriptions des tokens et des variables Figma** : toute `$description` créée ou modifiée dans
  `../comete-design-tokens`, et toute description de variable Figma, suit la règle de
  `../comete-design-tokens/AGENTS.md` (détail dans son README, section « Descriptions des tokens
  (règle) »). Usage et exemples, jamais de valeur ni d'historique, même texte dans Figma et dans
  le JSON. `tests/descriptions.test.ts` des tokens la vérifie.
- **Garde anti-drift** : `src/tokens/cssTokens.test.ts` échoue si un `var(--x)` du DS
  référence un token inexistant. Les variables privées posées par le TSX s'écrivent
  `--_nom` ; les autres variables runtime doivent être déclarées dans
  `RUNTIME_PROPERTIES` de ce test.

### Familles de noms (CSS)

| Usage               | Pattern                                                                                                                         | Exemples                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fond d'élément      | `--background-<rôle>-<intensité>-<état>`                                                                                        | `--background-neutral-subtle-default`, `--background-comete-primary-bold-hovered`                                                                   |
| Surface (conteneur) | `--surface[-…]`                                                                                                                 | `--surface-default`, `--surface-raise`, `--surface-sunken`, `--surface-overlay`, `--surface-inverted`                                               |
| Texte               | `--text-<rôle>-<niveau>-<état>`                                                                                                 | `--text-neutral-boldest-default`, `--text-neutral-subtle-default`, `--text-critical-bold-default`, `--text-on-dark-surface-neutral-boldest-default` |
| Bordure             | `--border-<rôle>-<niveau>`, `--border-<rôle>-<default\|inverted>`                                                               | `--border-neutral-subtle`, `--border-focused-default`, `--border-critical-bold`                                                                     |
| Icône               | `--icon-<rôle>`, `--icon-neutral-<niveau>` (pas de niveau `default`)                                                            | `--icon-neutral-bold`, `--icon-neutral-subtle`, `--icon-success`, `--icon-on-dark-surface-critical`                                                 |
| Taille              | `--size<échelle>`                                                                                                               | `--size200` = 16 px (échelle ×8 px / 100)                                                                                                           |
| Espacement          | `--space<échelle>`                                                                                                              | `--space050` = 4 px, `--space100` = 8 px, `--space200` = 16 px                                                                                      |
| Rayon               | `--radius<échelle>`, `--radius-round`                                                                                           | `--radius0375` = 6 px                                                                                                                               |
| Contrôles           | `--control-{height,padding-x,radius,icon}-{compact,default,touch}`                                                              | densités 24 / 32 / 48 px                                                                                                                            |
| Typo                | `--font-size-{ui,hero}-*`, `--line-height-{ui,hero}-*`, `--font-weight-*`, `--letter-spacing-*`, `--font-family-{primary,code}` | `--font-size-ui-xs` = 14 px                                                                                                                         |
| Élévation           | `--elevation-{none…xxlarge}`, `--shadow-{key,ambiant}-N`                                                                        |                                                                                                                                                     |
| Animation           | `--duration-{instant,fast,normal,slow,slower}`, `--easing-*`                                                                    |                                                                                                                                                     |
| Superposition       | `--z-index-{base,raised,dropdown,sticky,overlay,modal,popover,toast,tooltip}`                                                   |                                                                                                                                                     |
| Breakpoints         | `--breakpoint-{watch,mobile,tablet,laptop,desktop,tv}` (tokens ≥ 0.49.0)                                                        | 0 / 280 / 600 / 1200 / 1536 / 1920 px, inutilisables dans une condition `@media`                                                                    |

Rôles de couleur : `neutral`, `comete` (bleu interactif Comète), `brand` (couleur du
client, surchargée par `BrandProvider`), `success`, `warning`, `critical`,
`information`, `accent-{purple,teal,turquoise,magenta,blue-grey}`, `day`/`night`.
Intensités : `subtlest` < `subtle` < `bold` < `boldest`. États :
`default` / `hovered` / `pressed`.

> **`comete` vs `brand`** : `comete-*` = éléments interactifs, jamais surchargés ;
> `brand-*` = surfaces d'identité du tenant (Card, Bleed, IconTile, Text). Voir
> `docs/adr/0001-theming-couleur-multi-tenant.md` et `0002-semantique-couleurs-statut.md`.

### Choisir un token : lire TOKENS.md

Pour savoir quel token utiliser, lire
`node_modules/@aexae/comete-design-tokens/build/TOKENS.md` : une table par famille, avec pour
chaque token sa variable CSS, ses valeurs claire et sombre et sa description (rôle, exemples de
composants, texte à poser dessus, cas à éviter). Le même contenu existe en JSON,
`build/tokens.flat.json` (export `@aexae/comete-design-tokens/flat`), pour un outil ou un script.
Chercher par usage (« placeholder », « focus », « carte ») dans les descriptions plutôt que deviner
un nom. Ne jamais utiliser un token de la section « Dépréciés ».

### Retrouver un token depuis une valeur Figma

Préférer `get_variable_defs` (donne directement la variable liée). Si le nœud Figma a une
valeur brute non liée, chercher la valeur hex dans le bloc `:root` clair de
`node_modules/@aexae/comete-design-tokens/build/css/comete-tokens.css`, puis retenir le
token de composant s'il existe, sinon le sémantique (le commentaire `/** … */` de chaque token décrit son usage). Une valeur
non liée dans Figma est un écart à signaler dans `TODO.md`.

## 3. Composants

### Emplacement et anatomie

```
src/components/<Nom>/
├── <Nom>.tsx               # export function <Nom>(props): ReactElement
├── <Nom>.module.css        # 100 % tokens
├── <Nom>.module.css.d.ts   # généré par `pnpm css-types` (typed-css-modules)
├── <Nom>.test.tsx          # Vitest + Testing Library
└── index.ts                # exports publics (composant + types)
```

Puis `export * from "./<Nom>";` dans `src/components/index.ts`. Story dans
`storybook/stories/<Nom>.stories.tsx`.

### Catalogue (≈ 60 composants)

- **Typo** : `Text`, `Heading`, `Hero`, `Code`, `Kbd` (utilitaires dans `src/styles/typography.module.css`)
- **Layout** : `Stack`, `Cluster`, `Grid`, `Bleed`, `Divider`, `Page` (+ PageBar, PageToolbar, PageBody), `ScrollArea`, `Card`
- **Actions** : `Button`, `ButtonGroup`, `ToggleButtonGroup`, `QuickActionsMenu`, `Menu`
- **Saisie** : `Field`, `InputContainer`, `TextField`, `SearchField`, `Select`, `Checkbox`, `Radio`, `Switch`, `DatePicker`, `TimePicker`, `Calendar`, `RangeCalendar`, `WeekCalendar`, `MonthCalendar`, `YearCalendar`, `TimeList`, `WeekPicker`, `MonthPicker`, `YearPicker`
- **Navigation** : `SideNav`, `BottomNav`, `Breadcrumbs`, `Tabs`, `Stepper`
- **Feedback** : `Banner`, `SectionMessage`, `Snackbar`, `Spinner`, `ProgressBar`, `ProgressIndicator`, `Skeleton`, `InformativeState`, `Badge`, `Tag`
- **Overlays** : `Popover`, `Popup`, `ModalDialog`, `Drawer`, `Blanket`, `Spotlight`
- **Données** : `Table`, `List`, `Accordion`, `Avatar`, `AvatarGroup`
- **Médias** : `Icon`, `IconTile`, `Illustration`, `Logo`
- **Utilitaires** : `FocusRing`, `DropIndicator`, `_states/DataStateMessage`

### Description d'un composant (règle)

Règle validée par Axel le 2026-12-13, tirée de la comparaison de 12 design systems (Atlassian,
Material, Carbon, Polaris, GOV.UK, Spectrum, Fluent, Primer, Lightning, Ant, Paste). Elle remplace
la règle du 2026-12-05 (une phrase de 240 caractères), encore suivie par les composants listés dans
`LEGACY` de `src/components/descriptions.test.ts`. Français, apostrophe typographique (’), ni tiret
cadratin ni point-virgule.

**§1, la définition (obligatoire, 140 caractères au plus).** Une phrase, deux si la seconde donne
le comportement qui distingue le composant de ses voisins (effet immédiat, bloque la page,
disparaît seul). Sujet = nom du composant sans article, suivi d'un verbe d'action au présent. Dire
ce que le composant fait pour l'utilisateur, pas comment il est construit : pas de nom de prop, de
valeur ni de token. Ni deux-points ni parenthèse, un exemple s'introduit par « comme ».

**§2, l'orientation (si un voisin peut prêter à confusion, 140 caractères au plus).** Une phrase
par voisin, deux au plus : « Pour <besoin>, utiliser <Composant>. ». Le besoin se formule du côté
de l'utilisateur. Ne citer que des composants du DS ou un élément HTML courant (un lien). Sans
voisin (Divider, Spinner…), pas de §2.

**Mots-clés.** Synonymes français et anglais, noms courants ou d'autres DS, ce qu'un designer
tape dans la recherche d'assets de Figma (« toggle », « modale », « dropdown »). Tag `@keywords`
en fin de JSDoc, séparés par des virgules.

Exemple :

```
Switch active ou désactive un réglage. Le changement s’applique tout de suite, sans validation.

Pour une option validée avec un formulaire, utiliser Checkbox. Pour choisir entre plusieurs
options, utiliser RadioGroup.

@keywords interrupteur, toggle, bascule, on/off, activer, désactiver, réglage
```

| Emplacement                                          | Contenu                                                                 |
| ---------------------------------------------------- | ----------------------------------------------------------------------- |
| JSDoc du composant                                   | §1 et §2 après « Nom — Comète Design System », `@keywords` à la fin     |
| Story, `parameters.docs.description.component`       | §1, ligne vide, §2, puis le reste de la page                            |
| Description du composant `❖` dans Figma              | §1, ligne vide, §2, ligne vide, `Mots-clés : …` (texte de `@keywords`)  |
| En-tête de la page Figma                             | §1 et §2, sans les mots-clés                                            |
| Onglet Guidelines (`DocsTabsPage`, `GuidelinesFlat`) | Le détail : quand l'utiliser, à éviter, bonnes pratiques, accessibilité |

Verbes de départ par famille : actions (déclenche, ouvre, regroupe), saisie (fait saisir, fait
choisir, active ou désactive, coche), feedback (signale, confirme, indique la progression), calques
(affiche … au-dessus de la page, interrompt), mise en page (organise, aligne, sépare), médias et
identité (représente, affiche le logo).

`src/components/descriptions.test.ts` vérifie le JSDoc et la story (Figma n'est pas vérifiable).
Les composants propres à Figma suivent la même règle, sans JSDoc ni story.

### Conventions d'API (calquées sur les propriétés Figma)

- Propriété Figma de variante → prop typée en union de littéraux exportée :
  `<Nom>Appearance`, `<Nom>Color`, `<Nom>Size`, `<Nom>Density`, `<Nom>Props`.
- Vocabulaire commun : `appearance` (`contained | outlined | subtle | link…`),
  `color` (rôles de couleur ci-dessus), `density` (`compact | default | touch`),
  booléens préfixés `is…` (`isDisabled`, `isLoading`, `isSelected`, `isFullWidth`).
- Les icônes se passent **par nom** (`iconBefore="Add"`), pas en `ReactNode`, quand le
  composant résout lui-même la couleur (cas du `Button`).
- Chaque composant accepte `className` et `style` en fin de props.
- Densité héritée : `DensityProvider` / `useDensity()` (`src/contexts/DensityContext.tsx`).
  État désactivé propagé aux icônes : `InputContext`.
- `forwardRef` uniquement quand une ref est nécessaire (cas du `Button`) ; sinon
  `export function`.

```tsx
// Pattern type : Button (src/components/Button/Button.tsx)
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import styles from "./Button.module.css";

export type ButtonAppearance = "contained" | "outlined" | "subtle" | "link" | "link-subtle";
export interface ButtonProps extends Omit<AriaButtonProps, "className" | "style"> {
  /** Visual appearance. @default "contained" */
  appearance?: ButtonAppearance;
  color?: ButtonColor;
  density?: ButtonDensity;
  iconBefore?: IconName;
  className?: string;
  style?: React.CSSProperties;
}
```

### Traduction Figma → JSX

| Figma                                                 | Code                                                                                      |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Auto layout vertical, gap 16                          | `<Stack direction="column" gap="200">` (gap = suffixe du token `--space*`)                |
| Auto layout horizontal qui passe à la ligne           | `<Cluster>`                                                                               |
| Texte « Body/M/Medium »                               | `<Text size="medium" weight="medium">`                                                    |
| Titres                                                | `<Heading size=… as="h2">` (le niveau HTML se choisit selon la page, pas selon la taille) |
| Instance `❖ Button` (variant=contained, color=comete) | `<Button appearance="contained" color="comete">`                                          |
| Icône `Add` outlined 24                               | `<Icon icon="Add" />`                                                                     |
| Illustration                                          | `<Illustration illustration="…" size={256} />`                                            |

Ne créer un `<div>` + CSS Module que pour ce qu'aucun composant de layout ne couvre.

## 4. Icônes (`@aexae/comete-icons`)

- ~440 icônes, **PascalCase** (`Add`, `ArrowBack`, `AttachFileOff`), union `IconName`.
- Générées depuis Figma (`pnpm pipeline` dans `../comete-icons` : `figma:sync` →
  `optimize` SVGO → `generate`). Ne jamais éditer `src/icons/*.tsx` à la main.
- Variantes : `outlined` (défaut) | `filled` | `duotone`. `spacing` : `default`
  (viewBox 24 avec marge) | `none` (viewBox 16 sans marge).
- Couleur : prop `color` (`IconColor` : `default`, `subtle`, `subtlest`, `success`,
  `critical`, `warning`, `information`, `inverted`, `comete`, `brand`, `accent*`,
  `disabled`…) → classe CSS → `--icon-*`. Tracés en `currentColor` ; les accents duotone
  sont mappés dans `scripts/optimize-svg.ts` (`DUOTONE_COLOR_TO_TOKEN`).
- **Dans le DS, utiliser le wrapper** :

```tsx
import { Icon } from "@aexae/comete-design-system";

<Icon icon="Check" color="success" />                           // décorative (aria-hidden)
<Icon icon="Warning" appearance="filled" size={16} aria-label="Attention" />
```

- Nom Figma ↔ nom de code : identiques. Si une icône Figma n'existe pas dans `IconName`,
  ne pas l'inliner : signaler qu'il faut lancer la synchro dans `comete-icons`.

## 5. Illustrations, logos et autres assets

- **Illustrations** (`@aexae/comete-illustrations`) : SVG multicolores (couleurs
  conservées), catégorisées (empty-state, error, onboarding…). Wrapper
  `<Illustration illustration="…" size={128 | 256 | 512} />`.
- **Logos** (`@aexae/comete-logos`) : `<Logo entity=… appearance="brand" format="logo" size={32} />`,
  variantes d'apparence pilotées par les tokens `--logo-comete-*`.
- **Pas de dossier d'images** dans le DS : aucun PNG/JPG/vidéo livré, aucun CDN
  configuré. Si un design contient une photo ou un média, il appartient à l'application
  consommatrice : demander où le stocker plutôt que l'ajouter au DS.
- Ne pas utiliser les URLs `localhost` d'assets renvoyées par le MCP pour des icônes,
  illustrations ou logos : ils existent déjà dans les paquets.
- **Polices** : Noto Sans / Noto Sans Mono, **non embarquées**. Storybook les charge via
  Google Fonts (`storybook/.storybook/preview-head.html`) ; chaque app doit les charger.

## 6. Styles

- **CSS Modules** uniquement (pas de Tailwind, pas de CSS-in-JS). Noms de classes en
  camelCase (`.densityCompact`, `.iconOnly`), scopés `[name]__[local]` au build.
- Ordre dans un module : base → densités/tailles → apparences × couleurs → états.
  Les états prioritaires (`disabled`) sont déclarés **en dernier**. Jamais `!important`.
- États interactifs via les data-attributes React Aria :
  `[data-hovered]`, `[data-pressed]`, `[data-focus-visible]`, `[data-disabled]`,
  `[data-selected]`.
- Focus : `outline: 2px solid var(--border-focused-default)` (ou le token de composant),
  `outline-offset: 2px`.
- Variables CSS locales posées par le TSX : préfixe `--_` (`style={{ "--_x": … }}`).
- Animations : `--duration-*` + `--easing-*`, et un bloc
  `@media (prefers-reduced-motion: reduce)`.
- **Global** : seulement `@aexae/comete-design-tokens/css` et les utilitaires partagés
  `src/styles/typography.module.css`, `src/styles/scrollbar.module.css`.
- **Thème** : `ThemeProvider` pose `data-theme="light|dark"` sur `<html>` ; `useTheme()`.
  `<Theme mode="…">` thème un bloc et transmet son thème aux calques flottants (jamais de
  `data-theme` écrit à la main). Ne jamais écrire de couleur différente par thème dans un
  module, ni de sélecteur `[data-theme]` ou de `prefers-color-scheme` : les tokens
  sémantiques basculent seuls, sur la page comme sur un bloc. `BrandProvider seed="#hex"` surcharge `brand-*` au runtime
  (OKLCH, `src/providers/BrandProvider/`).

### Responsive

- **Toute largeur d'écran ou de conteneur passe par un breakpoint nommé** de `BREAKPOINTS`
  (`src/tokens/breakpoints.ts`, exporté), miroir des tokens `--breakpoint-*` (tokens ≥ 0.49.0) :
  `watch` 0 · `mobile` 280 · `tablet` 600 · `laptop` 1200 · `desktop` 1536 · `tv` 1920 (borne
  basse de chaque plage). Mêmes noms dans Figma (`base/breakpoints`). Jamais de seuil propre à
  un composant.
- **CSS** : un `@media` / `@container` ne lit pas `var()`. On y écrit la valeur du
  breakpoint (« à partir de » : `min-width: <bp>px`) ou la valeur moins 1 (« sous » :
  `max-width: <bp - 1>px`). `breakpoints.test.ts` fait échouer la CI pour toute autre
  largeur dans `src/**/*.css` et `storybook/stories/*.css`.
- **JS / TS** : `BREAKPOINTS.tablet`, `breakpointUp("tablet")`, `breakpointDown("tablet")`
  (chaînes de media query pour `window.matchMedia`). Jamais de nombre en dur.
- **Commentaires et docs** : citer le nom (`BREAKPOINTS.tablet`, « sous `tablet` »), pas la
  valeur. Dans les textes de stories affichés, interpoler `${BREAKPOINTS.tablet}`.
- Règles de navigation (décidées par l'application, pas par le DS) : application
  `BottomNav` sous `tablet`, `SideNav` dès `tablet` ; web `Drawer` sous `laptop`, `SideNav`
  persistante dès `laptop`.
- Icône de navigation : elle dit ce que fait la nav, **se réduire** ou **disparaître**. Règle
  d'Axel du 2026-12-22.
  - **La nav se réduit et s'agrandit** (SideNav persistante, déployée ⇄ rail, web dès `laptop`,
    application dès `tablet`) : `LeftPanelOpen` pour l'agrandir, `LeftPanelClose` pour la réduire.
    Jamais `Menu` : la nav reste à l'écran, elle change seulement de largeur.
  - **La nav apparaît et disparaît** (nav en `Drawer`, web sous `laptop`, tablette et mobile) :
    le déclencheur dans la `Page.Bar` est `Menu` (hamburger), parce que la nav s'ouvre par-dessus
    le contenu. Jamais `LeftPanelOpen` ni `LeftPanelClose`. Dans le `Drawer`, l'en-tête ne porte
    pas de bouton de fermeture (`showToggle={false}`) : on referme par le voile, Échap, ou en
    choisissant une rubrique. `SideNav.Header onClose` ajoute un bouton `Close`, cas particulier
    à ne fournir que s'il est réellement voulu.
  - **Application sous `tablet`** : pas de déclencheur, la `BottomNav` reste toujours affichée.
- `Page.Bar` compact et `Button collapseLabel` : sous `tablet` (container `page`).
- Largeur de contenu : `Page contentWidth` (`full` par défaut, `wide` calé sur `laptop`, `medium`,
  `narrow`), jamais de `max-width` posé à la main sur une section. Variante `contentWidth` de `❖ Page`.
- `Table hideBelow` : `"tablet"` ou `"laptop"` (container de la table).
- Mobile first : `Grid` (`columns={{ mobile, tablet, laptop }}`) passe en `tablet` dès
  `tablet`, en `laptop` dès `laptop`.
- `desktop` et `tv` n'ont pas encore d'usage dans le DS. `tv` vise démos et présentations ;
  un moniteur de bureau en 1920 l'atteint aussi.
- Adaptation tactile : `density="touch"` (48 px) ou `pointer: coarse`, jamais une largeur.
- Les viewports Storybook (375, 768, 1440) sont des **tailles d'appareils** pour tester,
  pas des seuils.

```css
/* Pattern type (extrait de Button.module.css) */
.densityDefault {
  --button-icon-size: var(--button-size-default-icon);
  min-height: var(--button-size-default-height);
  padding: var(--button-spacing-default-padding-y) var(--button-spacing-default-padding-x);
  border-radius: var(--button-radius-default);
  font-size: var(--font-size-ui-xs);
  line-height: var(--line-height-ui-s);
}
.button[data-focus-visible] {
  outline: 2px solid var(--button-color-focus-border);
  outline-offset: 2px;
}
.button[data-disabled] {
  cursor: not-allowed;
  opacity: var(--button-opacity-disabled);
}
```

## 7. Stack technique et structure

- React 18/19, TypeScript 6 strict (`noUncheckedIndexedAccess`), `react-aria-components`.
- Build : `pnpm build` = `typed-css-modules` → **Vite** (mode lib, ESM,
  `preserveModules`, CSS injecté par `vite-plugin-lib-inject-css`, bannière
  `"use client"`) → `scripts/plainify-css.mjs` → **tsup `--dts-only`** (types bundlés)
  → `scripts/smoke-dist.mjs`.
- Tests : Vitest + jsdom + Testing Library (`src/**/*.test.tsx`) ; stories testées par
  `@storybook/addon-vitest` (navigateur Playwright).
- Lint : ESLint (zéro warning, `jsx-a11y`), Prettier (bloquant en CI).
- Storybook 10 (`storybook/`, workspace séparé) : addons `docs`, `designs` (lien Figma
  par story via `parameters.design`), `a11y`, `vitest`, `mcp`.
- Publication : GitHub Packages (`@aexae/*`), registre dans `.npmrc`.

```
comete-design-system/
├── src/
│   ├── components/   # un dossier par composant
│   ├── contexts/     # DensityContext, InputContext
│   ├── hooks/        # useTheme, useHoverIntent, useSlidingIndicator, useTableSelection
│   ├── providers/    # ThemeProvider, BrandProvider
│   ├── styles/       # typography, scrollbar (CSS Modules partagés)
│   ├── tokens/       # BREAKPOINTS + gardes anti-drift
│   └── index.ts      # exports : ".", "./components", "./providers", "./hooks"
├── storybook/        # stories/ + .storybook/
└── docs/adr/         # décisions d'architecture
Dépôts voisins : ../comete-design-tokens, ../comete-icons, ../comete-illustrations, ../comete-logos
```

### Statut d'une page de composant (règle)

Règle d'Axel du 2026-12-16. Une page `❖ Nom` prend un `✅` en fin de nom, et sa frame
`Components` le statut Dev Mode « Ready for dev », quand les quatre conditions sont réunies :

1. le composant a sa famille de tokens dédiés (`tokens/component/<nom>/` dans
   `comete-design-tokens`), chaque token existant en variable Figma ;
2. le composant existe dans le code et lit ses tokens ;
3. le `❖` Figma lie ses variables de famille, sans variable `DEPRECATED-*`, et aucun écart Figma ↔
   code n'est ouvert dans `TODO.md` ;
4. sa page Storybook a l'onglet « Utilisation » (critère ajouté par Axel le 2026-12-19) : un fichier
   `storybook/stories/usage/<Nom>.usage.tsx` passé à `DocsTabsPage` par
   `usage={<UsageExamples source={…} examples={…} />}`. Le fichier commence par l'import, puis
   donne deux à cinq exemples courants, chacun en `export function` précédée d'un JSDoc (titre sur
   la première ligne, description ensuite). Les exemples sont du vrai code, compilé et lu par
   ESLint, à écrire comme une application l'écrirait : `@aexae/comete-design-system`, aucune
   valeur en dur, aucune prop dépréciée.

Sans tokens dédiés, ni `✅` ni « Ready for dev ». Le statut Dev Mode ne se pose pas par l'API
(`devStatus` en lecture seule pour le MCP) : il se change à la main dans Figma.

## 8. Checklist d'une intégration Figma

1. `get_screenshot` + `get_design_context` du nœud ; `get_variable_defs` pour les tokens.
2. Lister les instances `❖` → composants existants ; lister les écarts (props absentes).
3. Si un composant manque : suivre « Processus de création d'un composant » de
   `CLAUDE.md` (branche, fichiers, tests, story avec `parameters.design`).
4. Mapper chaque valeur à un token ; demander pour toute valeur sans token.
5. Vérifier light **et** dark dans Storybook, ainsi que les densités et le clavier.
6. `pnpm format && pnpm build && pnpm test && pnpm lint && pnpm format:check`, puis
   `cd storybook && pnpm lint && npx tsc --noEmit`.
7. Toute description de token ou de variable Figma écrite suit `../comete-design-tokens/AGENTS.md`.
8. Consigner les écarts Figma ↔ code dans `TODO.md`, les arbitrages dans `DECISIONS.md`,
   et mettre à jour `CHANGELOG.md` (`[Unreleased]`).
