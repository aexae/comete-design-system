# Décisions — comete-design-system

> Journal des décisions (date, décision, contexte / raison).

## 2026-12-19 : IconTile, famille icon-tile (tokens 0.104.0, alpha.294)

- **Décision** (Axel, 2026-12-19) : famille `icon-tile.*` de 34 tokens, liée dans Figma et lue par le code.
- **Taille d’icône** 16, 20, 24 et 28 px, dans Figma comme dans le code (icône sans marge). Figma
  posait 14, 18, 24 et 26 px avec marge, sans variable, et le code 16, 20, 24 et 24.
- **Taille par défaut `small`** dans le code et dans Figma (variante en haut à gauche de la grille,
  colonnes small, xsmall, medium, large).
- La taille et la couleur de l’icône passent par le module CSS (`.iconTile svg`), plus par les props
  de Icon.
- Le test de BrandProvider ne retient plus que les tokens `brand` de thème : les tokens de
  composant qui aliasent `brand` (`--icon-tile-color-brand-*`) suivent seuls.

## 2026-12-19 : DropIndicator masqué aux lecteurs d’écran (alpha.291)

- **Décision** : `aria-hidden="true"` remplace `role="separator"` sur DropIndicator, validé par Axel.
- **Raison** : l’indicateur est temporaire et purement visuel. En separator, il était annoncé comme
  une séparation fixe du contenu. Le déplacement s’annonce depuis la liste (région live ou
  annonces de React Aria), pas depuis le trait.

## 2026-12-19 : DropIndicator prêt pour le dev (tokens 0.103.0, alpha.290)

- **Décision** (Axel) : famille `drop-indicator` (couleur, épaisseur, pastille, triangle). La couleur
  aliase `border.selected.default`, celle du code, et non `border.focused.default` (focus clavier)
  que Figma lisait par une variable `DEPRECATED`.
- **Figma suit le code** (Axel) : le ❖ passe de `device` (pointeur de démonstration souris ou doigt)
  à `orientation` × `appearance` × `side`, 12 variantes. Le pointeur reste dans les exemples prêts à
  l'emploi.

## 2026-12-19 : exemples d’ombre restaurés, textes du fichier des icônes en Noto Sans

- **Décision** : dans ◆ Variables, les cellules d’exemple des tableaux « Key shadows » et « Ambiant
  shadows » reprennent l’ombre de leur token (valeurs de `shadow-key/*` et `shadow-ambiant/*`) sur
  un carré `background/field/default`, comme le tableau d’élévation. Les ombres restent sans
  liaison : ces tokens sont des chaînes.
- **Décision** : les textes du fichier Comète Icons passent sur les styles du DS (libellés de la
  grille en `Headings/XXS/Semibold`, `Body/*` vers `Text/*`, `UI/*` vers `Headings/*`). Les textes
  sans style prennent Noto Sans lié à `font-family/primary`.
- **Contexte** : demande d’Axel. Les anciens styles de ce fichier étaient en Poppins.

## 2026-12-19 : Noto Sans partout dans Figma, ombres de marque retirées

- **Décision** : tous les textes du fichier Figma du DS passent de Poppins à Noto Sans, liés à
  `font-family/primary`. La variable `DEPRECATED-typography/font-family-poppins` est supprimée.
- **Décision** : les cinq variables `DEPRECATED-brand/surface-*` sont supprimées. Les ombres
  d’exemple de ◆ Variables (tableaux « Key shadows » et « Ambiant shadows ») gardent leur couleur
  sans liaison. Charts/HorzBars (« Composants à migrer ») prend le style `elevation/elevation-1`,
  de même valeur.
- **Contexte** : demande d’Axel. Poppins venait d’une ancienne variable de police. Une couleur
  d’ombre ne peut pas être liée aux tokens `shadow-key/*` et `shadow-ambiant/*`, qui sont des
  chaînes : le style d’élévation reste la seule source pour une ombre réelle.

## 2026-12-19 : Divider subtle plus marqué (tokens 0.101.0, alpha.287)

- **Décision** (Axel, fait d'abord dans Figma) : `divider.color.subtle` aliase
  `border.neutral.subtle` au lieu de `border.neutral.subtlest`. La story Vertical semblait vide : le
  trait était bien rendu (1 × 60 px) mais presque invisible sur fond blanc.

## 2026-12-19 : Card, incohérences et faiblesses de l'audit traitées (alpha.286, tokens 0.100.0)

- **Demande** (Axel, après le rapport d'audit du 2026-12-18) : « traite tout sauf Limitations face
  au marché, sans exception ».
- **Décision** (Axel) : la carte `outlined` reçoit une surface opaque (`surface.default`).
- **Choix de Claude, à valider par Axel** :
  - Un seul signal de survol et d'appui pour les quatre apparences : le fond. `outlined` ne réagit
    plus par l'ombre, invisible en sombre et sans retour à l'appui.
  - `raised` refuse `color` au niveau du type, au lieu de l'ignorer.
  - Carte lien ou bouton : l'action est un `a` ou un `button` posé sur la carte, à côté du contenu
    et non autour (motif du lien étendu, DSFR et Primer). Les titres gardent leur sémantique, le nom
    accessible est le premier titre, une action secondaire devient possible. Contrepartie : le texte
    n'est plus sélectionnable à la souris.
  - Carte désactivée : `role="group"` et `aria-disabled`, activations bloquées en phase de capture.
    `inert` écarté : il retire le contenu aux lecteurs d'écran.
  - Sélection : case ou bouton radio visible dans le coin (`CardGroup selectionIndicator`, `corner`
    par défaut), contour de sélection à 5,34:1, contour dans la couleur du texte sur une carte `bold`.
  - Carte `bold` : la hiérarchie par couleur est abandonnée (aucun niveau plus discret ne tient
    4,5:1 sur ces fonds), les contrôles posés dessus sont `contained`. Le conseil « contrôles
    `inverted` » est retiré : `inverted` suit le thème de la page, pas la carte.
  - Carte `subtle` : contour discret `border.<rôle>.subtle`, plutôt qu'un fond neutre plus foncé qui
    faisait tomber le texte secondaire sous 4,5:1 au survol.
  - Couleur et sens : la couleur d'une carte classe un contenu, un message de statut relève de
    SectionMessage. Les douze couleurs sont conservées.
  - Nommage : le camelCase (`accentPurple`) est la règle, suivie par sept composants. C'est Button
    qui s'aligne, l'écriture kebab-case reste acceptée et dépréciée.
  - Anneau de focus en `outline` CSS, qui suit `--card-radius`, à la place de `FocusRing` et de ses
    rayons recopiés. Libellés `dragLabel` et `loadingLabel`, prop `skeleton`.

## 2026-12-18 : ❖ Card, stickers remplacés par six exemples métier

- **Demande** (Axel) : remplacer les stickers de la page `❖ Card` par des exemples plus variés,
  créatifs et courants dans les applications du marché.
- **Décision** (proposée par Claude, à valider par Axel) : six cartes, une par usage répandu et par
  apparence. Indicateur (`raised`), profil (`outlined`), offre tarifaire (`bold brand`), vacation de
  planning (`raised`), demande à traiter (`subtle warning`), document (`outlined`). Textes français
  tirés du métier de Comète plutôt que du lorem ipsum.
- **Construction** : six variantes ajoutées à `_Slot content / Card content (demo)` (`kpi`,
  `profile`, `plan`, `shift`, `request`, `document`), branchées dans le slot de `❖ Card`. Uniquement
  des instances du DS, des styles de texte et des variables liées. Les variantes `media` et `form`
  sont conservées, le jeu passe à la ligne pour garder sa largeur.
- Conteneurs clair et sombre des stickers passés en retour à la ligne, largeur de la frame inchangée.

## 2026-12-19 : variables d’autres bibliothèques Comète marquées DEPRECATED dans Figma

- **Décision** : dans le fichier Figma du DS, toute liaison à une variable d’une autre bibliothèque
  Comète (ou à une variable supprimée) passe par une variable `DEPRECATED-*` de la collection
  `DEPRECATED-components` (non publiée). Ces variables disparaissent au fur et à mesure que les
  composants reçoivent leurs tokens.
- **Contexte** : demande d’Axel après la reliaison des variables Atlassian. Environ 1 250 liaisons
  reliées, sur les composants, les frames et les surcharges d’instances. Seules restent six
  liaisons dans des icônes qui viennent de la bibliothèque Comète Icons.
- **Valeurs** : chaque variable `DEPRECATED-*` est un alias de la variable Comète de même valeur
  (`size400`, `space150`, `radius-round`, `font-weight/medium`, `text/neutral/boldest/default`,
  `border/critical/bold`, `surface/default`…), pour garder le thème clair et sombre. Trois choix
  approchés : `background-elevation` → `surface/raise/default`, `foreground-info` →
  `text/comete/primary/bold/default`, `border-neutral-faded` → `border/neutral/subtle`. Sans
  équivalent, valeur brute : la police Poppins et les surfaces de marque `surface-1` à `-5`
  (remplacées le jour même, voir « Noto Sans partout dans Figma »).
- **Icônes** : `icon/neutral/bold` du fichier Comète Icons est bien la variable du DS (même clé),
  aucune action.

## 2026-12-18 : Kbd, touche clavier (tokens 0.98.0, alpha.285)

- **Décision** (Axel, aspect validé dans Figma, puis « oui » pour le code) : composant Kbd, élément
  `kbd` non cliquable, une touche par Kbd et le + en texte entre deux touches.
- **Taille par prop `size`** (s, m, l) et non héritée du texte voisin comme Code : la touche est un
  cran plus petite que le texte, et ce rapport n'a pas de token. Le suivre tout seul demanderait
  une valeur en dur (`0.85em` par exemple), interdite.
- Famille `kbd.*` (10 tokens) liée dans Figma, relief par `kbd.border-width.bottom`.

## 2026-12-18 : Code cliquable, taille du texte voisin (tokens 0.96.0, alpha.281)

- **Décision** (Axel, arbitrage du 2026-12-18) : famille de tokens `code`. Code reprend la taille du
  texte qui l'entoure (Figma : variante `size` s, m, l calée sur Body S, M, L). Un identifiant long
  peut passer à la ligne. Fond au repos inchangé, discret sur blanc : la police mono signale le code.
- **Code cliquable** : avec `onPress`, Code est un bouton (états survol, clic, focus, désactivé), pour
  insérer une rubrique dans une formule ou copier une valeur. `isSelected` marque le fragment actif
  sur la famille `selected` (`background.selected.subtle`, `text.selected`), comme List et Calendar,
  annoncé par `aria-pressed`.
- Le bouton contient l'élément `code` pour garder la sémantique du fragment.

## 2026-12-18 : Divider, famille de tokens et alignement Figma (alpha.280)

- **Décision** (Axel) : famille `divider.*` créée (tokens 0.97.0) pour que la page ❖ Divider puisse
  passer « Ready for dev ».
- **Décision** (Axel, le code fait foi) : deux apparences, `subtle` par défaut et `bold`. Le ❖ Divider
  Figma prend les propriétés `orientation` (au lieu de `state`) et `appearance`. Ses instances passent
  en `subtle`, comme le code par défaut (elles affichaient le trait `bold`).
- Un Divider vertical s’étire sur la hauteur de son conteneur (`align-self: stretch`) : sans hauteur
  explicite, il restait invisible dans un conteneur aligné au centre. Aucun usage vertical dans le DS.

## 2026-12-18 : variables Atlassian du fichier Figma reliées aux variables Comète

- **Décision** (Axel) : toutes les variables de la bibliothèque Atlassian liées dans le fichier du
  DS sont reliées à leur équivalent Comète. Espacements `space/*` vers `base/spacing` (mêmes
  valeurs). Couleurs : `color/border/default` vers `border/neutral/subtle`, `color/text/subtlest`
  vers `text/neutral/subtlest/default`, `color/text/default` vers `text/neutral/boldest/default`,
  `color/icon/default` vers `icon/neutral/bold`, `color/border/accent/purple` vers
  `border/accent/purple/bold`, `color/border/focused` vers `border/focused/default`,
  `color/background/neutral/bold/default` vers `surface/inverted`,
  `color/background/neutral/default` vers `background/neutral/subtlest/default`,
  `color/background/input/default` vers `background/field/default`,
  `elevation/surface/sunken/default` vers `surface/sunken`, accents subtlest purple, yellow et lime
  vers `background/accent/purple/subtlest/default`, `background/warning/subtlest/default` et
  `background/success/subtlest/default`. La copie importée de `icon/neutral/bold` est remplacée par
  la variable locale.
- **Raison** : mêmes motifs que le fond des sections (tokens et mode sombre Comète, aucune
  dépendance externe, syntaxe de code `var(--…)` à l'inspection). 11 462 liaisons reliées, aucune
  erreur. Les instances suivent leurs composants, seules les surcharges ont été reprises une à une.
  Ce qui reste est listé dans TODO.md.

## 2026-12-18 : fond des sections de page Figma sur surface/default

- **Décision** (Axel) : les sections des pages Figma (Guidance, Parts, Components, Stickers, du
  gabarit ❖ _Template et de toutes les pages qui en sont issues) prennent `surface/default` de la
  collection `semantics`, et non plus `elevation/surface/default` de la bibliothèque Atlassian.
- **Raison** : la variable Atlassian ne suit ni les tokens Comète ni leur mode sombre, crée une
  dépendance externe et donne `token('elevation.surface')` à l'inspection au lieu de
  `var(--surface-default)`. 252 liaisons reliées sur 71 pages, aucune dans une instance. Les autres
  variables Atlassian restantes sont listées dans TODO.md.

## 2026-12-18 : Publication, jeton commun à setup-node et pnpm (alpha.278)

- **Décision** : `NODE_AUTH_TOKEN` et `NPM_AUTH_TOKEN` posés au niveau du job `Publish`, tous deux
  sur `GITHUB_TOKEN`. setup-node (`registry-url`) écrit sa propre ligne de jeton, que pnpm 12.29
  retient avant la nôtre.
- alpha.274 à alpha.277 ne sont pas republiées : un run de tag utilise le workflow du commit tagué.
  alpha.278 les remplace.

## 2026-12-18 : Checkbox, refonte (tokens 0.95.0, alpha.277)

- **Décision** (Axel, validation Figma puis « passe au code ») : famille de tokens `checkbox`. Case
  cochée sur `background.selected.bold`, contour non coché sur `icon.neutral.subtle` (hover `bold`,
  pressé `boldest`), halo rond, densité touch 48 px pour une case de 20 px.
- **Erreur** : case pleine en `critical/bold` (préférence d'Axel sur `boldest`), coche
  `icon.on-dark-surface`. Limite consignée : 2,75:1 sur une surface de calque sombre.
- **Règle des indicateurs** : la règle « Radio et Checkbox en `information-bold` » est remplacée
  pour Checkbox par la famille `selected`. Radio reste à aligner (TODO).
- **Une seule case dans le DS** : `CheckboxIndicator` (interne) sert à Checkbox et au Menu en
  sélection multiple.
- **Accessibilité** : description et erreur hors du `<label>`, reliées par `aria-describedby`.
  `label` accepte un `ReactNode` pour un lien vers des conditions.

## 2026-12-18 : Calendar, structure Figma alignée sur le code (alpha.279)

- **Décision** (Axel) : les parts Figma du Calendar prennent les noms du code (`<WeekdayHeader>`,
  `<DateRow>`, `<WeekRow>`, `<MonthRow>`, `<YearRow>`, `<MonthGrid>`, `<YearGrid>`,
  `<CalendarCell>` partout, `panel1` et `panel2`). Les variantes regroupent en-tête des jours et
  lignes dans un cadre `<DateGrid>` ou `<WeekGrid>`, comme la grille du code : `calendar/spacing/gap`
  se lie alors à l'écart entre `<MainHeader>` et la grille. Le DOM n'est pas reproduit au détail près
  (balises de tableau, éléments masqués), seuls les noms et l'imbrication visibles en Dev Mode.
- **Décision** (Axel) : les stories des variantes du Calendar et de TimeList passent sous
  `Components/Calendar`, comme la page Figma. Les sélecteurs restent au premier niveau, comme leurs
  pages Figma.

## 2026-12-18 : Calendar prêt pour le développement, derniers écarts (alpha.276)

- **TimeList** (Axel) : Figma refait la liste horaire avec ❖ List. Le code suit : rendu d'un élément
  de `List`, famille `calendar.time.option.*` supprimée (tokens 0.94.0, option « Nettoyer »), retrait
  de la liste en `calendar.time.spacing.padding-x/-y`. Hauteur plafonnée à 240 px comme le code.
- **Colonne des semaines** (Axel) : « SEM. » dans le code et dans Figma, à la place de `S` et `WEEK`.
- **Grille des années** (Axel) : paginée par 20 comme le code. Figma retire l'ascenseur, aligne les
  pages sur le code (2020–2039) et le titre n'a plus de flèche, il n'est pas cliquable.
- Figma complété sans arbitrage : `panels=2` pour ❖ WeekCalendar et ❖ YearCalendar, chevrons des
  doubles grilles comme le code (pas de « suivant » à gauche ni de « précédent » à droite),
  propriété `density` sur `<CalendarCell>` et les cinq sets (touch = `calendar/cell/size/touch`),
  ❖ FocusRing relié aux rayons `radius*` au lieu des `DEPRECATED-focus-ring/radius/*`.

## 2026-12-18 : Calendar, numéro clair sur la pastille du jour choisi (alpha.275)

- **Décision** (Axel, option C de la frame de démonstration Figma) : pastille
  `--calendar-today-color-indicator-selected` (bleu Comète, identique dans les deux thèmes) et
  numéro `--calendar-today-color-text-selected` (blanc fixe). 5,3:1 dans les deux thèmes.
- Option écartée : `icon.selected` en pastille (4,0:1 en clair, pastille presque invisible en
  sombre, token d'icône utilisé en fond).

## 2026-12-18 : SideNav, BottomNav, PageBar, PageToolbar alignées sur le code dans Figma

- **Décision** (Axel) : retirer dans Figma les valeurs non liées sans équivalent en code (padding 6
  du contenu et 8 de la SideNav, rayons des logos et des conteneurs, gaps du pied et de l'en-tête,
  arrondis et effet glass des items de BottomNav, `maxWidth` 402), et lier celles qui ont un token.
- **Décision** (Axel) : le rail utilise un token de la famille side-nav. Le bouton de bascule est un
  `Button` du DS : `--side-nav-size-header-toggle` (tokens 0.99.0) aliase `control.height.default`.
- **Décision** (Axel) : recherche de la PageToolbar à 120 px minimum (`page-toolbar.size.search.min-width`).
- **Décision** : `--sidenav-section-heading-*` renommées `--side-nav-section-heading-font-size` et
  `-line-height` (préfixe de famille avec tiret, comme les tokens). Changement cassant, alpha.282.
- ButtonGroup de PageBar et PageToolbar sans retour à la ligne dans Figma : le code ne passe jamais
  les actions sur une seconde rangée (`flex-wrap: nowrap`).

## 2026-12-18 : pas de Code Connect

- **Décision** (Axel) : pas de Code Connect, ni pour les composants du DS ni pour les icônes,
  illustrations et logos. Le plan Figma n'est ni Organization ni Enterprise, Code Connect n'est
  donc pas disponible.
- Le lien entre Figma et le code passe par la code syntax `WEB` des variables (tokens), les
  descriptions des composants `❖` et `parameters.design` des stories.

## 2026-12-18 : Calendar, jour courant en pastille (alpha.274)

- **Décision** (Axel, Figma fait foi) : pastille ronde derrière le numéro du jour courant, en graisse
  normale, retrait de `--space025` comme dans `<CalendarCell>`. Sa teinte suit l'état de la cellule
  (tokens `calendar.today.color.indicator`, `-selected`, `-range`, créés avec son accord).
- La semaine en cours prend la même pastille sur son numéro, sans fond de ligne ni barre, comme la
  variante `state=current` de `<Week>`.
- Écart d'accessibilité signalé, design appliqué tel quel : en sombre, la date du jour choisie a
  un contraste de 2,7:1 sur sa pastille (TODO).

## 2026-12-16 : ✅ et « Ready for dev » réservés aux composants à tokens dédiés

- **Décision** (Axel) : une page `❖` porte un `✅` et sa frame `Components` le statut « Ready for
  dev » seulement si le composant a ses tokens dédiés et que code et Figma sont en phase. Critères
  vérifiables dans `docs/figma-mcp-rules.md` §3 « Statut d'une page de composant ».
- **Audit du jour** : 19 familles de tokens de composant, toutes présentes en variables Figma (seules
  `popover.elevation` et `quick-actions-menu.item.elevation` sont des styles d'effet).
  - `✅` retiré de ❖ ButtonGroup (pas de tokens dédiés) et de ❖ AutosaveIndicator (aucun
    composant React, variables `DEPRECATED-tag/*` dans le `❖`).
  - `✅` ajouté à ❖ Spinner (déjà en Ready for dev) et ❖ Spotlight (aligné en alpha.262).
  - ❖ Avatar : les 532 focus rings passent de `DEPRECATED-focus-ring/radius/round` à
    `radius-round`, plus aucune variable dépréciée dans le composant.
- **Non marqués malgré leurs tokens** : ❖ Drawer (mode inline et pile absents de la page), ❖ Page
  et ❖ PageToolbar (champ de recherche imbriqué sur `DEPRECATED-text-field/*`, écarts du
  2026-11-20 dans le TODO des tokens). Illustration et QuickActionsMenu n'ont pas de page `❖`.

## 2026-12-17 : passage à pnpm 12.29.0

- **Jeton GitHub Packages hors du dépôt** : pnpm 12 n'expand plus les variables d'environnement
  dans les identifiants d'un `.npmrc` de dépôt (la ligne est ignorée, l'installation échoue en
  401). Le `.npmrc` du dépôt ne garde que le registre `@aexae`. Le jeton va dans le `.npmrc`
  utilisateur (`//npm.pkg.github.com/:_authToken=${NPM_AUTH_TOKEN}`), et la CI l'y écrit dans une
  étape dédiée avant chaque installation.
- **Storybook dépend du DS en `workspace:*`** au lieu de `file:..` : pnpm 12 ne sait pas écrire
  l'entrée `file:..` dans le lockfile (« Empty path after `file:` scheme »). Storybook importe déjà
  le DS par alias vers `src/`, la dépendance ne sert qu'à tirer ses dépendances. Le lien remplace
  la copie, ce qui supprime aussi les copies périmées après une modification du DS.
- **Lockfile régénéré** : l'ancien étant illisible par pnpm 12, les versions ont été résolues à
  nouveau dans les plages déclarées (`react-aria-components` 1.23.0, Storybook 10.6.10, Vite
  8.4.4…). Build, tests unitaires et tests de stories verts.

## 2026-12-17 : QuickActionsMenu sans page Figma, page ❖ Illustration

- **QuickActionsMenu** (Axel) : sous-composant, utilisé seulement par le bouton d'action de la
  BottomNav. Il garde ses tokens `quick-actions-menu.*` mais n'a pas de page `❖` ni de ✅ propre :
  il suit la page ❖ BottomNav.
- **Illustration** : page ❖ Illustration créée, composant `❖ Illustration` en `size` 128 / 256 / 512
  avec l'illustration en propriété d'échange (27 illustrations de la bibliothèque Icons Set). Pas de ✅
  tant que les illustrations statiques ne lisent pas les tokens `illustration.*`.

## 2026-12-17 : Calendar divisé par granularité (alpha.273)

- **Décision** (Axel, option « par granularité ») : `Calendar` (jour), `RangeCalendar` (période
  de jours), `WeekCalendar`, `MonthCalendar`, `YearCalendar`, chacun dans son dossier. Mois et
  année gardent une prop `selectionMode` (`single` | `range`), la semaine `week` | `period`. Les
  grilles partagées restent internes dans `Calendar/` (`DateGrids`, `WeekGrid`, `MonthGrid`,
  `YearGrid`, `calendarCommon`).
- **`panels` et non `visibleMonths`** : proposé `visibleMonths` à Axel, mais pour `MonthCalendar`
  et `YearCalendar` les deux grilles sont deux années ou deux pages de vingt ans. Un seul nom pour
  les cinq composants, `panels={2}`.
- **L'heure sort du Calendar** : `TimeList`, son propre composant. Il lit encore les tokens
  `calendar.time.*`, à déplacer avec les tokens de Select (Axel : la liste horaire sera traitée
  avec Select).
- **Descriptions** au format du 2026-12-13 pour les six composants, `Calendar` sort de `LEGACY`.

## 2026-12-17 : Calendar, recommandations retenues (alpha.272)

- **Décision** (Axel, sur le rapport Calendar) :
  - densité touch : cellules, lignes de semaine et flèches à 48 px (`calendar.cell.size.touch`),
    prop `density` ou `DensityProvider`. `compact` reste en `default`, une cible de 24 px étant
    trop petite pour une date ;
  - date, mois, année ou semaine choisie en fond plein, comme Material, Atlassian, Spectrum ;
  - jour courant marqué d'un contour neutre, plus de la couleur de la sélection ;
  - dates du mois en `text.neutral.boldest`, les dates hors du mois restent en `subtlest` (elles
    y étaient déjà, l'écart venait de la teinte des dates du mois) ;
  - noms des jours abrégés comme dans Figma (`LUN MAR…`), Figma fait foi ;
  - titre du mois suivi d'`ArrowDropDown`, qui signale qu'il ouvre le niveau supérieur ;
  - sélecteur de semaine : une seule ligne dans l'ordre de tabulation (flèches, Début, Fin, Page
    précédente et suivante), `aria-selected` et `aria-disabled` sur les lignes, noms accessibles en
    toutes lettres (« Semaine 16, du 13 avril 2026 au 19 avril 2026 »). Pas de reconstruction sur
    la grille de React Aria : elle ne sait pas sélectionner une ligne ni porter la colonne des
    numéros de semaine ;
  - découpage par granularité (Calendar, RangeCalendar, WeekCalendar, MonthCalendar,
    YearCalendar), l'heure sort du Calendar : PR suivante.
- **Liste horaire** : reconstruite sur la `ListBox` de React Aria. La story imposait une valeur
  sans la mettre à jour, d'où la sélection inerte. Ascenseur toujours visible. Le reste de la liste
  attend les tokens de Select (Axel).

## 2026-12-17 : ButtonGroup en colonne, action principale en haut (alpha.271)

- **Décision** (Axel, Figma fait foi) : empilés, les boutons mettent l'action principale en haut,
  comme dans les prototypes MCE et On Time. Variantes `layout=column` de ❖ ButtonGroup et pied
  `bottom` du Drawer déjà dans cet ordre dans Figma.
- **Code** : les boutons s'écrivent une seule fois, action principale en dernier comme en rangée.
  En `column`, `ButtonGroup` inverse ses enfants. L'ordre du DOM suit celui de l'écran, donc la
  tabulation part aussi de l'action principale. Un `column-reverse` en CSS aurait donné un ordre de
  tabulation inverse de l'ordre visuel (WCAG 2.4.3), d'où l'inversion en React.
- **Limite** : un fragment compte pour un seul enfant, ses boutons ne sont pas inversés entre eux.

## 2026-12-17 : Calendar sur ses tokens dédiés (alpha.270)

- **Décision** (Axel, « créé ses tokens ») : famille `calendar.*` (tokens 0.88.0), arbitrages détaillés
  dans `comete-design-tokens/DECISIONS.md`. La sélection passe sur la famille `selected`, comme
  Figma. Les noms des jours restent en `subtlest` (code) et la cellule choisie sans bordure (code),
  Figma est aligné sur ces deux points.
- **Navigation** : les flèches du double calendrier passent sur `Button` icône seule, comme le
  calendrier simple.

## 2026-12-17 : ButtonGroup sur son token, pied de Drawer en ButtonGroup (alpha.269)

- **Décision** (Axel) : un token `button-group.spacing.gap` (tokens 0.87.0) standardise l'écart
  entre des boutons, pour qu'aucun développeur n'improvise. `ButtonGroup` le lit.
- **Pied du Drawer** : il ne recréait l'écart que parce qu'il précédait `ButtonGroup`. Les actions s'y
  posent désormais dans un `ButtonGroup` (Figma : instance `❖ ButtonGroup` dans `Figma parts /
Drawer`, en colonne et en densité touch pour `bottom`). Ordre corrigé le jour même, voir l'entrée
  suivante. `DrawerFooter` ne l'impose pas : il peut porter un contenu mixte (case à cocher, texte).
- **Figma** : exemples du mode inline et de la pile ajoutés à ❖ Drawer. ❖ Drawer et ❖ ButtonGroup
  passent en ✅ (tokens dédiés, code et Figma liés).

## 2026-12-15 : Field : libellé natif, un seul registre de libellé (alpha.268)

- **Décision** (demande Axel, MCE, arbitrée le 14 décembre) : `Field` rend son libellé dans un
  `<label>` relié au contrôle et à son message. Le libellé d'une question d'évènement (jusqu'à
  255 caractères) ne tenait pas dans l'ancien libellé (12 px, non sécable) ; la MCE écrivait son
  propre `QuestionLabel` cinq fois.
- **Un seul registre, pas de prop de taille** : un libellé de champ et une question sont le même
  composant. Passage à 14 px / 20 px (`--font-size-ui-xs`, `--line-height-ui-s`, medium) pour tous
  les libellés, retour à la ligne autorisé. Les essais intermédiaires (`labelVariant="question"`,
  puis `labelSize="s" | "m"` à 16 px) sont abandonnés : deux tailles obligeaient l'appelant à
  choisir selon la longueur du texte. Changement visible pour tous les champs existants
  (12 → 14 px), signalé comme BREAKING.
- **Densité `touch` : texte à 16 px / 24 px, hauteurs inchangées (14 décembre)** : WKWebView (iOS,
  `@capacitor/ios`) zoome la page à la mise au point d'un champ dont le texte fait moins de 16 px ;
  sur un rapport d'une dizaine de champs rempli au doigt, c'est autant de zooms à annuler. La
  densité `touch` est celle des écrans mobiles, elle porte donc la correction : `InputContainer`
  (`.densityTouch`) et le libellé de `Field` passent à `--font-size-ui-s` / `--line-height-ui-m`.
  `compact` et `default` sont inchangés, le message reste à 12 px. **L'échelle de hauteurs
  24 / 32 / 48 est explicitement laissée inchangée** (`--control-height-*`, paddings, radius,
  `Button` : rien ne bouge) ; 16 / 24 tiennent dans les 48 px (bordure 2 × 2 + padding 2 × 8 =
  20 px, soit 44 px). `Field` gagne `density`, résolue par `useDensity` ; il adopte la densité
  explicite de son enfant à défaut de la sienne, et la lui transmet sinon.
- **`nowrap` retiré** : un libellé long était tronqué en silence. Le dernier mot et l'astérisque
  restent insécables ensemble (l'astérisque ne passe jamais seul à la ligne).
- **`headingLevel` (2 à 6), facultatif** : GOV.UK/Tally/Google Forms rendent la question en titre
  et réservent `<label>` aux options ; un `<label>` ne nomme pas un groupe de cases. Avec la prop,
  le libellé est placé dans un titre. Pour un champ seul, le titre **contient** le `<label>`
  (`<hN><label for>`, comme GOV.UK) : le rattachement natif est conservé, donc le clic sur la
  question focalise toujours le champ ; le titre porte la typographie du libellé et n'ajoute rien
  visuellement. Le clic n'est perdu que pour un groupe (plusieurs enfants, `role="group"` nommé par
  le titre via `aria-labelledby`), où aucun `<label>` ne peut servir : c'est inévitable.
  `aria-labelledby` reste aussi sur un composite dont le déclencheur n'est pas étiquetable
  (`Select`). Le niveau n'a aucun effet visuel : il se choisit selon le plan de la page.
- **65ch lié à `headingLevel`** : la mesure de lecture plafonne le champ entier (libellé et saisie
  alignés), seulement pour la question en titre, pour ne pas plafonner les champs ordinaires. Plafond,
  pas largeur imposée : la saisie garde la largeur de l'appelant. `65ch` est la seule valeur non
  tokenisée (aucun token de mesure ; précédent : `MonthPicker`, `2.75ch`).
- **Rattachement sans toucher aux contrôles** : `Field` clone son enfant unique et lui passe
  `id`, `aria-describedby`, `aria-labelledby` (composites seulement, si pas d'`aria-label`),
  `isRequired` (`validationBehavior="aria"`, pas d'attribut `required` natif) et `isInvalid`. Un
  libellé vers un `Select` focalise son déclencheur.

## 2026-12-15 : guidelines aussi dans Figma, frame « Guidance »

- **Décision** (Axel) : les guidelines d'un composant sont reprises dans Figma, sur sa page ❖, dans
  une frame `Guidance` à droite des frames de travail. Modèle : `Figma parts / _Section header`
  (variante `guidance`, puis `accessibility`), un `_Subsection header` (`guidance topic`) par
  rubrique, et un tableau de `_Cell / Master`. Premier exemple : ❖ Banner (22305:528).
- **Contexte** : les guidelines n'existaient que dans Storybook, invisibles pour les designers.
  Les cellules du modèle ne passent pas à la ligne : textes d'une ligne, plus courts que dans
  Storybook, même contenu.

## 2026-12-15 : explication du script Omnis sous le bouton

- **Décision** (Axel) : la phrase « Réimporte l’icône sur son ID dans #ICONS. » s'affiche sous
  « Télécharger le script », sans bouton Info. Elle remplace le popover décidé plus tôt le même
  jour (entrée ci-dessous). Une erreur de génération du script s'affiche à sa place.

## 2026-12-15 : explication du script Omnis dans un popover (remplacée)

- **Décision** (Axel) : dans le volet de l'Icon Explorer, l'explication du script Omnis peut
  s'ouvrir dans un popover au clic sur l'icône Info, au lieu de l'infobulle sombre de la maquette.
- **Raison** : le DS n'a pas de Tooltip, et l'explication reste lisible et accessible au clavier
  dans un popover.
- **Texte** (Axel) : « Réimporte l’icône sur son ID dans #ICONS. », sans parler du script
  `oicons_page_slot_154` que les lecteurs du Storybook ne connaissent pas. Sans ID, même tournure
  avec le prochain ID libre.
- **Logo Omnis** (Axel) : en tête du bloc, comme dans la maquette, à partir du PNG fourni.

## 2026-12-15 : guidelines du Banner, comparatif avec SectionMessage et Snackbar

- **Décision** (Axel) : l'onglet Guidelines du Banner s'ouvre sur un tableau « Choisir entre
  Banner, SectionMessage, Snackbar » (portée, origine, emplacement, durée, annonce au lecteur
  d'écran, exemple), précédé de la question à se poser. Le tableau est la prop `compare` de
  `GuidelinesFlat`, réutilisable par les autres composants de feedback.
- **Contexte** : le développeur hésitait entre les trois composants. Le critère qui tranche est
  la portée du message (toute l'application, une section, l'action qui vient d'être faite).
- **En attente** (Axel, 2026-12-15) : garder le bouton `link` sombre sur le Banner warning en thème
  sombre. Approche proposée, non validée : le Banner fixe le thème de son contenu selon son fond
  (clair pour warning, sombre pour les autres) avec le mécanisme de `Theme`. Voir TODO.

## 2026-12-13 : `Frame header` à 32 px des frames de travail

- **Décision** (Axel) : sur chaque page Figma, l'en-tête (`Frame header`) se place à 32 px
  au-dessus des frames de travail (Stickers, Components, Parts, Guidance…).
- **Appliqué** aux 80 en-têtes du fichier (pages ❖, ◆, Changelog, `❖ _Template`) : seul
  l'en-tête bouge, les frames restent en place. Les écarts allaient de -57 px (en-tête qui
  chevauchait les frames, après l'allongement des descriptions) à 56 px. Sur ❖ FocusRing, l'image
  posée au-dessus de l'en-tête a suivi.
- **À retenir** : l'en-tête grandit avec sa description, il faut le recaler après chaque
  changement de texte.

## 2026-12-13 : suites du Popover (Spotlight, décalages, Figma)

- **Tokens `spotlight.*`** (Axel) : largeur de la carte et période de la pulsation en tokens de
  composant plutôt qu'en multiples écrits en dur. Couleur et épaisseur de la pulsation en alias de
  `border.focused.default` et `border-width.focused`.
- **Nombres attendus par une API JS** : constantes `SPACE_PX` et `RADIUS_PX`, internes, avec une
  garde qui les compare aux tokens (même principe que `BREAKPOINTS`). Pas de lecture de variable
  CSS au rendu : React Aria veut ses décalages avant toute mesure.
- **❖ Spotlight dans Figma** : la carte reproduit la structure du Popover (cadre OUTSIDE, `wrapper`
  INSIDE) liée aux variables `popover/*`, au lieu d'une instance de ❖ Popover. Figma n'expose pas
  une instance imbriquée dans le slot d'une autre instance : le titre et le texte n'auraient pas
  été modifiables depuis ❖ Spotlight.
- **Avancement du tour en `default`** : c'est la seule apparence lisible sur la surface du
  Popover dans les deux thèmes, et son point courant reprend le bleu du bouton principal.

## 2026-12-13 : nouvelle règle des descriptions de composants, premier lot

- **Décision** (Axel) : règle du rapport du 2026-12-09 adoptée, nom du composant sans article
  (« Switch active… »), mots-clés ajoutés, gardés dans le code par un tag `@keywords` du JSDoc et
  recopiés dans Figma (ligne « Mots-clés : … » de la description du ❖, pas dans l'en-tête).
- **Premier lot** (à relire avant les autres) : AppIcon, Avatar, Button, ButtonGroup, Checkbox,
  EventLogo, Logo, ModalDialog, SectionMessage, Switch, dans le code, la description des ❖ et
  l'en-tête de page Figma (date passée au 2026-12-13). ❖ Logo / Mono, propre à Figma, suit la
  même règle.
- **Garde** : `descriptions.test.ts` vérifie la nouvelle règle hors de la liste `LEGACY`, qui ne
  peut que diminuer.
- **Pas de lien Storybook** dans le champ Documentation des ❖ : aucun Storybook publié en ligne.

## 2026-12-10 : AppIcon, EventLogo et Logo Mono dans le DS, `club` et `cafe` dépréciés

- **Demande** (Axel) : les sets ❖ Logo / Mono, ❖ Logo / AppIcon et ❖ Logo / Events doivent exister
  dans Storybook. Déprécier les entités `club` et `cafe` du Logo et ajouter les cartouches
  d'événements.
- **Décision** : deux composants DS, `AppIcon` et `EventLogo`, enveloppes des composants de
  `@aexae/comete-logos` 0.17.0 avec la même gestion d'`aria-label` que `Logo`. Mono passe par
  `appearance="black" | "white"` du Logo, comme la propriété Figma. Les entités dépréciées restent
  rendues mais sortent des stories et des contrôles.

## 2026-12-10 : descriptions de composants, nom sans article

- **Décision** (Axel) : dans la nouvelle règle de description en cours de validation, la phrase
  de définition commence par le nom du composant sans article (« Switch active ou désactive… »),
  pas par un nom commun français.
- **Raison** : pas de genre à choisir pour des noms anglais, nom identique au code et à Figma.
  Les autres points de la règle (mots-clés Figma, longueur) restent à trancher.

## 2026-12-09 : Popover terminé avant de passer au suivant

- **Décision** (Axel) : finir un composant sans laisser de dette avant d'en ouvrir un autre.
- **Mouvement** : primitives `--duration-*` et `--easing-*`, sans token de composant (aucune
  valeur propre au Popover). Entrée 200 ms (« transitions courantes d'un composant »), sortie
  100 ms. Le pas de glissement suit `data-placement`, car un calque retourné au-dessus de son
  déclencheur glissait jusque-là vers le haut, loin de lui.
- **Figma** : le padding d'une instance de ❖ Popover se pose sur le `wrapper` (sous le filet
  intérieur), jamais sur le cadre, sinon le filet s'écarte du contour extérieur avec le même
  rayon et le double contour n'est plus concentrique.

## 2026-12-09 : texte du Button contained brand calculé sur le fond client

- **Décision** (Axel) : la couleur du texte et de l'icône du Button contained brand se calcule
  d'après le fond de marque du client et prend le token adapté.
- **Mise en œuvre** : `BrandProvider` choisit entre `text-on-dark-surface-neutral-boldest-default`
  et `text-on-light-surface-neutral-boldest-default`. Le texte clair est gardé s'il atteint 4,5:1
  sur les trois états du fond, sinon le candidat au meilleur contraste minimal l'emporte. Aucun
  token créé : la surcharge porte sur `--button-color-contained-brand-text-default`, et l'icône
  hérite du texte (les tokens d'icône on-dark et on-light ont les mêmes valeurs).
- **Raison** : avec `brand` sur le bouton principal (ButtonGroup, alpha.253), la lisibilité du CTA ne
  doit pas dépendre de la couleur du client.

## 2026-12-09 : `_❖ ButtonSquare` et Link

- **Décision** (Axel) : le renommage `_❖ ButtonSquare` dans Figma ne pose pas de problème. Link ne
  consomme pas ce DS, qui reste un outil pour les designers.

## 2026-12-08 : story « Menu ouvert » pour QuickActionsMenu

- **Décision** (Axel) : sa story de test étant masquée, QuickActionsMenu gagne une story visible
  « Menu ouvert », le bac à sable de « Default » avec la couche ouverte dès l'arrivée. Pas de play
  function : l'ouverture passe par l'arg `menuOpen`.

## 2026-12-07 : play functions qui manipulent la story → stories de test masquées

- **Question** (Axel) : est-il normal que les stories jouent leurs tests à l'ouverture ? Oui,
  Storybook joue toute play function à l'ouverture, elle sert d'abord à amener la story dans un
  état à montrer. Les outils de test la réutilisent ensuite comme test.
- **Décision** (Axel, option « story dédiée au test, masquée du menu ») : une play function qui
  manipule la story (clic, saisie, clavier, focus, calque ouvert puis fermé) va dans une story
  jumelle `<Nom>Test` avec `tags: ["!dev", "!autodocs"]` : absente du menu et de la doc, jouée par
  Vitest. Une play function qui vérifie seulement, ou qui montre un état (Radio FocusVisible),
  reste sur la story visible. Règle écrite dans CLAUDE.md (§5 Story Storybook).
- **Remplace** `testOnly` et le repère `__COMETE_STORY_TEST__` de l'entrée suivante, supprimés.
- **Contrainte** : l'indexeur de Storybook exige un tableau littéral, une constante importée fait
  échouer l'indexation (« CSF: Expected tags array »).
- **Périmètre** : 20 fichiers ont une play function (et non 74, le décompte précédent comptait les
  `display:`). 22 jumelles créées (Calques ×7, Token Explorer, Avatar, Button ×2, Card ×2, Drawer,
  PageTemplates, SideNav ×2, Table ×5), 8 stories de test masquées sans jumelle (Checkbox et Radio
  ×3, Button et Card KeyboardNavigation), 10 stories déjà en `!dev` passées en `!autodocs` aussi.
- **Token Explorer** : sa story de test vérifie aussi « Voir le détail » du Token picker.

## 2026-12-07 : tests de stories joués sous Vitest seulement (Calques, Token Explorer)

- **Constat** (Axel) : dans les stories Calques, le focus passait d'un composant à l'autre. Dans le
  Token Explorer, la recherche se remplissait avec « placeholder » puis se vidait. Ce sont les
  play functions (tests), que Storybook joue aussi quand on ouvre la story.
- **Décision** : `testOnly` (`storybook/stories/_storyTest.ts`) enveloppe une play function qui
  manipule la story. `.storybook/vitest.setup.ts` pose le repère, la CI et `pnpm test` les jouent
  toujours (vérifié par un échec volontaire), le navigateur ne les joue plus.
- **Token picker** (Axel) : « Voir le détail » sélectionne le token dans la liste, ouvre les pages
  nécessaires et le fait défiler au centre. Dans la palette, la tuile prend la bordure d'une carte
  sélectionnée (`--card-*-selected`).

## 2026-12-09 : ButtonGroup à 4 boutons, hiérarchie et prop layout (alpha.253)

- **Règle (Axel)** : un ButtonGroup aligne 2 à 4 boutons, au lieu de 2 ou 3.
- **Hiérarchie (Axel)** : CTA `contained` `brand`, secondaire `outlined` neutre, tertiaire `subtle`
  neutre. Appliqué au code (JSDoc, stories) et aux valeurs par défaut Figma. Tension avec l'ADR 0001
  (`comete` pour l'interactif) notée dans le TODO.
- **Empilement (Axel)** : par une prop `layout` (`inline`, `column`) plutôt qu'automatiquement sous
  `tablet`. `column` étire les boutons sur la largeur du groupe et garde l'ordre du DOM, le principal
  est donc en bas.
- **Écart (Axel)** : 8 px quelle que soit la densité, pas de token `button-group/*`.
- **Orphelins (Axel, « à remplacer »)** : la seule instance sur une page (sticker masqué de ❖ Page)
  passe sur `❖ PageBar` compact menu. Les masters orphelins restent, sans référence.
- **En-têtes de page (Axel)** : chaque `Frame header` porte la description du composant de la page.

## 2026-12-07 : ❖ ButtonGroup Figma, swaps et câblage de count=4

- **Demande (Axel)** : « traite le ❖ ButtonGroup ». Le code n'a pas changé : le composant
  correspond déjà à Figma (rangée horizontale, écart `space100`, pas de retour à la ligne).
- **Swaps** : les quatre propriétés d'échange proposent `❖ Button` au lieu d'un set disparu.
- **count=4** : câblage remis dans l'ordre (quaternary, tertiary, secondary, primary de gauche à
  droite), le principal reste à droite comme dans les autres variantes. Aucune instance touchée,
  la variante n'est utilisée nulle part.
- **Non tranché, laissé à Axel** : suppression de `count=4`, apparence du bouton secondaire,
  retour à la ligne en largeur étroite (voir TODO).

## 2026-12-07 : Drawer latéral sans coins (alpha.251, tokens 0.81.0)

- **Décision** (Axel, « je ne vois aucun radius en horizontal et c'est mieux, on reste à 0 ») :
  les drawers left et right n'ont aucun coin arrondi, `--drawer-radius-side` est retiré. Le bottom
  garde 16 px.
- **Constat** : Axel ne voyait aucun coin, ni en latéral ni en bottom, parce que son Storybook
  local tournait avec les tokens 0.79.0 (variables `--drawer-radius-*` absentes, déclaration
  invalide, rayon à 0). Le Storybook déployé avait bien 12 et 16 px.

## 2026-12-06 : Drawer, rayons, empilement et mode inline (alpha.250, tokens 0.80.0)

- **Rayons** (Axel) : 12 px sur left et right, 16 px gardés sur bottom. `drawer.radius` scindé en
  `drawer.radius.side` et `drawer.radius.bottom`, retiré sans dépréciation (publié la veille).
- **Empilement fluide** (Axel, « fluidifie l'animation de stack ») : le drawer recouvert recule par
  `transform` au lieu d'élargir sa boîte (plus de recalcul de mise en page ni de texte qui se
  réécrit), et suit la durée et la courbe d'entrée du drawer qui arrive (`.covered`). Il revient
  avec celles de la sortie.
- **Mode inline** (Axel, sursaut vu dans le navigateur, « retire la margin autour du volet ») :
  mesuré image par image, le texte se réécrivait sur une largeur qui rétrécit (conteneur de 216 à
  576 px de haut puis 186), et l'écart de 16 px avec la liste apparaissait et disparaissait d'un
  coup. Le contenu est figé à sa largeur finale, le panneau prend la hauteur de son conteneur
  (`contain: size`, sauf en `auto`), il est collé au bord sans coins ni marge, avec un filet côté
  contenu. Hauteur du conteneur constante après correction.

## 2026-12-05 : descriptions Figma des six composants restants, ButtonSquare déprécié

- **Décision (Axel)** : `❖ ButtonSquare` est déprécié, il ne survivra pas à la refonte de l’interface. Description Figma préfixée « DEPRECATED : », page renommée « ❖ ButtonSquare (deprecated) ». Le composant garde son nom (un préfixe `_` le retirerait de la publication et casserait les instances de Link).
- Usages confirmés par Axel : Feedback recueille l’avis d’un utilisateur sur une fonctionnalité, Form est un modèle de mise en page, LogoField sert au client à charger son logo, MediaPicker choisit un fichier, une photo de la galerie ou une prise de vue, Typography renvoie vers Text, Heading, Hero, Code et le Storybook.
- Descriptions écrites dans Figma selon la règle du 2026-12-05 (240 caractères, usage et contre-usage). Ces composants n’existent pas dans le code.

## 2026-12-05 — Refonte du Drawer (alpha.247, tokens 0.79.0)

- **Arbitrages** (Axel, après la comparaison avec Figma et 11 DS du marché) : lots 1 et 2
  acceptés. Rayon 16 px comme Figma et Material 3. Largeurs en px (320, 480, 640) au lieu de
  pourcentages, qui donnaient 120 px sur mobile et 960 px sur un écran large. Côté droit par
  défaut, gauche réservée à la navigation (consensus Primer, Fluent, Ant).
- **Empilement par superposition gardé**, utile à la MCE (fiche ouverte depuis une liste). Le mode
  « push » est supprimé. Pour un second niveau dans le même contexte, le bouton retour de
  l'en-tête (`onBack`) est préféré à un nouveau drawer.
- **`mode="overlay" | "inline"`** remplace `isModal`, vocabulaire de Fluent. L'inline est nommé par
  son titre et se replie en largeur.
- **Fermeture accidentelle** : `isDismissable` et `isKeyboardDismissDisabled` (Primer, Apple,
  Fluent : un formulaire ne se ferme pas au clic sur le voile).
- **Plein écran sous `tablet`** pour un drawer latéral, sauf `size="auto"` (navigation).
- **`swipeable` réservé au drawer bottom**, poignée horizontale en haut. `top` déprécié, presque
  aucun DS ne l'utilise.

## 2026-12-05 : Avatar xsmall, notification en pastille (alpha.249)

- **Règle** (Axel) : en xsmall, le badge de notification passe en importance low, en haut à droite,
  comme la présence est en bas à droite. Un compteur de 16 px de haut couvrait l'avatar de 16 px.
- **Position** : point à 45° sur la courbe du cercle (`top: 15%`, `left: 85%`), symétrique de la
  présence (315°, 85 % et 85 %). Les autres tailles gardent le compteur high en débord.

## 2026-12-05 : Avatar, un badge n'est jamais réduit (alpha.248)

- **Règle** (Axel) : « le Badge ne doit pas devenir illisible ». Les badges de l'Avatar ne
  descendent plus sous l'échelle 1. En xsmall et small, ils gardent la taille du Badge (16 px,
  pastille de 8 px) au lieu de 50 et 75 %.
- **Agrandissement conservé** sur les avatars large à xxxlarge (échelle 1,25 à 2), qui ne nuit pas à
  la lecture.
- **Figma aligné** : les badges des variantes xsmall et small de l'`❖ Avatar` sont remis à
  l'échelle 1, centrés sur le même point.

## 2026-12-05 : ❖ Badge Figma sur les variables `badge/*`

- **Reprise sur place plutôt que reconstruction** : renommer les valeurs de variantes garde les
  2 776 instances liées, sans migration. `primary` devient `information`, `primary (inverted)`
  devient `information-inverted`, `accent` devient `accentPurple` (c'était le violet), `hight`
  devient `high`. Les accents teal, turquoise, magenta et blue-grey sont dupliqués du violet
  (132 variantes).
- **Liaisons** : fond et texte sur `badge/color/<importance>/<couleur>/*`, pastille low sur
  `badge/color/low/*/icon`, hauteur fixe `badge/size/height` et largeur minimale
  `badge/size/min-width` (plus de hauteur minimale, comme dans le code), padding `badge/spacing/padding-x`,
  rayon `badge/radius`, pastille `badge/size/dot`.
- **Disabled en opacité** : les variantes `isDisabled=true` gardent les couleurs et lient l'opacité à
  `badge/opacity/disabled`, comme le code. Fini `DEPRECATED-background/disabled` et
  `DEPRECATED-text/disabled`.
- **Découpe** : contour extérieur lié à `badge/cutout/border-width` (2 px) et
  `badge/cutout/color/surface`, équivalent du `box-shadow` du code. Les conteneurs surchargent la
  couleur (BottomNavItem sur `bottom-nav/color/background` dans tous ses états, comme dans le code).
- **Surcharges nettoyées** : 3 anneaux (couleur brute, `border/invisible`,
  `elevation/surface/default`) et 2 textes figés dans les stickers du Button.

## 2026-12-05 : Badge sur les tokens de composant (alpha.246, tokens 0.78.0)

- **Arbitrages** (Axel, après l'audit du Badge) : la liste de couleurs du code fait foi (information,
  information-inverted, 5 accents), le Badge suit les paires déclarées des fonds comme neutral.bold en
  0.77.0, la découpe reste celle du code (2 px, couleur de la surface), et les contrastes sont
  corrigés à la source dans les tokens (« on corrige tout bien propre »). Détail des tokens dans le
  `DECISIONS.md` de `comete-design-tokens` (0.78.0).
- **Pastille low en couleur d'icône** (`badge.color.low.*.icon`) : un fond bold ne tenait pas 3:1 sur
  la surface sombre. Une pastille sans texte se lit comme une icône de statut.
- **Variables privées par apparence** : chaque classe d'apparence pose `--_high-*`, `--_medium-*` et
  `--_low`, les classes d'importance les lisent. Plus de sélecteurs composés `.appearance.importance`.
- **Double opacité** : ToggleButton et BottomNavItem ne passent plus `isDisabled` au Badge, leur item
  désactivé est déjà estompé. L'Avatar le garde (le badge est frère de l'avatar estompé).
- **Figma** : variables `badge/*` créées (63) et thème aligné. Le `❖ Badge` est repris le même jour
  (entrée suivante).

## 2026-12-05 — Règle de description des composants (alpha.245)

- **Décision** (Axel, « feu vert sur cette règle ») : chaque composant a une description de 240
  caractères au plus : ce qu'il est, quand l'utiliser, quand ne pas l'utiliser et quoi prendre à
  la place. Même texte dans le JSDoc, la story et Figma. Usages tirés des guidelines existantes et
  des design systems du marché (Atlassian, Carbon, Polaris, Material).
- **Inventaire des combinaisons** (Axel) : on garde toutes les combinaisons pour le moment.
- **Tag** exclu de ce lot : refonte en cours dans une autre session.

## 2026-12-05 — Figma : ❖ Logo construit en parts, thème mono, dégradé sur les tokens de logo

- **Thème mono dans les parts** (Axel) : `_LogoEntityIcon`, `_LogoEntityRootName` et
  `_LogoEntitySuffix` reçoivent `theme=mono` et les apparences `black` et `white` (58 variantes,
  primitives `black/100` et `white/100`). `black` et `white` n'existent qu'avec `theme=mono`.
- **❖ Logo / Mono en instances** : les 102 frames détachées sont remplacées par des instances des
  parts (126 au total, toutes en `theme=mono`). Une correction des parts s'y répercute désormais.
- **❖ Logo / Dark et Mono calés sur Light** : mêmes positions et dimensions, calques internes
  compris (hauteurs 32 et 48 px au lieu de 32,4 et 48,6). Contraintes SCALE / SCALE partout
  (180 calques corrigés), pour que les logos se redimensionnent sans se déformer.
- **Liaisons dépréciées retirées** : 6 vecteurs de l'icône comète gardaient sous leur remplissage
  de région un remplissage de calque lié à `DEPRECATED-logo/brand/default`, invisible mais
  compté parmi les variables utilisées. Il reprend le remplissage de la région.
- **Dégradé brand** sur `logo/comete/gradient-light` et `logo/comete/gradient-dark` au lieu des
  primitives `comete/yellow/300` et `/500` (même valeur). 14 calques sources, rendu identique.
- **Changelog Figma** (page 📋 Changelog) : une ligne par jalon Figma, version du DS à la même
  date (Figma n'a pas de version propre), texte en `Body/L/Regular`.

**Contexte / raison** : demandes d'Axel pendant l'audit des instances supprimées. Bibliothèque
republiée le 2026-12-05.

## 2026-12-05 — `text.neutral`, neutral.bold sur blanc fixe (alpha.243, tokens 0.77.0)

- **Renommage** (Axel, fait dans Figma) : `--text-default-*` devient `--text-neutral-*` dans tout
  le DS, overrides locaux compris (Card). Raison : même nom que `background`, `border` et
  `icon.neutral`.
- **Tag bold neutral, Badge neutral high** (Axel, « ok pour text.on-dark-surface ») : texte blanc
  fixe sur `background.neutral.bold`, comme les autres fonds bold.

## 2026-12-04 — Interlignes Body uniformisés, variables Figma alignées (alpha.235, tokens 0.69.0)

- **Variables** (Axel) : Figma fait foi sur les écarts relevés. `background.brand.bold`,
  `text.brand.boldest`, `text.critical.boldest` en sombre et `border.cycle.day.subtle` reprennent les
  alias Figma (tokens 0.69.0). `easing/emphasized` est ajouté dans Figma. Les surfaces sont
  différées : leurs valeurs Figma cassent 23 paires de contraste en sombre, arbitrage demandé.
- **Body/L à 24 px, Body/XS à 16 px** : Figma est cohérent sur toutes leurs variantes, et 16/24 est
  l'interligne de lecture courant. `text-large-*` et `text-xsmall-*` suivent.
- **Body/M à 20 px** : Figma était partagé (18 ou 20 selon la variante). 20 retenu parce que
  Body/M/Medium, le style le plus utilisé (Button, Tab, Option), est à 20, que le Button du code
  pose déjà 14/20, et que 18 aurait réduit la hauteur des boutons Figma. Les sept styles Body/M
  passent sur `line-height/ui/s` dans Figma, `text-medium-*` suit.
- **Interlettrage de Body/M à `normal`** (contre Figma) : -0,5 px seulement sur M alors que toutes
  les autres tailles Body sont à 0, et `letter-spacing.normal` est « l'interlettrage par défaut du
  texte courant ». Corrigé dans Figma, rien à changer en code.
- **Code/Operator et Code/Label** : styles de documentation Figma, sans équivalent en code.

## 2026-12-04 — Nouveaux styles de texte Figma dans le code (alpha.234)

- **Body/XL, XXL et XXXL** deviennent les tailles `xlarge`, `xxlarge` et `xxxlarge` de `Text`. Le
  nom suit la correspondance déjà en place (Body/L = `large`). Les interlignages sont ceux de Figma
  (24, 32 et 40 px), la règle « taille × 1,25 » du module typographique est abandonnée au profit
  des styles Figma.
- **Graisse de Hero et Heading** : prop `weight` optionnelle plutôt que des tailles dédoublées.
  Sans elle, rien ne change à l'écran (pas de changement cassant). Les modificateurs
  `.weight-semibold` et `.weight-bold` sont déclarés après les tailles dans
  `typography.module.css` pour l'emporter à spécificité égale.
- **Figma** : l'interlignage de Hero/S/Bold était lié à `font-size/hero/m` (même valeur, 64 px),
  il est relié à `line-height/hero/s`. Les descriptions des styles Body/XL à XXXL et
  « Underline Subtle » contenaient des entités HTML (`&#39;`, `&quot;`), remplacées par `’` et
  des guillemets français.
- **Hors périmètre, à arbitrer** : les écarts entre les styles Body existants et le code, et les
  écarts entre variables Figma et tokens 0.68.0 (voir `TODO.md`). Rien n'est modifié tant que le
  sens de la correction n'est pas choisi.

## 2026-12-04 — ❖ Button Figma : inverted rebranché, spinner déplacé (alpha.233)

- **Décision** (Axel) : les variantes `inverted` reprennent les liaisons des autres couleurs
  (visibilité et choix des icônes, texte du label), icônes masquées par défaut. Dans les variantes
  `loading`, le spinner est placé entre le label et l'icône After, pour toutes les couleurs.
- **Liens des stories** : les stories du Button pointent vers `❖ Button` (`19940:889`), plus vers
  l'ancien jeu déprécié.

## 2026-12-04 — Logo de la comète intact dans la Welcome (alpha.232)

- **Décision** (Axel) : le logo ne se modifie pas. Ni dégradé ni lumière posés sur la comète, ni
  rotation. Annule l'éclairage d'alpha.231 et le changement de cap d'alpha.230. Le cosmos qui
  défile reste le seul mouvement du hero.

## 2026-12-03 — Lumière de la comète de la Welcome (alpha.231)

- **Décision** (Axel) : la zone lumineuse doit être du côté arrondi, avec un dégradé sur la comète
  et un le long de la queue, à la manière d'une photo de comète.
- **Mise en œuvre** : chevelure (dégradé radial centré sur la tête) et queue (deux ellipses
  radiales qui s'effilent, chaude et froide) placées dans le repère du logo, à l'intérieur du
  groupe qui pivote. Axe de la queue −136°, aligné sur la dérive des étoiles. Fusion `screen`
  pour un rendu de lumière.

## 2026-12-03 — Hero de la Welcome : cosmos au lieu d'orbites (alpha.230)

- **Décision** (Axel) : les orbites n'ont pas de sens pour une comète. Le cosmos défile lentement
  derrière le logo, la comète change lentement d'orientation, pour un rendu contemplatif.
- **Mise en œuvre** : trois plans d'étoiles en dégradés radiaux répétés, décalés d'une tuile par
  cycle (boucle sans raccord), vitesses différentes pour la parallaxe. Dérive vers le haut à
  gauche car la tête de la comète pointe en bas à droite. Le cosmos couvre tout le hero mais
  s'estompe sous le texte (masque) pour garder la lisibilité. Couleur et tailles des étoiles en
  tokens (`--text-on-dark-surface-neutral-boldest-default`, `--size0125`, `--size025`, tuiles
  `--size3200` à `--size6400`).

## 2026-12-03 — Largeur maximale du contenu de Page (alpha.229)

- **Décision** (Axel) : prop générique `contentWidth` sur `Page` plutôt qu'un réglage propre à la
  Welcome ou un composant `Container` séparé. Valeurs calées sur les breakpoints : `wide` = 1200
  (`laptop`), `medium` = 960, `narrow` = 720, `full` par défaut (écrans de données inchangés).
- **Mécanique** : pattern d'Apple. Le plafond élargit `--page-gutter`
  (`max(gouttière, (100cqi - largeur) / 2)`) au lieu d'un `max-width`, pour que Bar, Toolbar et
  Body partagent le même bord et que `Bleed isFull` sorte jusqu'au bord. `@property` `<length>`
  fige la valeur en px, sinon `cqi` serait recalculé contre le conteneur de chaque descendant.
- **Figma** : variante `contentWidth` sur `❖ Page`, ajoutée seulement en desktop (en mobile et
  tablette, la largeur d'écran reste sous les plafonds ou très proche). Sections plafonnées par
  `maxWidth` lié à `page/size/content-max-width/*` et centrées, gouttière à 0 sur ces variantes :
  la largeur de contenu est exacte, la gouttière minimale n'est pas représentée.
- **Welcome** : premier usage, en `wide`.

## 2026-12-03 — Explorateur : vue dense pour les échelles simples (alpha.227)

- **Décision** : la vue dense de la maquette 21650:12982 (tailles) s'applique aussi aux
  espacements, opacités, z-index, breakpoints, contrôles et durées : une valeur, un repère (barre,
  pastille, rayon ou rien), sans second libellé. Easing et ombres gardent leur aperçu, en carte
  large.
- **Raison** : demande d'Axel. Ces tokens n'ont qu'une valeur scalaire, l'aperçu en carte la
  répétait (z-index, durée).
- **Contrôle visuel** : Claude in Chrome n'atteint pas le Storybook de la session (6006 et 6060 en
  page d'erreur). Contrôle fait avec Playwright dans le manager Storybook à 2000 px.

## 2026-12-03 — Explorateur : layout Atlassian en onglets, sidebar alphabétique, tokens size conservés (alpha.225)

- **Décision** : l'explorateur reprend le layout d'Atlassian modifié par la maquette Figma
  21653:9756 (onglets Tous les tokens / Javascript / Omnis / Historique des changements, barre
  latérale à gauche, détail à droite). Familles triées par ordre alphabétique dans chaque niveau ;
  sous-catégories affichées sous la famille ouverte seulement. La typographie suit le modèle
  « Font » d'Atlassian, les rayons la vue dense 21650:12983. L'onglet Historique se déduit de la
  version d'introduction (`since`) de l'export plat.
- **Raison** : demande d'Axel (référence atlassian.design). Les sous-catégories de toutes les
  familles ouvertes en permanence feraient plus de 150 entrées (16 composants, 20 palettes) ; le
  dépôt des tokens n'a pas de CHANGELOG, `since` est la seule source versionnée.
- **Tokens size au-delà de size1000** : tous utilisés, aucun supprimé. `size1200` (spinner,
  avatar, space1200, List), `size1600` (avatar, space1600, List), `size3200` (Calendar,
  InformativeState), `size6400` (InformativeState), `size12800` (radius.round).

## 2026-12-03 — Explorateur : composants par défaut, description par famille, Token picker (alpha.224)

- **Décision** (Axel) : l'explorateur s'ouvre sur les tokens de composant (ordre Composants,
  Sémantiques, Primitives, Tous). Composants et primitives ont une description par famille (Button,
  red), pas par token ni par teinte, et pas de filets. Les sémantiques gardent le pied par token.
- **Token picker** : construit à partir de l'arborescence des chemins sémantiques (et des
  élévations), une question par segment, réponses décrites par la doctrine du groupe DTCG. Pas
  d'arbre écrit à la main, donc pas de dérive quand les tokens changent. Une question à une seule
  réponse se répond seule.
- **En-tête** : repris d'Atlassian (titre 40 px, chapeau 16 px, marges de 80 px).
- **Switch** : libellé en Body/M 14 px, conformément à Figma.

## 2026-12-03 — Tokens de la Card en catégorie d'abord (alpha.226)

- **Décision** (Axel) : les tokens de composant suivent `composant . [enfant…] . catégorie .
[variante…] . propriété . état`, comme le Button, et sont triés par ordre alphabétique sauf
  suite logique (états, tailles, niveaux, rôles de couleur). Règles et garde dans le README et
  `tests/component-naming.test.ts` des tokens (0.67.0).
- **Card** : 116 variables CSS renommées (`--card-outlined-neutral-color-border` →
  `--card-color-outlined-neutral-border`), rendu inchangé. Figma : variables `card/*` recréées
  dans l'ordre (le panneau suit l'ordre de création), liaisons du ❖ Card reportées.
- **Épaisseurs** : `border-width.default`, `selected` et `focused` (1, 2 et 2 px). `card.border-width.*`
  pointe dessus. Les px en dur du DS restent à migrer (TODO).

## 2026-12-03 — Popover et sélecteurs sur `surface.overlay` (alpha.223)

- **Décision** (Axel, planche « Surfaces » de la page Variables de Figma, nœud 20784:4873) : le
  Popover et les panneaux des sélecteurs sont des calques flottants, donc `surface.overlay.default`
  et `border.surface.overlay`, comme ModalDialog, Drawer et Spotlight. `surface.raise` reste aux
  contenus posés dans la page (Card raised, tuile). Corrige l'alpha.220, qui les avait mis en raise.
- **Tokens 0.66.1** : descriptions de `surface.raise`, `surface.overlay` et `border.surface.*`
  alignées sur la planche et le README. Valeurs inchangées.

## 2026-12-03 — Signalement d'un token dans le canal Teams (alpha.222)

- **Décision** (Axel) : les signalements vont dans le canal Teams « Design system, icônes, logos et
  tokens », créé pour ça, plutôt que dans sa conversation personnelle. Champ de saisie et ajout de
  médias retirés (« ils pourront le faire directement dans Teams »).
- **Fonctionnement** : un lien de canal ne préremplit pas de message. Le bouton copie la référence
  du token puis ouvre le canal. L'adresse email d'Axel n'est plus dans le Storybook publié.

## 2026-12-02 — Explorateur de tokens : lignes de la maquette Figma, segmentation Atlassian (alpha.221)

- **Décision** (Axel, maquette Figma 21625:3631, puis « inspire-toi d'Atlassian all-tokens pour
  segmenter les familles à décrire et pour le layout ») : la description quitte la ligne. Un token
  et ses états forment un bloc, décrit une fois (description de l'état `default`) avec sa version
  d'introduction, comme « Introduced vX » chez Atlassian. La description de famille (groupe DTCG)
  ouvre la section, suivie des colonnes « Token et description », « Clair », « Sombre ».
- **Valeur affichée** : la primitive qui porte la valeur dans le thème (chemin à points), pas
  l'hex. Le CSS sémantique est résolu, la primitive se retrouve par sa valeur, celle de l'alias
  clair de l'export plat en priorité. L'hex reste dans l'infobulle et le détail.
- **Version** : champ `since` ajouté aux tokens (0.66.0), calculé depuis les tags git.
- **Signalement d'un token** (Axel : « ça peut rediriger sur la conversation Teams de mon
  collaborateur avec moi ? ») : pas d'email. Le Storybook est statique, un email avec pièces jointes
  demanderait un service tiers. Le bouton ouvre le lien Teams
  `teams.microsoft.com/l/chat/0/0?users=axel.cremont@logiciel-comete.fr&message=…`, soit la
  conversation privée entre la personne qui clique et Axel. Les médias se copient un par un dans le
  presse-papiers (PNG) pour être collés.

## 2026-12-02 — Tokens 0.63.0 : comete.primary, comete.secondary (alpha.218)

- **Décision** (Axel) : les tokens `comete.*` deviennent `comete.primary.*`, et `comete.secondary.*`
  est créé sur le jaune Comète pour les filets, la décoration et le texte d'accent sur surface navy.
  Le DS migre tous ses usages vers les nouveaux noms dans la même version, sans s'appuyer sur les
  alias dépréciés.
- **Décision** (Axel) : `background.comete.bold` passe en `comete-blue-700`. Doctrine rappelée :
  une surface inerte prend `surface.comete`, un élément cliquable prend
  `background.comete.primary.bold`.
- **Story Welcome** (Axel : « du texte hors conventions ici ») : l'accent du titre passe d'un token
  de fond warning au token de texte `text.on-dark-surface.comete.secondary.subtle.default`.
- **Prop `color="comete"` inchangée** : seuls les tokens sémantiques sont renommés, pas l'API des
  composants ni les tokens de composant (`button.color.contained.comete.*`).

## 2026-12-02 — Explorateur de tokens : périmètre de la refonte

- **Décision** : une story « Token Explorer » (recherche, filtres, détail) et une story
  « Utilisation ». Les onglets « Examples » et « Changelog » de l'ancien explorateur sont retirés.
- **Contexte / raison** : les aperçus par type remplacent les exemples, et le changelog codé en dur
  était inexact (versions 0.3 à 0.4.6, renommage `--text-default` → `--text-default`). Le changelog
  des tokens vit dans `comete-design-tokens`.
- **Décision** : la mise en page (barre latérale, panneau de détail ou Drawer, cartes empilées) est
  choisie en JS par la largeur du conteneur comparée à `BREAKPOINTS.tablet` et `BREAKPOINTS.laptop`,
  pas par des `@container` en CSS.
- **Contexte / raison** : la structure change (Select ou liste de familles, panneau ou Drawer), pas
  seulement le style, et le nombre de seuils écrits en CSS reste nul.
- **Décision** : les aperçus de couleur clair et sombre utilisent les valeurs résolues depuis le CSS
  (alias suivis dans chaque thème), posées en ligne.
- **Contexte / raison** : un token de composant aliasé en `:root` est résolu une fois pour toutes
  dans le thème clair, un sous-arbre `data-theme="dark"` ne suffit donc pas à montrer sa valeur
  sombre.

## 2026-12-02 — Page.Bar compacte en border-box (alpha.217)

- **Décision** : `.bar` passe en `box-sizing: border-box` ; la hauteur minimale compacte vaut
  `--page-bar-size-compact-min-height` + `env(safe-area-inset-top)`.
- **Raison** : contrôle de la story Compact contre Figma (18638:10883). Paddings et gouttière
  conformes, mais la barre faisait 73 px au lieu de 56 (min-height hors padding et filet). Le token
  précise « hors zone de sécurité iOS » : l'encoche s'ajoute aux 56 px au lieu d'être absorbée.

## 2026-12-02 — Card : doctrine, apparences, interaction, rayon (arbitrages d'Axel)

- **Contexte** : audit comparatif des Card de 11 DS (Atlassian, Material 3, Carbon, Polaris,
  Spectrum 2, Fluent 2, Primer, SLDS 2, Ant, DSFR, Radix), voir `TODO.md`.
- **Doctrine amendée (option A)** : une surface ne porte pas de sens, mais elle peut porter un état
  d'interaction quand le conteneur entier est la cible (carte, tuile). C'est le modèle majoritaire
  (Atlassian `elevation.surface.raised.hovered`, Polaris, Fluent, Carbon). Cela valide
  `surface.raise.hovered` et `surface.raise.pressed` (tokens 0.55.0) et proscrit le mélange
  surface au repos, background en état.
- **Apparences** :
  - `outlined` (par défaut) : transparente avec bordure, survol par l'ombre seule.
  - `raised` (nouvelle) : `surface.raise.*`, sans ombre, survol par la couleur.
  - `subtle` × couleur : `background.<c>.subtlest.*`.
  - `bold` × couleur : `background.<c>.bold.*`.
  - Un seul signal au survol par apparence (règle d'Atlassian).
- **Interaction** : une carte est statique ou actionnable avec une seule cible, `href` (lien étendu
  façon `fr-enlarge-link` du DSFR) ou `onPress` (React Aria). Aucun élément interactif dans une
  carte actionnable. Un groupe de cartes sélectionnables à sémantique case ou radio, avec une
  bordure de sélection distincte du focus.
- **Rayon** : 8 px (`radius100`) dans le code et dans Figma (étaient 4 px et 12 ou 16 px).
- **Tokens** : une famille `card.*` est à créer, liste soumise à Axel avant création.
- **Second arbitrage** :
  - `subtle neutral` est conservée, distincte de `raised`. `raised` porte `elevation.xsmall` au
    repos, constante dans les états (option A d'Atlassian), alors que `subtle` n'a pas d'ombre.
  - La décision du 19/11 (« navy jamais sur une surface interactive ») est amendée : une carte
    navy (`bold comete` / `brand`) peut être cliquable.
  - L'ombre au survol de `outlined` suit le code (`elevation.small`).
  - La largeur minimale de 200 px de l'état de chargement est supprimée.
- **Conflits de fond (vérifiés)** : une carte neutre statique (surface) n'entre pas en conflit avec
  les contrôles qu'elle contient (background). Les vrais conflits viennent des cartes colorées :
  - un Button contained de la même couleur sur une carte `bold` donne un ratio de 1,00 dans les
    12 couleurs ;
  - un Button neutral ou un Badge sur une carte `subtle` colorée donne un ratio de 1,00 à 1,04.
  - **Règle retenue** (Axel) : les deux règles restent séparées, et dans une carte colorée les
    contrôles sont en `inverted` ou en `outlined`.
- **`surface.raise` en clair** (corrigé par Axel dans Figma) : le repos passe en blanc, le survol en
  `grey/solid/50`, l'appui en `grey/solid/100`. Figma ajoute aussi les états de `surface.comete`
  (`comete/blue/900` et `800`). J'ai corrigé leur code syntax, qui pointait sur
  `var(--surface-comete)`.
- **Troisième arbitrage** :
  - Axel supprime les états de `surface.comete` : la carte `bold comete` n'est plus navy et prend
    `background.comete.bold`, comme les autres couleurs.
  - Les primitives `grey/solid` sont réordonnées dans Figma, et `surface.sunken` suit Figma.
  - Les overlays colorés sont dépréciés.
  - Livré en tokens 0.58.0.

## 2026-12-02 — Gouttière de Page calée sur la largeur de la Page (alpha.211)

- **Décision** : `--page-gutter` bascule en gouttière laptop via `@container page (min-width: 1200px)`
  (posée sur les enfants directs de `.page`), et non plus via `@media`.
- **Raison** : la story PageBar Compact (Page de largeur téléphone, écran desktop) affichait 24 px
  au lieu du `page/spacing/gutter/mobile` (12 px) de Figma. La Bar compacte et `collapseLabel`
  suivaient déjà la Page ; la gouttière était le seul réglage calé sur l'écran.
- **Conséquence** : sur écran laptop avec SideNav dépliée, une Page de moins de 1200 px passe de 24 à
  12 px de gouttière. Validé par Axel (option 1).

## 2026-12-02 — Disabled par opacité, tokens 0.55.0 (alpha.210)

- **Décision** (Axel) : « remplace les tokens de disable déprécié par leur nouvelle version de
  remplacement ». Le remplacement documenté de `--text-disabled`, `--icon-disabled`,
  `--border-disabled` et `--background-disabled-default` est l'opacité
  (`--opacity-disabled`, décision tokens 0.24.1). 25 composants migrés : l'élément racine
  désactivé s'estompe, ses couleurs ne changent plus.
- **Usages qui n'étaient pas un état disabled** (jours hors mois et indisponibles, état vide du
  Select) : `--text-default-subtlest-default`, le texte tertiaire.
- **Opacité imbriquée** : un `Button` désactivé par son champ ne s'estompe pas deux fois
  (`InputContainer` estompe déjà le champ). L'`Icon` d'un champ désactivé garde sa couleur.
- **Écart Figma** : plusieurs composants Figma rendent encore le disabled avec les variables
  `DEPRECATED-*` (gris), pas par opacité. Signalé dans TODO.md.

## 2026-12-02 — Migration sur les tokens 0.52.0 (alpha.208)

- **Décision** (Axel) : « migre le DS » après le calage des tokens sur la collection Figma
  `semantics`. Tous les `var()` du DS lisent les nouveaux noms, aucun alias déprécié n'est
  gardé, sauf les tokens disabled (garde existante) et `--border-on-dark-surface` dans la page
  Welcome de Storybook (retiré de Figma, sans remplaçant, voir TODO).
- **Garde** : nouveau test `deprecatedTokens.test.ts`, qui lit les tokens dépréciés dans le
  build des tokens (commentaire `DEPRECATED`) et interdit leur lecture dans `src/`.
- **BrandProvider** : miroir des tokens brand 0.52.0. Le test compare la table à la famille
  brand publiée, ce qui détectera tout futur écart.
- **Hors périmètre** : `tools/powerbi-kit` (la session du kit fait son renommage après le
  merge) et le paquet `@aexae/comete-icons`, qui lit encore d'anciens noms.

## 2026-11-30 — BottomNavItem : libellé medium et plus de pastille à la sélection (alpha.207)

- **Décision** (Axel, dans Figma) : à l'état sélectionné et ouvert, le libellé de
  `BottomNavItem` passe en `font-weight/medium` et le fond de la pastille est masqué. Le code
  suit : `font-weight: var(--font-weight-medium)` sur le libellé, suppression du
  pseudo-élément `.content::before` et de la surcharge de découpe du badge.
- **Tokens** : `--bottom-nav-color-item-background-selected` et
  `--bottom-nav-radius-item-selected` ne sont plus lus par le DS. Ils restent dans
  `comete-design-tokens`, leur retrait est à décider (voir TODO).
- **Pas de token de graisse dédié** : le libellé lit la primitive `--font-weight-medium`,
  comme il lisait déjà `--font-weight-regular` et comme Figma (`font-weight/medium`).

## 2026-11-30 — Animations Drawer et SideNav, présentation des stories

- **Drawer** (Axel) : apparition depuis l'extérieur de l'écran, du côté du `placement`, comme le
  drawer MUI. Asymétrie Material : entrée `slow` qui décélère, sortie `normal` qui accélère.
  Mobbin n'a fourni que des écrans fixes (AWS, Contra, n8n, Particle News), pas de durées.
- **SideNav** (Axel) : morph des dimensions et positions entre déployé et rail, fondu pour le
  logo. Technique : transitions CSS sur une structure DOM identique dans les deux modes. FLIP
  écarté (correction d'échelle image par image du contenu), View Transitions écarté
  (transition au niveau du document, à ne pas imposer à l'application).
- **Stories** (Axel) : BottomNav, PageBar, PageToolbar dans un cadre centré façon Figma
  (`_stage`) ; corps des pages en placeholder sauf la story qui vérifie le comportement sticky ;
  stories PageBar alignées sur les stickers Figma.
- **Rattrapage** : les PR #396 (DS) et #10 (tokens) ont été mergées avant leurs derniers commits.
  Réappliqués sur `breakpoints-navigation` (alpha.207) et `breakpoints-named` (tokens 0.52.0).

## 2026-11-27 — Icône d'ouverture / fermeture de la navigation

- **Décision** (Axel) : plus d'icône hamburger (`Menu`). À toutes les largeurs, l'icône montre
  l'action : `LeftPanelOpen` quand la nav est masquée ou en rail (Page.Bar sous `laptop`, bascule
  rail → déployé), `LeftPanelClose` quand elle est visible (bascule déployé → rail, fermeture du
  `Drawer` depuis l'en-tête de la nav via `SideNav.Header onClose`).
- **Figma** : les `Page.Bar` de « ◆ Exemples de pages » (tablette, mobile) utilisent
  `LeftPanelOpen` (vérifié le 27/11). Reste à dessiner le bouton `LeftPanelClose` dans l'en-tête
  de la nav affichée dans un Drawer.

## 2026-11-27 — Échelle de breakpoints watch → tv, toutes les largeurs branchées dessus

- **Décision** (Axel) : une seule échelle, mêmes noms dans Figma (`base/breakpoints`), les
  tokens (`--breakpoint-*`, 0.49.0) et le code (`BREAKPOINTS`) : `watch` 0, `mobile` 280,
  `tablet` 600, `laptop` 1200, `desktop` 1536, `tv` 1920. Les quatre noms historiques
  `mobile` / `tablet` / `laptop` / `desktop` sont gardés ; `watch` (montres) et `tv` (démos,
  présentations) sont ajoutés. Le tableau Figma hérité de comete_webapp (8 crans) est réduit.
- **Valeurs** : `mobile` 280 pour couvrir l'écran externe des pliants (≈ 280 px) au-dessus des
  montres (≈ 160–240 px) ; `tablet` 600 et `laptop` 1200 inchangés ; `desktop` 1536, début du
  petit desktop (plutôt que 1920, grand desktop) ; `tv` 1920, vidéoprojecteurs et TV Full HD
  (un moniteur 1920 l'atteint aussi, assumé).
- **`md` (900) supprimé et fusionné dans `tablet`** : `Page.Bar` compact, `Button
collapseLabel`, `Table hideBelow` (ex-`sm` et ex-`md`) et la navigation de l'application
  (`BottomNav` sous `tablet`, `SideNav` dès `tablet`, tablette portrait comprise). Web inchangé
  (`laptop`).
- **`Grid`** : clé `desktop` renommée `laptop` (même seuil 1200), pour ne pas contredire le
  breakpoint `desktop` à 1536.
- **Aucune largeur en dur** : CSS = valeur d'un breakpoint (ou valeur − 1 pour « sous »),
  garanti par `breakpoints.test.ts` sur tout `src` et les stories ; JS = `BREAKPOINTS`,
  `breakpointUp`, `breakpointDown` ; commentaires et docs = noms.
- **Raison** : un vocabulaire unique Figma / tokens / code, et un changement futur de valeur
  qui se propage sans chasse aux nombres.

## 2026-11-27 — `subtler` devient `subtle`, tokens 0.50.0 (alpha.206, CASSANT)

- **Décision** (Axel) : l'échelle d'emphase des fonds est `subtlest` / `subtle` / `bold` /
  `boldest`. Le DS suit le renommage des tokens 0.50.0 : `--background-*-subtler-*` devient
  `--background-*-subtle-*`, `--background-selected-subtlest-*` et
  `--background-cycle-{day,night}-subtlest-*` deviennent `subtle`. Aucune valeur ne change.
- **Raison** : cohérence avec `bold` (pas de `bolder`) et avec `text`, `border`, `icon`.
- **`Bleed`** : la valeur `background="subtler"` devient `background="subtle"` pour suivre le
  token. Choix de la session, dans l'esprit « harmoniser », cassant pour les applications.
- **`BrandProvider`** : les variables générées pour la couleur client suivent les nouveaux noms.
- **Kit Power BI** : passe des tokens 0.41.0 aux 0.50.0 (`--text-inverted-default`).
- **Ordre** (règle permanente) : niveaux toujours triés `subtlest`, `subtle`, `bold`, `boldest`.
- **Badge « noir sur bleu »** : pas un défaut du code. Le Storybook local tournait depuis le
  25/11 et servait encore les tokens 0.41.0, où `--text-inverted-default` n'existe pas. Le
  texte héritait alors de la couleur du bouton parent. Un redémarrage suffit.

## 2026-11-27 — Seuil compact de Page et Button (remplacé, voir ci-dessus), AGENTS.md en renvoi

- **Décision** (Axel) : la variante compacte de `Page.Bar` et le repli `collapseLabel` du
  `Button` basculent sous `BREAKPOINTS.md` (900 px, `@container (max-width: 899px)`) au lieu
  de 768 px (alpha.205). Le seuil 768 n'appartenait pas à l'échelle 600/900/1200.
- **Décision** (Axel) : `AGENTS.md` n'est plus une copie de `CLAUDE.md` mais un renvoi vers lui.
  **Raison** : la copie du 23/10 avait dérivé (commandes, MCP, priorité des tokens).

## 2026-11-27 — Règles d'intégration Figma via MCP

**Décision** : les règles d'intégration Figma → code vivent dans `docs/figma-mcp-rules.md`,
importé par `CLAUDE.md` (`@docs/figma-mcp-rules.md`). Le MCP Figma devient la voie par
défaut ; l'appel REST (`curl` + `FIGMA_TOKEN`) reste réservé aux extractions massives.

**Contexte / raison** : demande de génération des règles de design system pour le MCP
Figma. Un fichier séparé évite d'alourdir `CLAUDE.md` et se relit indépendamment.

**Compléments** (Axel, même jour) :

- **Priorité des tokens** : token de composant > token sémantique > primitive (inversion
  de l'ancienne règle « sémantique d'abord »), dans `CLAUDE.md` et les règles Figma.
- **Versionnement** : `docs/figma-mcp-rules.md` est versionné malgré la règle `/docs/*`
  du `.gitignore` (exception ajoutée).
- **Breakpoints** (remplacé par l'échelle watch → tv ci-dessus) : les tokens devenaient `--breakpoint-sm/md/lg` aux valeurs de
  `BREAKPOINTS` (600/900/1200), tokens 0.49.0. `BREAKPOINTS` reste la source côté DS :
  une condition `@media` / `@container` ne lit pas `var()`.

## 2026-11-26 — QuickActions devient QuickActionsMenu, la rangée devient QuickActionsItem

- **Décision** (Axel) : le composant prend le nom de `QuickActionsMenu`, et sa rangée celui de `QuickActionsItem`, en code, dans Figma et dans les tokens (0.48.0, famille `quick-actions-menu`, enfant `item`).
- **Code** : le type d'une action (`QuickAction`) devient `QuickActionsItem`, pendant de `<QuickActionsItem>` dans Figma. Les classes CSS suivent : `.row` → `.item`, et le `li` devient `.entry`.
- **Figma** : les deux sets étaient déjà renommés. J'ai mis à jour les noms de calques restés à l'ancien nom (15), les descriptions des sets et les 14 variables (renommées sur place, liaisons conservées, code syntax WEB).
- **Non tranché** : fond de l'item mixte (`surface` au repos, `background` au survol et à l'appui), à arbitrer avec la doctrine surface / background.

## 2026-11-26 — QuickActions sur la couche composant, bump tokens 0.47.0

**Décisions** (Axel) :

- **QuickActions et sa rangée** passent sur une famille de tokens dédiée `quick-actions.*` (tokens 0.47.0), en code et dans Figma (variables `quick-actions/*` de la collection `component`). La pastille d'icône reste un `IconTile`, la typographie reste sur `base/typography` et l'élévation sur le style d'effet `elevation/medium` dans Figma (une ombre n'est pas une variable).
- **Focus de la rangée** : `FocusRing` (position `outside`, offset 0, rond), comme les items de la BottomNav. Dans Figma, la variante `focused` est liée à `border/focused`.
- **Interlignage du libellé** : `line-height/ui/s` (20 px) dans Figma, comme le code. Figma était en `ui/m`.
- **BottomNav (Figma)** : la cellule `<BottomNav.Action>` est liée à `bottom-nav/spacing/item/padding-y` et `bottom-nav/radius/item`, le gap racine des variantes de `<BottomNavItem>` est à 0. `offset`, `cradle-ring` et les `badge-offset` restent non liés (positions absolues), laissé en l'état.
- **Bump tokens 0.47.0** : embarque le passage sombre de `bold` (600/500/400) et `boldest` (200/100/50) de la 0.45.0. Card bold comete et brand en texte inversé, `generateBrandTheme` aligné, stories Couleur, Welcome et guidelines du Button mises à jour.

## 2026-11-25 — Focus du Button inverted, icône du link-subtle, liaisons Figma du ❖ Button

**Décisions** (Axel) :

- **Anneau de focus du Button inverted** : `button.color.focus.border-inverted` = `border.focus-inverted` (tokens 0.43.0), en code et dans Figma.
- **Icône du `link-subtle`** : elle suit la couleur du bouton, comme Figma. Le code la forçait en `subtle`, ce qui la désaccordait du texte.
- **Figma** : toutes les propriétés du ❖ Button sont liées à la variable de leur variante (libellés des iconOnly, icônes masquées comprises, link pressed, fonds selected). Audit complet des 3150 variantes.

## 2026-11-25 — Button `inverted`

**Décisions** (Axel, tokens 0.42.0) :

- **Couleur `inverted`** dans chaque apparence du Button, pour une surface inversée (`surface.inverted`). Elle **suit le thème** (comme `text.inverted`), elle n'est pas fixe comme `on-dark-surface`.
- **Tokens** (proposition B) : `text.inverted` devient `text.inverted.default` avec `hovered` et `pressed` (cassant), `background.inverted.subtler.*` (contained) et `background.inverted.subtlest.*` (survol et appui des outlined et subtle), translucides pour rester justes sur tout fond inversé. Bordure de l'outlined en `border.inverted`, icônes en `icon.inverted`.
- **Figma** : variables sémantiques et `button/color/<apparence>/inverted/*` créées, `text/inverted` renommée `text/inverted/default` (les liaisons suivent). 210 variantes `color=inverted` clonées depuis `subtlest`, rangées sous `subtlest`, libellés ajoutés.

## 2026-11-25 — Retrait de Chromatic, `comete-logos` 0.15.1

**Décisions** (Axel) :

- **Chromatic est retiré** : workflow `chromatic.yml`, addon `@chromatic-com/storybook`, dépendance `chromatic`, `storybook/chromatic.config.json`, `CHROMATIC.md`, paramètres `chromatic` des stories `Bleed` et secret GitHub `CHROMATIC_PROJECT_TOKEN`.
- **`@aexae/comete-logos` 0.15.1** publié (peer `tokens` élargi à `>=0.17.0`) et adopté dans les trois workspaces. L'avertissement « unmet peer » disparaît.

**Contexte / raison** : personne ne validait les écarts visuels, et le plan ne couvrait pas le volume envoyé (615 stories par build, jusqu'à 31 builds par jour). Le check « UI Tests » restait en attente sur toutes les PR, ce qui habituait à ignorer un check. Le comportement reste couvert par les play functions jouées en Chromium par la CI, et Storybook est publié par `deploy-storybook.yml`. Conséquence assumée : plus de détection des régressions purement visuelles (piste de remplacement dans `TODO.md`).

## 2026-11-25 — Rattrapage des dépendances, `comete-logos` épinglé, kit Power BI migré

**Décisions** (demande d'Axel) :

- **Dépendances** montées à la dernière version dans les trois workspaces : `react` et `react-dom` 19.3.1, `react-aria-components` 1.22.1, `playwright` 1.65.1, `@testing-library/jest-dom` 8, `typescript-eslint` 8.74, `prettier` 3.10.1, `vite` 8.3.8, `globals`, `chromatic`, `@types/*`. **TypeScript 7 écarté** : `typescript-eslint` exige `<6.1.0`. Le kit Power BI passe de TypeScript 5.9 à 6.0.3 pour s'aligner.
- **Paquets `@aexae/*` épinglés à l'identique partout** (racine, Storybook, kit Power BI) : `comete-logos` 0.15.0 (plus de `latest`), `comete-icons` 0.14.0, `comete-design-tokens` 0.41.0.
- **Kit Power BI** migré vers ces versions : tokens renommés (`--text-*-default`, `--background-field-default`, `--surface-*`, `--icon-brand-default`), entités `comete-software` et `comete-company`, apparence `inverted`. Les couleurs en `rgba()` (tokens `disabled`) sont aplaties sur `--surface-default`, Power BI n'acceptant que des hex opaques.
- **Story `Table to list`** : l'assertion sur `align-self` devient géométrique (centre du trailing au-dessus du centre de l'item), Chromium 159 renvoyant `flow-start` pour `flex-start`.
- **Imports** : quatre `import React` passés en `import type` (règle `consistent-type-imports` plus stricte). Aucun changement de comportement, pas de bump de version.
- **Profil zsh** (hors dépôt) : le helper `_with_npm_token` est renommé `with_npm_token`, Claude Code excluant les fonctions préfixées `_` de son snapshot de shell.

**Contexte / raison** : retards relevés lors de la montée Storybook de la veille. Le kit généré diffère de celui livré au consultant, écarts listés dans `TODO.md`.

## 2026-11-25 — Warning en orange, suites de l'audit des tokens

- **Warning aligné sur Figma** (Axel) : toute la famille passe en `orange` (tokens 0.41.0,
  alpha.200). Figma n'a plus de palette `yellow` depuis le 20/11.
- **Primitives et couleurs brutes** (Skeleton, ScrollArea, Drawer, TimeDrumPicker) : remplacées
  composant par composant, pas de chantier dédié.
- **Dimensions en dur** : consignées dans `TODO.md`, traitées plus tard.

## 2026-11-25 — `boldest` sur toutes les familles de fond (tokens 0.40.0)

**Contexte** : question d'Axel sur le navy de `Card bold comete` (voulu, décision du 19/11) et
demande de vérifier que `boldest` existait pour toutes les familles. Il n'existait que pour
`comete` et `brand`.

**Décisions** (Axel) :

- **Créer `boldest` partout, fond seul** : `background.{neutral,success,warning,critical,
information,accent.*}.boldest.{default,hovered,pressed}`. Pas de `text` / `border` / `icon`
  `boldest` pour ces familles (évite de transformer `icon.success` etc. en groupes, cassant).
- **Valeurs miroir de comete** : 950 / 900 / 800, identiques en clair et en sombre, texte en
  `text.on-dark-surface` (13:1 à 16,8:1).
- **Card navy actionnable** : consigné dans `TODO.md` pour arbitrage, pas de changement.
- Variables Figma créées (collection `semantics`). Warning y suit `orange` faute de palette
  `yellow` dans Figma, écart noté dans `TODO.md`.

## 2026-11-24 — Storybook 10.6.8, ESLint 10 et `glob` forcé en 13

**Décisions** :

- **Storybook** 10.6.7 vers 10.6.8 (tous les paquets `@storybook/*`, `eslint-plugin-storybook`) et `@chromatic-com/storybook` 5.6.0.
- **ESLint** 9 vers 10 (`eslint` 10.15.0, `@eslint/js` 10.0.1), racine et Storybook. ESLint 9 est déclaré non supporté par ses mainteneurs. `eslint-plugin-react` et `eslint-plugin-jsx-a11y` n'ayant pas de version compatible, ils sont enveloppés par `fixupPluginRules` (`@eslint/compat`), couche de compatibilité officielle d'ESLint, plutôt que remplacés.
- **`glob`** : `overrides` `typed-css-modules>glob` en `^13.0.6` dans `pnpm-workspace.yaml`. `typed-css-modules` 0.9.1 est la dernière version et tire `glob` 10, déprécié. La version 13 était déjà dans l'arbre, il n'en reste qu'une.
- **Spotlight** : initialisation `= null` de `footerContent` retirée, signalée par la nouvelle règle `no-useless-assignment` (toutes les branches affectent la variable). Aucun changement de comportement, pas de bump de version.

**Contexte / raison** : `pnpm install` affichait `deprecated eslint@9.39.5` et `deprecated subdependencies: glob@10.5.0`. Les autres montées majeures disponibles (TypeScript 7, jest-dom 8) sont laissées de côté et listées dans `TODO.md`.

## 2026-11-24 — Figma : page « ◆ Exemples de pages »

**Décision** (demande d'Axel) : un exemple par device (desktop, tablette, mobile), chacun
construit avec les composants prévus : `BrowserPreview` > `Page` (variante du device) > corps de
page dans le slot `{children}`. La structure du template vient de `Page` (Banner, SideNav en
desktop, PageBar, PageToolbar, Page.Body). Les corps montrent les surfaces : zone sunken, cartes
et panneau raise, formulaire sur default, ModalDialog et voile (overlay) sur la tablette. Les
contenus sont des composants locaux `Slot content / Exemples / *` (Page desktop, Page tablette,
Page mobile, KPI, Mission, Résumé, Formulaire).

**Raison** : voir comment les composants s'affichent selon le device et la surface, et repérer
les écarts Figma / code (consignés dans TODO.md).

## 2026-11-24 — Welcome : boldest, IconTile, aide en Card, logo officiel

**Décisions** (demande d'Axel) :

- `boldest` ajouté aux nuanciers brand de la Welcome et de Foundation/Couleur (texte en
  `--text-on-dark-surface`).
- Pastilles d'icône des personas : `IconTile` (`comete`, `warning`, `small`, 32 px) au lieu de styles
  maison.
- Bloc d'aide : `Card appearance="bold" color="comete"` au lieu d'un `div` maison.
- « Récupérer une ressource » : la tuile navy maison autour du logo (héritée de la maquette Claude
  Design, absente de comete-logos, cassée en sombre) est remplacée par `<Logo format="icon" />`.

- Bouton « Écrire sur Teams » en `color="comete"` (plus `warning`, couleur d'état), avatars du
  bloc d'aide en `neutral` (lisibles sur le navy en sombre).
- Nouveau token `--border-on-dark-surface` (tokens 0.39.0) pour les filets du hero sur le navy
  fixe.

**Raison** : n'utiliser que les composants et tokens du DS dans les stories.

## 2026-11-24 — BottomNav en réduction / agrandissement, easing emphasized, Snackbar announcement, liens inline

**Décisions** (Axel, tokens 0.37.0) :

- **BottomNav** : pas de glissement. La pastille de l'item quitté se réduit et disparaît pendant que celle de l'item choisi s'agrandit depuis son centre (échelle 0,6 à 1 et fondu), en 100 ms (`--duration-fast`) sur `--easing-emphasized`. Modèle de l'indicateur actif de la barre de navigation Material 3. Sur une barre basse l'œil suit le doigt, une forme qui traverse l'écran n'apporte rien. Plus de mesure JavaScript : un pseudo-élément par item.
- **`easing.emphasized`** = `cubic-bezier(0.23, 1, 0.32, 1)` (validé par Axel) : ease-out franc, réservé aux indicateurs de sélection. Utilisé par la BottomNav et la pastille glissante de la SideNav.
- **Snackbar** : `discovery` devient `announcement`, comme le Banner. Un seul nom pour la nouveauté sur les deux composants (ADR 0002, points 1 et 2 tranchés). Figma : variante renommée, fond et texte liés aux tokens de thème (`background/accent/purple/bold/default`, `text/inverted`, `icon/inverted`) au lieu des variables DEPRECATED-snackbar discovery, icône `New`.
- **Liens dans un paragraphe** : ce sont des `Button appearance="link" isInline`, noirs soulignés. La couleur `link` de `Text` est retirée (elle colorait du texte sans en faire un lien, et en bleu). Les liens des guidelines Storybook suivent le même style.
- **Storybook** : les liens `/…` des stories sont neutralisés au niveau du document (après les handlers React) pour qu'un clic sur un item de nav sélectionne sans quitter la story.

## 2026-11-20 — Button link souligné au repos, Banner announcement violet, pastille glissante des navs

**Décisions** (Axel, tokens 0.35.0) :

- **Button `link`** : souligné au repos (Axel a remis l'underline en default dans Figma). Couleur neutre = texte courant (`text.default.*`). `link` subtle et subtlest reçoivent leurs états `pressed` (variables créées par Axel dans Figma). Figma : compact et touch alignés sur default (soulignés au repos), code syntax des deux `pressed` corrigée.
- **Banner** : `announcement` et `discovery` avaient le même rôle. `discovery` est renommé `announcement` (violet accent, icône `New`) et l'ancien announcement noir est supprimé, dans Figma et dans le code. Figma : textes de toutes les variantes liés à leur token `banner/color/<apparence>/text` (critical était lié à `text/inverted`, sombre en thème sombre sur le rouge), stickers complétés par success et information.
- **SideNav et BottomNav, transition de sélection** : une pastille unique glisse vers l'item sélectionné, modèle des onglets « sliding highlight » (Vercel, Linear) et de l'indicateur actif Material 3. Durée 200 ms (`--duration-normal`), plage recommandée pour un indicateur d'onglets (150 à 300 ms), sur `--easing-default`. Le glissement n'a lieu qu'au changement de sélection : un redimensionnement (bascule rail) replace la pastille sans transition pour qu'elle colle à l'item. `prefers-reduced-motion` coupe tout.

**Contexte / raison** : report des corrections Figma d'Axel, et demande d'une transition « smooth et rapide ». Une courbe plus marquée (ease-out fort `cubic-bezier(0.23, 1, 0.32, 1)`) demanderait un nouveau token d'easing : proposé à Axel, non créé sans son accord.

## 2026-11-20 — `--background-field-default` et `--surface-inverted` (tokens 0.36.0)

**Décision** (Axel) : `background.default` est renommé `background.field` côté tokens, parce que depuis la doctrine surface vs background « fond par défaut » se confondait avec `surface.default`. Le DS suit : InputContainer, Checkbox, Switch et Badge consomment `--background-field-default` (remplissage des champs et contrôles). `--background-default-inverted` devient `--surface-inverted` (surface opposée au thème, stories Logo). Aucun changement visuel.

## 2026-11-20 — `--surface-*` hors de `background`, Checkbox et Switch sur `background.default`

**Décisions** (Axel, tokens 0.34.0) :

- **Doctrine surface vs background** validée : surface = ce sur quoi on pose du contenu (profondeur, sans sens) ; background = ce qu'un composant peint pour dire quelque chose (emphase, statut, marque). La famille `background.surface.*` sort de `background` et devient `surface.*`, aplatie (plus de niveau `elevation`, qui désigne déjà les ombres). Le DS migre ses 36 fichiers consommateurs sans changement visuel.
- **Checkbox et Switch** : le fond non coché de la case et le pouce du Switch passent de `--surface-default` à `--background-default-default`, comme leurs variables Figma (`DEPRECATED-input/color/background/default` et `button` du Switch). Un contrôle n'est pas une surface. Seul le thème sombre change (cool-grey 950 au lieu de 900).
- **Badge et AvatarGroup gardent `--surface-default`** pour l'anneau de découpe et la bordure de chevauchement : ils imitent la surface sous l'élément, c'est bien une surface.
- **Cadre « Dark background » de la page Spinner (Figma)** : relié par Axel à `surface/default` en mode sombre, conforme à la doctrine (c'est la page en thème sombre, le spinner y est posé).

**Contexte / raison** : voir DECISIONS du repo tokens (0.34.0). Les DS de référence séparent tous couches et remplissages ; la séparation devient lisible dans le nom.

## 2026-11-20 — on-light-surface / on-dark-surface, critical bold, disabled en opacité

**Décisions** (Axel) :

- `on-warning` devient `on-light-surface` et `on-comete` devient `on-dark-surface` (texte,
  icône, couleur d'Icon). Le nom décrit la surface fixe, plus une famille de couleur.
- `background.critical.bold` vaut red 600 dans les deux thèmes : tout texte ou icône posé
  dessus utilise `on-dark-surface` (blanc fixe), pas `inverted` (encre en sombre).
- Banner : apparence `discovery` (accent purple, icône `New`), message en medium, token de
  taille d'icône.
- SideNav et BottomNav : le disabled suit le standard opacité, sans couleur dédiée. Plus
  aucun usage de `--text-disabled` / `--icon-disabled` dans ces composants.
- Valeurs brutes portées par les tokens de composant (240, 72, 160 px) quand l'échelle n'a
  pas le cran.
- Règle permanente : aucun nouvel usage d'un élément déprécié (token, variable Figma,
  composant), même via un alias. Arbitrage d'Axel si besoin.

## 2026-11-20 — `icon.on-comete` sur Card bold comete / brand, voiles

**Décision** (Axel) : création de `icon.on-comete` dans les tokens (0.32.0), blanc fixe dans les
deux thèmes, modèle de `icon.on-warning`. `Card` `bold` en `comete` ou `brand` le pose sur
`--icon-default`, `--icon-subtle` et `--icon-subtlest`, comme le texte en `text.on-comete`.

**Raison** : les icônes de ces cartes restaient en `icon.inverted`, qui suit le thème et devient
encre en sombre, illisible sur le navy fixe.

**Voiles** (tokens 0.32.0, détail dans `comete-design-tokens/DECISIONS.md`) : `blanket` seul
voile plein écran, `background.surface.mask.{default,hovered,pressed}` voile local en grey-alpha,
`interaction.*` et `background.alpha.default` supprimés. Aucun changement de code DS, rien ne les
consommait.

**Storybook Icon** : la liste des couleurs du control est maintenue à la main et doit rester
identique au type `IconColor` de comete-icons, triée. Elle avait pris du retard sur 0.12.0.

## 2026-11-20 — Tokens de composant Banner, Page, SideNav, BottomNav

**Décision** (demande d'Axel) : ces composants lisent leurs tokens de composant (tokens
0.31.0) au lieu des tokens sémantiques, avec des valeurs reprises du code (rendu
inchangé). Les écarts avec Figma (SideNav, BottomNav, PageBar, Banner) ne sont pas
tranchés : ils sont listés dans le TODO du dépôt tokens. Le disabled du BottomNavItem
passe par `--bottom-nav-color-item-*-disabled`, qui aliasent encore `text.disabled` et
`icon.disabled` (dépréciés) : la référence de `deprecatedDisabledTokens.test.ts` perd son
entrée BottomNavItem, la dette est suivie côté tokens.

## 2026-11-20 — text.on-comete pour les surfaces navy fixes, icon.bold aligné sur Figma

**Décision** (Axel, suite aux faiblesses du lot A des descriptions) : nouveau token
`text.on-comete` (blanc fixe, modèle de `text.on-warning`) pour tout texte posé sur
`surface.comete` ou `*.boldest`, qui sont navy dans les deux thèmes. `Card bold comete /
brand` et la page Welcome l'adoptent. `icon.bold` suit Figma (950 clair, 50 sombre).
Les icônes de `Card bold comete` restent en `icon.inverted` : un `icon.on-comete` serait
le pendant logique, à créer si validé.

## 2026-11-19 — Button brand et accent, polices Noto Sans et Noto Sans Mono

**Décisions** (Axel) :

- Le code et Figma doivent être synchronisés : le Button reçoit `brand` et les 5 accents, déjà présents dans le set Figma (alpha.188). `outlined` et `subtle` gardent un texte fixe au survol pour toutes les couleurs.
- Seules Noto Sans et Noto Sans Mono subsistent (tokens 0.29.0). Storybook charge ces deux familles au lieu de Poppins. Tout usage d'un token de police dans le DS ajoute la famille générique en repli (`monospace`, `sans-serif`).

## 2026-11-19 — Chromatic : token hors du dépôt, projet sur le compte aexae

**Décisions** (demande d'Axel) :

- `projectToken` retiré de `storybook/chromatic.config.json`. La CI utilise le secret
  `CHROMATIC_PROJECT_TOKEN`, le local la même clé dans `.env` (ignoré par git).
- Les tests visuels passent du projet `Naxit/comete-design-system` (compte perso) au
  projet `comete-design-system` du compte Chromatic `aexae`.

**Raison** : le token était en clair dans un fichier commité, et le projet consommait le
quota du compte personnel.

## 2026-11-19 — Majeures de la racine : Vite 8, tsup 9, jsdom 31, TypeScript 6

**Décisions** (demande d'Axel) :

- `vite` 7 → 8, `@vitejs/plugin-react` 4 → 6, `tsup` 8 → 9, `jsdom` 29 → 31,
  `@testing-library/jest-dom` 6 → 7, `typescript` 5.9 → 6.0.
- `scripts/plainify-css.mjs` et `scripts/smoke-dist.mjs` acceptent les deux noms de
  chunk de locals (`X.module.css.js` et `X.module.js`). `plainify-css` échoue désormais
  si des feuilles sont renommées sans qu'aucun import soit réécrit.
- Quatre assertions `toHaveStyle` (FocusRing, ScrollArea) lisent le style inline.
- `storybook/virtual-modules.d.ts` déclare `@aexae/comete-design-tokens/css`.
- TypeScript reste en 6.0 : la 7 est refusée par `typescript-eslint`.
- Correctif du peer tokens (`>=0.17.0`) préparé dans `comete-icons` et `comete-logos`,
  non commité, non publié.

**Contexte / raison** : Vite 8 passe à Rolldown, qui nomme autrement les chunks des CSS
Modules. Sans adaptation, le build sortait un dist dont chaque composant importait une
feuille `X.module.css` renommée entre-temps : paquet non stylé, et `smoke-dist` ne
trouvait plus rien à contrôler. Validé par build, `publint`, lint, Prettier, `tsc`,
tests unitaires et 613 tests de stories. CSS et exports du dist comparés à l'ancien :
identiques.

## 2026-11-19 — Paquets Comète en `latest`, Vitest 5 et majeures du Storybook

**Décisions** (demande d'Axel) :

- `@aexae/comete-design-tokens`, `comete-icons` et `comete-logos` passent en `latest`
  dans les `devDependencies` racine et dans `storybook/package.json`. Le lockfile fige
  toujours la version installée : la montée se fait par `pnpm update -r "@aexae/*"`.
- Les `peerDependencies` publiées du DS gardent une plage explicite (`^0.23.0` pour les
  tokens) : c'est ce que lisent les applications consommatrices, `latest` n'y a pas de
  sens.
- `comete-illustrations` reste épinglé : le paquet n'a pas de dist-tag `latest`.
- `tools/powerbi-kit` reste sur logos 0.12.4 et tokens ^0.13.0 (voir `TODO.md`).
- `vitest` 4 → 5 à la racine et dans Storybook, avec `@vitest/browser*` 5. Ajout de
  `src/vitest-jest-dom.d.ts` pour retyper les matchers jest-dom.
- Storybook : `chromatic` 15 → 18, `@storybook/addon-designs` 11 → 12,
  `@types/node` 25 → 26.
- `eslint` reste en 9 : la 10 fait planter `eslint-plugin-react`.

**Contexte / raison** : Axel ne cible jamais une autre version que la dernière pour les
paquets Comète. Validé par build, lint, Prettier, `tsc` et tests (1379 / 1380 unitaires,
613 stories). Le test restant, `cssTokens.test.ts`, attend la publication des tokens 0.24.0.

## 2026-11-19 — Storybook 10.6.7 et messages de démarrage

**Décisions** (demande d'Axel : mettre à jour Storybook et corriger le message au lancement) :

- `storybook`, `@storybook/addon-a11y|docs|vitest`, `@storybook/react-vite` et
  `eslint-plugin-storybook` passent de 10.5.8 à 10.6.7. `@storybook/addon-mcp` passe de
  0.7.0 à 10.6.7 : l'addon est désormais versionné avec Storybook.
- `.storybook/main.ts` importe `./welcomeReleases.ts` avec son extension, et
  `storybook/tsconfig.json` active `allowImportingTsExtensions`. Storybook avertissait
  au démarrage d'un import sans extension.
- `.storybook/vitest.setup.ts` ne fait plus `setProjectAnnotations` : l'addon vitest
  applique les annotations seul depuis 10.3 et le signalait à chaque lancement des tests.
- `**/.claude` ajouté à `.prettierignore` : les réglages locaux de Claude Code faisaient
  échouer `pnpm format:check` en local.

**Contexte / raison** : périmètre limité à Storybook pour garder une mise à jour sans
risque. Validé par lint, `tsc`, Prettier et les 613 tests de stories en Chromium.

## 2026-11-19 — Réglages Claude Code du Storybook : retrait de la règle `mcp__*`

**Décision** (choix d'Axel) : suppression de `"mcp__*"` dans `permissions.allow` de
`storybook/.claude/settings.local.json`, sans la remplacer par des règles par serveur.

**Contexte / raison** : Claude Code refuse un joker sur le nom de serveur en `allow`
(seul `mcp__<serveur>__*` est accepté) et ignorait la règle avec un avertissement. Le
fichier est en `bypassPermissions`, les outils MCP passent donc déjà sans confirmation :
le retrait ne change aucun comportement.

## 2026-11-19 — Tokens disabled sémantiques dépréciés, garde contre les nouveaux usages

**Décision** (demande d'Axel) : `--background-disabled-default`, `--text-disabled`,
`--border-disabled` et `--icon-disabled` sont dépréciés (tokens 0.24.1, variables Figma
`DEPRECATED-…`). Le test `src/tokens/deprecatedDisabledTokens.test.ts` fige leurs 73
usages restants dans 24 composants : tout nouvel usage fait échouer la CI, et chaque
migration vers `--<composant>-opacity-disabled` retire son entrée. Liste vide = tokens
supprimables.

**Contexte / raison** : le disabled passe par l'opacité. À la migration, deux pièges :
opacités imbriquées (0,38 × 0,38, soit environ 14 %) à éviter en ne posant l'opacité
qu'à un niveau, et contraste qui dépend du fond (sans exigence WCAG pour un élément
désactivé).

## 2026-11-19 — Tokens de composant nommés par catégorie, disabled en opacité, Avatar et AvatarGroup

**Décisions** (demandes d'Axel) :

- **Nommage `<composant>/<catégorie>/…`** (`color`, `size`, `spacing`, `radius`,
  `opacity`, `border-width`), aligné sur Figma. Button :
  `--button-contained-default-*` devient `--button-color-contained-neutral-*`,
  `--button-size-<densité>-{padding-x,padding-y,gap}` devient
  `--button-spacing-<densité>-*`, `--button-size-<densité>-radius` devient
  `--button-radius-<densité>`. `default` devient `neutral` pour toutes les apparences.
  Avatar : `--avatar-color-<couleur>-{background-*,text,icon}`,
  `--avatar-size-<taille>-{container,icon}`, `--avatar-radius`.
  AutosaveIndicator : `--autosave-indicator-color-*`, `--autosave-indicator-spacing-gap`.
- **link-subtle neutral aligné sur Figma** : repos et appui en `text-default`, survol
  en `text-subtle-hovered` (le code utilisait `text-subtle` aux trois états).
- **Disabled = opacité (option A)** : `--button-opacity-disabled` et
  `--avatar-opacity-disabled` aliasent `--opacity-disabled`. Dans Figma, la collection
  `base/opacity` passe en pourcentage (38) : Figma lit l'opacité en 0-100, le code en
  fraction (0,38). Les 22 composants sur les couleurs `*-disabled` seront migrés un
  par un après la livraison du Button et de l'Avatar.
- **AvatarGroup** : l'épaisseur de l'anneau (`--avatar-group-border-width-*`) et le
  chevauchement (`--avatar-group-spacing-overlap-*`, marge négative de 25 % du
  diamètre) sont des tokens, posés par taille sur le groupe. L'anneau prend la couleur
  du fond du conteneur via `borderColor` : pas de token de couleur (un token de fond
  sur une bordure serait incohérent), blanc brut #FFFFFF dans Figma. Hors groupe, un
  `borderColor` ne dessine plus d'anneau.
- **Avatar** : un seul `--avatar-radius` (rond, l'apparence carrée a disparu du code
  en avril 2026, #65). L'icône suit la couleur de l'avatar (`--avatar-icon-color`,
  posée par la classe de couleur ou la sélection) au lieu de rester `icon-default`.
  Taille d'icône portée par le CSS. Une seule lettre en xsmall et small, sauf pour un
  compteur `+N`, affiché en entier. L'état selected n'affiche plus l'anneau de focus,
  réservé au focus clavier : il se lit au fond `--avatar-color-selected-*`. Exception
  (demande d'Axel) : sur une photo chargée, qui cache ce fond, l'anneau de focus marque
  la sélection (code et Figma).
- **Toute propriété tokenisable pointe sur un token** (code et Figma). Si le token
  manque, on s'arrête et on demande l'accord avant de le créer.
- **Figma** : nouveau ❖ Avatar (20406:6274, 630 variantes : `size` × `color` ×
  `state` × `content`), nouvelle page ❖ AvatarGroup (set 20414:31920, 7 tailles,
  avatars exposés, propriété `overflow`). Les instances de l'ancien Avatar et de
  l'ancien Button sont migrées, l'ancien set Avatar est supprimé.
- **Livraison autonome** : Claude peut livrer seul un travail terminé et validé, sans
  attendre « livre » (branche + PR conservées sur le DS).

**Contexte / raison** : `button/color/…` ou `button/spacing/…` identifie la nature d'un
token dès son nom. L'opacité garde la teinte du composant désactivé sans multiplier
les tokens de couleur.

## 2026-11-18 — Button en chargement : `isPending` plutôt que `isDisabled`

**Décision** : `isLoading` passe `isPending` à React Aria (1.17) au lieu de `isDisabled`.
Le bouton garde sa couleur, reste focusable, bloque l'appui et le survol.

**Contexte / raison** : remarqué par Axel dans la story Spinner › In Button (bouton
comete bleu pâle au lieu de blue600). `isDisabled` posait `data-disabled`, donc
l'opacité désactivée, alors que Figma dessine l'état loading en couleur pleine.
Effet de bord pour les consommateurs : `data-disabled` n'est plus présent en
chargement (sélecteurs CSS ou tests qui s'y fiaient).

## 2026-11-18 — Composant Spinner, tokens spinner, typo et icônes du Button par densité

**Décisions** (demandes d'Axel) :

- **`Spinner`** créé dans le DS sur le dessin du ❖ Spinner Figma (3499:129936). Il
  remplace les trois SVG locaux de `Button`, `TextField` et `Select`. Taille `fill` ajoutée
  côté code (absente de Figma) pour que le Button le dimensionne à sa taille d'icône. Le
  ❖ Spinner Figma n'a pas de taille 32 px : l'instance du Button lie sa taille à
  `button/size/*/icon`.
- **Tokens de composant spinner** en remplacement des `DEPRECATED-spinner/*` :
  `spinner/size/{xsmall,small,medium,large,xlarge}` (size100 / 200 / 300 / 600 / 1200) et
  `spinner/color/{default,inverted}` (icon/default, icon/inverted). Créés dans la
  collection Figma `component` et dans `tokens/component/spinner/tokens.json`. ❖ Spinner
  et l'animation sont rebranchés dessus. Les variables `DEPRECATED-spinner/*` restent
  (usages éventuels hors Spinner non audités).
- **Labels du Button** : Body/S/Medium en compact, Body/L/Medium en touch (Body/M en
  default), dans le code et sur les 1960 variantes compact et touch. Les styles
  « Underline » et « Underline Subtle » des liens n'existaient qu'en M : quatre styles
  créés sur le même modèle (`Body/{S,L}/Medium Underline`, `… Underline Subtle`).
- **Icônes des contrôles 16 / 24 / 32 px** (avant : 16 / 20 / 24), jugé plus harmonieux.
  `control/icon/default` → size300, `control/icon/touch` → size400 (Figma et tokens).

- **Spinner en comète** (code seulement, en itération avec Axel, Figma ensuite) :
  inspiré de loading-ui « Comet spinner », dont la queue est faite de 5 `box-shadow`
  disjointes. Redessiné en SVG en une seule forme pleine, en écho au logo : enveloppe
  d'un cercle qui glisse sur l'orbite en rétrécissant jusqu'à une pointe effilée (pas
  de col entre tête et queue). Rythme repris de la référence (rotation `ease`, queue
  0 → 84° à 38 % → 0, `ease` entre étapes) sur 85 % d'un cycle de 2 s, puis pause de
  la tête en haut. Rotation (`animateTransform`) et contour (`animate d`, 54 images)
  en SMIL sur une seule horloge, compatible Safari. Le modèle « traînée » (queue liée
  à la vitesse) a été essayé puis écarté au profit du rythme de la référence.
  Apparence `comete` : dégradé linéaire du logo dans le repère de la comète, via les
  tokens `--spinner-color-comete-{light,dark}` (alias de `--logo-comete-gradient-*`,
  créés avec accord d'Axel, aussi dans Figma). Tête dessinée en vrai `<circle>` : le
  contour animé, polygonal pour SMIL, rendait une tête facettée pendant la pause.
  Mouvement réduit : comète figée tournée en CSS.

**Contexte** : l'icône de 32 px remplit exactement la hauteur utile du touch (48 − 2 × 8)
et celle de 24 px celle du default (32 − 2 × 4). Le spinner suit la même taille.

## 2026-11-18 — Spinner du Button aligné sur les tailles d'icône

**Décision** : le spinner `isLoading` prend `--button-icon-size` (16 / 20 / 24 px selon la
densité) au lieu d'un svg fixe de 24 px. Dans Figma, les 420 spinners du `❖ Button
(rebuild)` sont liés à `button/size/*/icon` (ils faisaient 12 / 14 / 16 px).

**Contexte / raison** : demande d'Axel. Code et Figma divergeaient, et aucune des deux
tailles ne suivait un token.

Puis, à la demande d'Axel, les 420 calques de spinner sont remplacés par des instances du
❖ Spinner Figma (3499:129941), taille liée à `button/size/*/icon` et couleur de l'arc liée
à la variable de texte de chaque variante.

## 2026-11-18 — Padding horizontal touch : retour dans l'échelle `control`

**Décision** : `control/padding-x/touch` passe à `space200` (16 px) pour tous les
contrôles, et `button/spacing/touch/padding-x` en redevient l'alias (Figma par Axel,
tokens 0.22.0, DS alpha.178). Remplace l'exception du 2026-10-21.

**Contexte / raison** : la couche `control` n'a d'intérêt que si tous les contrôles la
consomment. La règle padding X ≥ 2 × padding Y reste respectée (16 contre 8). Les champs
touch passent de 12 à 16 px.

## 2026-11-18 — Button : icônes 16 / 20 / 24, audit Figma des corrections manuelles, livraison alpha.177

> Reporté le 05/12/2026 depuis la branche `journal-2026-11-15`, jamais fusionnée. Le set
> `❖ Button (rebuild)` s'appelle aujourd'hui `❖ Button`.

**Décisions** :

- **Tailles d'icône 16 / 20 / 24 px** (compact / default / touch), demandé par Axel. Tokens
  `control.icon.*` modifiés dans comete-design-tokens (publié en **0.21.0**, tag `v0.21.0`), et
  variables Figma `control/icon/compact` → `size200`, `control/icon/default` → `size250`.
- **Livraison alpha.177** (PR #356, squash, tag `v1.0.0-alpha.177`, publish vert) : correctif
  `.icon` (consomme `--button-icon-size`) + bump tokens 0.21.0 (root + Storybook).
- **Audit Figma après les corrections manuelles d'Axel**, complété sur les 2940 variantes :
  - hauteur liée à `button/size/<densité>/height` (manquait sur les états non `default` en
    compact et touch, soit 840 variantes), largeur et hauteur liées pour toutes les icon-only ;
  - gap lié à la variable de sa densité (les icon-only compact et touch pointaient `default`) ;
  - booléens `iconBefore` / `iconAfter` reliés sur toutes les variantes texte (manquaient sur
    six couleurs en default et sur les états non `default` en compact et touch). Sur les
    icon-only, seul le swap reste relié : le booléen `iconAfter` qui y traînait (120 variantes)
    est retiré, une icon-only n'affiche qu'une icône ;
  - instances d'icône liées à `button/size/<densité>/icon` partout (aucune ne l'était) ;
  - colonnes touch texte réalignées sur la colonne icon-only touch corrigée par Axel (six
    colonnes à +12 px, plus une variante isolée `link/information` à +32 px).
    Vérification finale : 0 écart, 0 superposition, une seule ordonnée par densité et par ligne.
- **Méthode** : environ 1 s par variante (la liaison de taille d'icône domine). Lots de 60 à 80
  avec garde de temps à 100 s, quatre appels en parallèle, puis balayage des restes. Un lot sans
  garde (980, puis 245) est annulé en bloc par Figma.

**Faiblesses relevées** : spinner non tokenisé, padding touch 16 vs 12, Chromatic en attente de
quota. Toutes traitées depuis (Spinner et padding touch le 18/11, Chromatic retiré le 25/11).

## 2026-11-16 — Figma ❖ Button rebuild : symétrie complète avec le code (2940 variants), repointage, suppression de l'ancien set, icône par densité

> Reporté le 05/12/2026 depuis la branche `journal-2026-11-15`, jamais fusionnée. Le set
> `❖ Button (rebuild)` s'appelle aujourd'hui `❖ Button`.

**Contexte** : suite de la migration (voir ci-dessous), Axel a demandé de combler le trou du
rebuild, de supprimer l'ancien set et a signalé que l'icône ne suivait pas la densité en code.

**Décisions** :

- **Symétrie complète** (choix Axel parmi 3 périmètres) : le set `19940:889` couvre désormais
  5 appearances × 14 couleurs × 3 densités × 7 états × 2 iconOnly = **2940 variants** (+1890).
  Génération en 27 lots de 70 par clonage : états icon-only (disabled/loading/selected) clonés
  depuis l'état texte puis convertis en carré 32 (icône visible sauf loading, label masqué,
  `icon/selected` déjà porté par le vecteur) ; densités compact/touch clonées depuis l'état en
  density default puis géométrie appliquée (texte : pad 0/4 et 8/16, rayons 4/8, hauteurs 24/48,
  largeur hug ; icon-only : 24/48, icônes 16/24, rayons 4/8). Spinner `loading` mis à l'échelle
  12 / 14 / 16. Un lot de 210 a échoué (limite d'exécution), d'où 70 par appel.
- **Grille à 42 colonnes** (appearance-major en lignes inchangée) : `false` default 40..1000
  (pas 160), compact 1220..1940 (120), touch 2140..3100 (160) ; `true` default 3300..3780 (80),
  compact 3940..4324 (64), touch 4484..5060 (96). Existant déplacé en x uniquement. Set 5148 ×
  4412, bandeau de colonnes reconstruit (50 libellés : iconOnly, density, état).
- **Repointage** des 4 instances repliées lors de la migration vers leurs variantes exactes
  (`3280:34163`, `3280:32985` → compact/focus icon-only ; `4238:5965`, `4254:21496` → disabled
  icon-only). Plus aucun repli.
- **Suppression de `❖ _Button (deprecated)` `213:725`** (0 instance re-vérifié) : `remove()`
  l'a détaché de sa page (plus aucun COMPONENT_SET sur la page) mais le nœud reste résolvable,
  `parent: null` : comportement Figma pour un composant publié, il disparaîtra à la prochaine
  publication de la bibliothèque.
- **Icône par densité (code)** : ce n'était ni une copie périmée ni une régression 0.20.0 :
  depuis alpha.175, `.icon` déclarait `--button-icon-size` par densité sans jamais la consommer
  (ni `width` ni `height`, le svg à 100 % retombait sur `size=24` de l'Icon). Correctif : `.icon
{ width/height: var(--button-icon-size) }` (validé build, 1353 tests, lint, Prettier,
  Storybook lint/tsc + 606 tests). Non commité, sur `main`. Point ouvert : les tokens
  `--control-icon-*` valent 20 / 24 / 24 alors que le Figma rebuild est à 16 / 20 / 24 (repo
  tokens, décision Axel).
- **pnpm v11** : rafraîchir la copie `file:` du DS pour Storybook exige `rm -rf node_modules
storybook/node_modules && pnpm install` (supprimer la seule entrée du store ne suffit plus).

**Validation** : 2940 clés uniques, 0 manquante, 0 collision (x,y), 70 par combinaison, 42
colonnes, capture du frame annoté.

## 2026-11-15 — Figma : migration des 568 instances Button deprecated → rebuild

> Reporté le 05/12/2026 depuis la branche `journal-2026-11-15`, jamais fusionnée. Le set
> `❖ Button (rebuild)` s'appelle aujourd'hui `❖ Button`.

**Contexte** : après la livraison alpha.176, bascule de toutes les instances du set
`❖ _Button (deprecated)` (`213:725`, 630 variants) vers `❖ Button (rebuild)`
(`19940:889`, 1050 variants). Inventaire par `getInstancesAsync` : 568 instances (et non
~1150), dont 322 imbriquées dans d'autres composants maîtres (pickers, PageHeader,
TopNavigation...).

**Décisions de mapping** (Axel) : l'ancienne `appearance` combinée se scinde en
`appearance` + `color` (`neutral` → `default`) ; `state` + `isDisabled/isLoading/isSelected`
fusionnent dans `state` (priorité disabled > loading > selected, jamais combinés en
pratique) ; `spacing` → `density` avec **`none` → `compact`** ; l'unique `accent` est
**déduit du fill réel** de chaque instance : les 2 seules instances accent sont violettes
(`#5e4db2`, `#d1d4f4`) → `accent-purple`. Label, `iconBefore/After` et swaps d'icône sont
relus avant `swapComponent` puis réappliqués sur les nouveaux IDs de propriété.

**Repli** : le rebuild n'a ni icon-only `disabled/loading/selected`, ni `compact/touch`
hors `state=default`. Règle appliquée : garder la densité, ramener l'état à `default`.
4 instances concernées (toutes icon-only `subtle`) : `3280:34163`, `3280:32985`
(compact + focus), `4238:5965`, `4254:21496` (disabled). À repointer si ces variantes
sont ajoutées au rebuild (cf. TODO).

**Exécution** : pilote de 12 instances, relecture structurelle (composant maître dans le
rebuild, labels réels conservés), puis passage idempotent sur les 556 restantes. Résultat :
568/568, 0 erreur, 552 exactes + 4 replis, 0 instance restante sur l'ancien set. L'ancien
set n'a pas été supprimé (décision à prendre, cf. TODO).

## 2026-11-15 — Livraison tokens 0.20.0 (alpha.176) + correctif Card

**Contexte** : livraison de la migration `@aexae/comete-design-tokens` 0.20.0
(branche `tokens-0.20.0`, PR, rebasée sur `origin/main` qui avait avancé de 2
commits — #351 Icon Explorer, #352 sidenav). Conflit résolu sur
`Icon.stories.tsx` (version Icon Explorer conservée + renommage des tokens texte).

**Décision / correctif** : au contrôle anti-régression (scan src + storybook des
tokens texte obsolètes), `Card.module.css` s'est révélé **oublié** par la
migration : ses surcharges locales `--text-default/subtle/subtlest` (variantes
`bold`/`warning`/désactivée) redéfinissaient l'**ancien** nom, devenu mort en
0.20.0 (`--text-<nom>-default` vaut un hex littéral, ne lit pas `--text-<nom>` ;
les composants texte descendants lisent le nom suffixé). Non détecté par le
garde-fou `cssTokens.test.ts` (une déclaration locale reste « valide »). Corrigé :
surcharges renommées en `--text-<nom>-default`. Les surcharges `--icon-*` restent
(tokens icônes non restructurés). Validé : build + 1353 tests + lint + format +
Storybook (lint/tsc) verts.

**CI (après push)** : un seul échec, le test de story `PageBar` « Long title » en Chromium (`scrollWidth > clientWidth` faux, 1030 = 1030) : le titre de ~100 caractères tombait exactement à la largeur de la boîte en CI, non reproductible en local (606 tests verts). Cas limite déjà marginal, probablement basculé par la gouttière de Bar unifiée (16 → 12 px sous 1200 px, +8 px de boîte). Décision : conserver le contrat (ellipsis, débordement réel, nom accessible) et rendre le débordement non ambigu avec un titre très supérieur à toute largeur de Bar (constante `LONG_TITLE`, commentaire REASON).

## 2026-11-15 — Figma ❖ Button rebuild : uniformisation, redistribution et _Variant labels

**Contexte** : suite à l'ajout des 140 variants `iconOnly` compact/touch (voir
entrée ci-dessous), trois finitions demandées par Axel sur le set `19940:889`.

**Décisions** :

- **Uniformisation des labels icon-only** : les labels (masqués) des variantes
  `iconOnly=true` de type `link` / `link-subtle` portaient encore `Underline` /
  `Underline Subtle`. Passés en `Body/M/Medium` comme les autres icon-only (168
  labels), via la procédure sûre détacher→styler→relier (cf.
  [[feedback_figma_linked_text_prop_bug]]) avec garde-fou anti-propagation sur
  labels témoins. Au passage, les clones compact/touch (contained/outlined/subtle
  inclus) ont été reliés à la propriété `✏️ label` qu'ils avaient perdue : tous
  les labels icon-only sont désormais uniformes (Medium + liés).
- **Redistribution** : les 140 nouveaux variants, posés en bloc brut à droite,
  ont été rangés dans la grille du set en 2 colonnes propres (compact puis touch),
  juste après les colonnes icon-only par état. Set resserré de 2907 à 2148 de
  large (contenu de x=40 à x=2108).
  - **Correctif (2026-11-15, 2e passe)** : la grille du set est **appearance-major**
    (5 groupes contained → outlined → subtle → link → link-subtle, 14 couleurs
    chacun, gouttière de +32 px entre groupes), et non color-major. La 1re
    redistribution avait placé compact/touch en color-major → décalage avec les
    lignes. Chaque variante compact (x=1982) / touch (x=2060) a été réalignée sur
    le `y` de la variante icon-only `default` (x=1640) de **même couleur +
    appearance** (lookup direct, robuste aux gouttières). Vérifié : 70/70 compact
    et 70/70 touch alignés sur la référence. Les labels verticaux et le wrapper
    « Button + Labels » (façon Tag) ont été repris côté Axel entre-temps.
- **\_Variant labels** (format « axes résumés » choisi par Axel) : ajout de deux
  bandeaux façon `Figma parts / _Variant labels` (style Noto Sans Mono gris
  `text/subtlest`), détachés pour s'aligner sur la grille irrégulière. Bandeau
  colonnes inséré en flux au-dessus du set (en-têtes `iconOnly=false/true`,
  sous-groupes `états` / `densités`, nom de chaque colonne) ; bandeau lignes en
  enfant absolu à droite du set (14 couleurs centrées sur chaque groupe de 5
  lignes + légende des 5 appearances).

**Validation** : captures (vue d'ensemble + frame annoté), lecture des positions
(colonnes alignées, 14 labels couleur espacés de 300 px), témoins de style
inchangés (aucune propagation).

## 2026-11-15 — Figma ❖ Button rebuild : density compact/touch pour iconOnly

**Contexte** : le set `19940:889` n'avait les variants `iconOnly=true` qu'en
`density=default` (280), compact et touch manquaient (contrairement à
`iconOnly=false` qui a default/compact/touch). Axel a élargi le frame du set
(largeur 2602) pour accueillir les nouveaux à droite.

**Décision** : ajout de 140 variants (`iconOnly=true`, `state=default`,
5 apparences × 14 couleurs × {compact, touch}), même périmètre que
`iconOnly=false` (compact/touch uniquement en state=default). Générés par clonage
du variant default correspondant puis redimensionnement, pour préserver les
propriétés de composant et la propriété de label liée (pas de `combineAsVariants`,
cf. [[feedback_figma_linked_text_prop_bug]]). Géométrie demandée par Axel :
compact 24×24 / icône 16, default 32×32 / icône 20 (inchangé), touch 48×48 /
icône 24, radius rond (999) hérité de la source. Placés en bloc à droite
(startX 1960, pas 64, 10 colonnes), set final 1050 variants, aucun doublon.

**Validation** : matrice symétrique (true: 280/70/70), géométrie et scale du
vecteur vérifiés, rendu conforme à la source en capture.

## 2026-11-10 — Button link : soulignement hover/pressed/focus (pas au repos)

**Contexte** : Axel veut que l'apparence `link` ne soit pas soulignée au repos,
seulement au survol, à l'appui et au focus clavier. Recheck Figma (❖ Button
rebuild `19940:889`) : `link` au repos = style `Body/M/Medium` (aucun
soulignement), hover et pressed = `Body/M/Medium Underline`. Le focus Figma est
encore `Body/M/Medium` (non souligné), à aligner (voir TODO).

**Décision (code)** : `.link` passe à `text-decoration: none` au repos. Le
soulignement plein (thickness 12 %, offset 16 %) n'apparaît qu'en
`[data-hovered]`, `[data-pressed]` et `[data-focus-visible]`, exclusion de
`[data-selected]` (sinon la règle hover primerait le `text-decoration: none` de
l'état selected). `link-subtle` inchangé (pointillé partout sauf selected).

**Validation** : `pnpm build` + 1353 tests + `pnpm lint` verts.

## 2026-11-10 — Page : gouttière unique responsive (Bar = Toolbar = Body)

**Contexte** : Axel a relu les variables de composant dans Figma, réorganisé les
groupes (couleurs dans « color », spacing et radius sortis de « size ») et unifié
les gouttières du ❖ Page. La géométrie Figma relue (toutes variantes) applique la
même gouttière horizontale à Bar, Toolbar et Body : 12 px sous desktop (mobile 402
et tablette 744), 24 px à desktop (1728). Le code gardait un modèle scindé
(`--page-gutter` 12 px fixe pour le Body, `--page-header-gutter` responsive 24/16/8
pour Bar et Toolbar), d'où des écarts à chaque breakpoint.

**Décision** : fusionner en une gouttière unique `--page-gutter`, responsive
(12 px par défaut, 24 px en `min-width: 1200px`), appliquée à `.bar`, `.toolbar` et
`.body`. Suppression de `--page-header-gutter` et de ses deux media queries. Le
padding vertical de la Bar (8 px sous desktop via `.bar` compact, 16 px à desktop)
était déjà conforme, inchangé. Description du ❖ Page dans Figma réalignée sur la
géométrie réelle (nœud local `18862:6708`).

**Validation** : `pnpm build` + 1353 tests + `pnpm lint` verts. BottomNav relu au
passage : spacing code (item 8/0, radius 12, content gap 2, icône 24, badge pill)
déjà conforme à Figma, aucune modif hors renommage de tokens 0.20.0.

## 2026-11-10 — Button (code + rebuild Figma) : icônes contained inverted, selected unifié

**Contexte** : revue d'Axel sur le rebuild. Deux demandes : (1) icônes des
boutons `contained` en inverted sauf warning ; (2) boutons `selected` tous
identiques, sans soulignement ni bordure.

**Code (DS)** :

- `resolveIconColor` déjà conforme (inverted pour comete/success/critical/
  information, `on-warning` pour warning, sombre pour default/subtle/subtlest).
- `selected` unifié : règle unique `.button[data-selected]` (fond plein,
  `border-color: transparent`, `text-decoration: none`) ; icône en couleur
  `selected` (TSX). Voir entrée BREAKING ci-dessous.

**Rebuild Figma** (COMPONENT_SET `19940:889`, 910 variants) :

- Icônes : 120 contained pleins → `icon/inverted`, 70 selected → `icon/selected`,
  contained warning → `icon/on-warning`, et les **720 autres → couleur d'icône
  sémantique de leur variante** (`icon/<color>` : success → `icon/success`, comete →
  `icon/comete`, accent-* → `icon/accent/*`, default/subtle/subtlest idem) pour
  outlined/subtle/link/link-subtle et contained default/subtle/subtlest. Mécanisme :
  l'instance Icon doit être rendue `visible` temporairement pour accéder au
  vecteur et lier son fill ; le binding booléen `iconBefore` est préservé.
- Décoration de texte : état final **uniforme** `Body/M/Medium` (sans trait) sur
  les 910 labels. **C'est exactement la convention du bouton d'origine** (`213:725`) :
  là aussi tous les labels, `link`/`link-subtle` compris, sont en `Body/M/Medium`
  sans trait — le soulignement de link/link-subtle est géré **uniquement par le CSS**,
  jamais dans le master Figma. Le pointillé que le rebuild affichait partout était
  donc un bug du rebuild, désormais retiré.
- **Défaut structurel du rebuild (calque label sur-lié)** : contrairement au bouton
  d'origine (`213:725`) qui tient des styles de label **différents par variant**
  (link = `Body/M/Medium Underline`, link-subtle = `…Underline Subtle`, subtle /
  contained = `Body/M/Medium`), le rebuild **ne peut pas** : le set a été assemblé via
  `combineAsVariants` sur des **clones**, ce qui a sur-lié le calque `✏️ {label}` par
  **identité interne** (pas par nom). Il se comporte comme un seul calque partagé :
  toute écriture de style/décoration se propage à tous les variants et **écrase même
  une surcharge explicite** (vérifié) ; renommer le calque ne détache pas. Les
  **icônes**, elles, tiennent par variant (override sur un nœud imbriqué dans
  l'instance Icon, pas sur le calque matché).
- **Vraie cause (identifiée par Axel)** : bug Figma connu — changer un style de texte
  se propage entre variants partageant une **propriété de texte liée** (le binding
  `characters` du label), spécialement après des éditions via le plugin/MCP. Ce
  n'était PAS le clonage. (Forums Figma : « Text style changes propagate across
  component variants sharing a linked text property following Figma MCP edits ».)
- **Résolu sur le set existant** (`19940:889`, pas de recréation). Méthode : **détacher
  la propriété `characters`** de chaque label (`componentPropertyReferences = {}`,
  910 labels), puis assigner les styles par variant (link → `Body/M/Medium Underline`,
  link-subtle → `…Underline Subtle`, reste + tous selected → `Body/M/Medium`). Une fois
  détachés, les styles **coexistent** et tiennent. Vérifié : décoration correcte par
  variant, **tokens de couleur préservés** (fills label + fond toujours liés aux
  `button/*`), arrangement/iconButtons/propriétés intacts. La tentative de recréation
  par clone+`combineAsVariants` a été **abandonnée** (cassait l'arrangement et les
  iconButtons). Reste : Axel vérifie, puis **recréer la propriété `label`** (TEXT) et
  la réassigner aux labels.

## 2026-11-10 — Button consomme la couche de tokens de composants + restructuration texte (BREAKING)

**Contexte** : réintroduction d'une couche de tokens de composants (voir
comete-design-tokens). Tokens 0.20.0 publiés avec la couche `button/*` et la
restructuration des tokens texte en groupes `default/hovered/pressed`.

**Décisions / changements** :

- Bump `@aexae/comete-design-tokens` ^0.19.0 → ^0.20.0 (root + storybook).
- Renommage de ~215 références `--text-<x>` → `--text-<x>-default` dans tout le DS
  et le storybook (comete/success/critical/warning/information/subtle/subtlest/
  default/brand/accent-*). Cassant pour les consommateurs.
- `BrandProvider` génère `--text-brand-default/-hovered/-pressed`.
- `Button.module.css` consomme `--button-*` (apparence × couleur × partie × état) et
  `--button-size-*` (dimensions). `link-subtle` devient per-couleur (comme `link`),
  avec couleur hover/press + soulignement pointillé.
- `--text-warning` → orange, `--text-brand` default → comete.blue.700 (mirror Figma).
- **État `selected` unifié** : une seule règle `.button[data-selected]` (puce de
  fond pleine, `border-color: transparent`, `text-decoration: none`) pour toutes
  les apparences et couleurs. Supprime le soulignement conservé sur link /
  link-subtle et la bordure des outlined. L'icône passe en couleur `selected`
  (TSX) pour un rendu identique partout.
- **Icônes `contained`** : confirmé `inverted` pour les fonds pleins (comete,
  success, critical, information), `on-warning` pour warning (fond clair). Les
  contained default/subtle/subtlest gardent une icône sombre (fond clair/absent).

**Validation** : `pnpm build`, 1353 tests, lint OK ; storybook lint + tsc OK.
**Statut** : NON commité (clone partagé, sur main). Livraison DS en attente
d'instruction (branche + PR). Les tokens 0.20.0 sont déjà publiés.

## 2026-11-19 — Button contained subtle / subtlest : fond au repos tokenisé

**Décision** (Axel, sur capture Storybook) : `contained` `subtle` et `subtlest` consomment
`--button-color-contained-{subtle,subtlest}-background-default` (tokens 0.28.0, alias de
`background.neutral.subtler.default`). Remplace la décision du 2026-11-09 « sans fond au
repos ».

**Contexte / raison** : cette décision n'avait jamais été effective. Faute de règle
`background-color`, le `<button>` héritait du gris `ButtonFace` du navigateur, donc le
rendu avait bien un fond, hors tokens. On tokenise le rendu observé. Les motifs fantômes
restent portés par l'apparence `subtle` (fond `transparent` au repos).

## 2026-11-19 — Couleurs de marque : navy jamais interactif, brand miroir de comete, boldest

**Contexte** : phase 0 du chantier « descriptions des tokens ». En décrivant `brand` et
`comete`, cinq rôles divergeaient (dérive historique, commits tokens `8b9449d` puis
`25f9198`). Question d'Axel sur la pratique courante primaire / secondaire de marque.

**Décisions** (Axel) :

- **Navy = identité, jamais sur une surface interactive. Bleu action = CTA et
  contrôles.** Pratique standard des design systems (identité séparée de l'affordance).
- **`brand` est un miroir rôle pour rôle de `comete`**, mêmes valeurs par défaut :
  choisir `brand` dans les contrôles Storybook rend comme `comete` sans `BrandProvider`.
  Renommage `brand-comete` / `brand-client` écarté (terme standard, `comete` ne varie
  jamais, `client-*` retiré en 0.13.0, coût cassant élevé sans gain).
- **Niveau `boldest`** ajouté sur `background`, `text`, `border`, `icon` des deux
  familles (navy 950). `Card bold comete / brand` passe en navy (Figma l'était déjà).
  `icon.{comete,brand}` deviennent des groupes (cassant, précédent `text` 0.20.0).
- **Accent de marque pour l'or** (`comete.yellow`) : rôle sémantique à créer, périmètre
  fermé (fond décoratif, filet, icône, pas de texte), interdit dans les composants de
  statut. Lot C du chantier, pas encore fait.
- **Gabarit de description** validé : rôle en une phrase, quand l'utiliser, quand ne pas
  l'utiliser, couple de contraste, nom marque. Familles à la main, états dérivés.
  `$description` seul, français, validation en PR. Inauguré sur les tokens `boldest`.
- **Dossier tokens `base/brand` → `base/comete`** (Axel l'a renommé dans Figma).

## 2026-11-09 — Page : Body à 12px fixe, Bar alignée sur la Toolbar

**Contexte** : demande d'Axel : « paddingX de PageBar à 24px, paddingX du
Page.Body à 12px, Figma et code », puis, le point Toolbar soulevé,
« aligne la bar sur la toolbar ».

**Décisions** :

- **Body** : `--page-gutter` devient la gouttière de contenu à `var(--space150)`
  (12px) fixe à toutes les tailles. C'est elle que `Bleed isFull` compense et que
  les stories utilisent pour s'aligner sur le Body : aucun autre changement requis.
- **Bar et Toolbar** : même gouttière responsive qu'avant (24 / 16 / 8 selon le
  viewport), renommée `--page-header-gutter`. La Bar n'a donc pas de retrait fixe
  de 24px : Axel a préféré l'aligner sur la Toolbar.
- **Figma** : frames `<Page.Body>` de ❖ Page → `space150` sur les 4 variantes ;
  ❖ PageBar inchangé au final (compact `space100`, large `space300`) ; en desktop
  la gouttière portée par le frame `Viewport` (space300) descend aux enfants
  (Viewport → `space0`, Bar, Toolbar et footer → `space300`) pour que le Body
  puisse différer.

## 2026-11-09 — Prettier systématique, légendes homogènes, clip-path

**Contexte** : suite de la généralisation des libellés de variantes dans Storybook.

**Décisions** :

- **Prettier s'applique à tout le code, systématiquement** (demande d'Axel). Passage
  global `prettier --write` sur la racine et `storybook/` (313 fichiers), `prettier`
  en devDependency racine, scripts `pnpm format` / `pnpm format:check`, étape
  `Format check (Prettier)` dans `ci.yml` après le lint. Config unique `.prettierrc`
  à la racine (`jsxBracketSameLine` déprécié remplacé par `bracketSameLine`).
  Ignorés : `pnpm-lock.yaml`, `*.module.css.d.ts` (générés par tcm),
  `storybook-static`, `dist`, `coverage`. Annule la décision précédente de ne pas
  formater les stories.
- **Légendes homogènes** : toute légende nommant une variante, une taille, un état
  ou une prop passe par `Labeled` / `LabeledRow` / `Legend` (12 px, `--text-subtle`,
  pas de monospace, libellé **sous** l'instance). Les en-têtes de ligne / colonne de
  grilles utilisent `Legend`. Sur fond sombre (`inverted`), le fond devient une tuile
  dans le `Labeled` et le libellé reste dehors en `--text-subtle`.
- **`clip-path` → `clipPath`** : ajout de la conversion dans
  `scripts/generate-components.ts` de `comete-icons` et `comete-illustrations`, et
  application directe sur les composants générés déjà commités (20 icônes,
  2 illustrations), sans relancer `pnpm generate` côté icônes (le `svg/` local est
  brut, non optimisé). Non commité : livraison des deux paquets à la demande.

## 2026-11-09 — Storybook : libellé sous chaque instance dans les stories multi-variantes

**Contexte** : demande d'Axel de généraliser le pattern de la story Button
« Icon only — All variants » (libellé discret sous chaque instance) à toutes les
stories qui rendent plusieurs instances d'un composant.

**Décisions** :

- **Helper partagé `storybook/stories/_labeled.tsx`** (`Labeled`, `LabeledRow`)
  plutôt qu'un pattern inline dupliqué. Même rendu que Button : colonne flex,
  gap 8, libellé `fontSize 12` en `var(--text-subtle)`. Button migre dessus.
- **Périmètre** : on labellise quand ≥ 2 instances ne diffèrent que par des props
  et que rien dans le rendu ne dit laquelle on regarde. On ne touche pas aux
  instances auto-descriptives (texte visible = nom de la variante), aux stories
  déjà labellisées (en-têtes de grille, `Field label`, `<Text>` légende), aux
  compositions/démos/templates (items = contenu, pas variantes), ni aux
  playgrounds et stories `play`.
- **Libellé = valeur brute de l'API** (`small`, `outlined`, `comete`),
  combinaison avec « · » (`outlined · disabled`). Pas de nom marketing.
- **Pas de Prettier sur les stories** : les fichiers ne sont pas Prettier-clean
  au départ, un `--write` reformate tout. Code ajouté formaté à la main,
  validation = eslint + tsc + tests Storybook.
- **Badge « With cutout border »** : fond sombre par tuile au lieu d'un bandeau
  unique, pour garder le libellé lisible hors du fond.
- 16 stories modifiées dans 15 fichiers : Avatar (AllSizes, remplace un `#666`
  hardcodé), Badge (LowImportance, WithCutoutBorder, Disabled), Banner, Button
  (3 Icon only), ButtonGroup (MixedVariants, All densities), Couleur
  (Philosophie), IconTile (AllCombinations), ModalDialog (AllAppearances),
  ProgressIndicator (AllAppearances, AllSizes), ScrollArea (Axes),
  SectionMessage (AllAppearances ×2), Skeleton (Avatars, Squares,
  AllAppearances), Snackbar (Appearances), Switch (Indeterminate), Tag
  (AllAppearances, Shapes).

## 2026-11-09 — Button : couleurs subtle/subtlest sans fond au repos, stories link/subtle en default

**Contexte** : revue visuelle en Storybook après l'alignement du Button.

**Décisions** :

- **Couleurs `subtle` / `subtlest` sans fond au repos** (apparence `contained`) :
  elles portaient le même fond gris que `default`, ce qui les faisait passer pour
  des boutons pleins alors que leur rôle est le motif bouton-icône fantôme
  (IconButton). Fond retiré au repos, conservé au survol/pression (révélateur
  ghost). CSS only, pas d'API. Arbitrage Axel : correction côté CSS (pas côté
  story), la story `All Variants` servait déjà de référence correcte.
- **Stories alignées sur la couleur `default`** : `Link`, `Inline link` et le
  bouton `Link` de la vignette variantes repassent de `comete` / `information` à
  `default` (elles forçaient une couleur car `link` + `default` n'avait pas encore
  sa couleur link). La story `Subtle` repasse de `comete` à `default`.

## 2026-11-09 — Button : link/link-subtle en texte pur, couleur link rétablie, subtle conservé

**Contexte** : revue d'alignement du Button avec Figma avant de reprendre la couche
de tokens de composants. Quatre points soulevés par Axel.

**Décisions** :

- **Fonds retirés** au survol et à la pression sur `link` et `link-subtle` (feedback
  uniquement sur le texte, via épaississement du soulignement). Conforme à Figma.
- **Couleur link rétablie** : `link` utilise `--text-link-default/-hovered/-pressed`
  par défaut (elle avait été remplacée par `--text-default`). Les couleurs
  sémantiques (`comete`, `critical`, etc.) restent permises sur `link`. La couleur
  link n'est pas une valeur de `ButtonColor`, donc impossible à appliquer à
  `contained`/`outlined` : pas de combinaison incohérente par construction.
- **`subtle` conservé** (apparence) et **`subtle`/`subtlest` conservées** (couleurs),
  contrairement à la demande initiale de suppression : elles portent le motif
  bouton-icône fantôme (IconButton, fond au survol) utilisé ~13x en interne (Page,
  Calendar, TimePicker, SideNav, Drawer, Spotlight). `subtle` n'est pas un doublon
  de `link` (fond + pas de soulignement vs soulignement + pas de fond). Décision
  revue par Axel après mise en évidence de ces usages.
- **Non cassant** : aucune suppression d'API. `subtle` garde son fond.
- **État `selected`** de `link-subtle` : puce de fond conservée (seuls hover/press
  visés).

**Validation** : `pnpm build`, 1353 tests, `pnpm lint` OK. Faiblesses consignées
dans TODO.md (AA de la couleur link sur fonds subtlest, couleur d'icône de `link`
par défaut, re-sync du pilote tokens Figma). Modifié uniquement
`Button.module.css` + CHANGELOG. Non commité (en attente d'instruction).

## 2026-10-21 — Garde d'existence des tokens consommés

**Décision** : test `src/tokens/cssTokens.test.ts`. Toute custom property lue par le DS
(`var(--x)` dans les CSS Modules et le TSX, fallbacks imbriqués inclus) doit être définie
par `@aexae/comete-design-tokens` ou déclarée par un CSS du DS. Exceptions acceptées : les
variables privées `--_*` posées par le TSX, et une liste explicite (`RUNTIME_PROPERTIES`)
des variables posées au runtime (React Aria, inline style) ou offertes en surcharge au
consommateur. La liste est elle-même vérifiée (pas d'entrée obsolète).

**Contexte / raison** : un fallback masque la disparition d'un token, et un token absent
sans fallback rend la déclaration invalide en silence. Le test a révélé `--text-primary`
et `--radius125`, inexistants.

## 2026-10-21 — Button touch : padding X ≥ 2 × padding Y

**Décision** : règle testée dans `Button.test.tsx`. Le padding horizontal du Button touch
passe à `--space200` (16 px) au lieu de `--control-padding-x-touch` (12 px). Les champs
gardent `--control-padding-x-touch`.

**Contexte / raison** : demande explicite. Option préférée à un changement du token
(qui aurait aussi élargi `InputContainer` touch) et à une réduction du padding Y.

## 2026-10-21 — `--text-primary` → `--text-default`

**Décision** : SectionMessage (titre, contenu) et Breadcrumbs (page courante) utilisent
`--text-default`.

**Contexte / raison** : `--text-primary` n'existe pas dans les tokens (nom hérité de l'ère
MUI). `--text-default` est la couleur de texte principale du thème.

## 2026-10-21 — Création du token `--radius125` (10 px)

**Décision** : ajout de `Radius125` = `{Size125}` dans `comete-design-tokens`, consommé par
`Avatar` `xxlarge`.

**Contexte / raison** : `Avatar` référençait `--radius125`, inexistant, donc coin carré. Le
token prolonge l'échelle d'Avatar (8 px en xlarge, 12 px en xxxlarge). Création approuvée
explicitement.

## 2026-10-23 — Rechargement auto de Storybook sur chunk introuvable

**Décision** : `preview-head.html` écoute `vite:preloadError` et recharge la fenêtre
principale une fois (garde `sessionStorage` de 30 s contre les boucles).

**Contexte / raison** : chaque déploiement GitHub Pages supprime les assets hashés du
déploiement précédent. Les onglets ouverts ou le HTML en cache pointaient vers des chunks
absents, ce qui obligeait à recharger à la main (Cmd+R). C'est le mécanisme documenté par
Vite pour ce cas.

## 2026-12-02, migration tokens 0.52.0 : le kit Power BI migrera séparément

**Décision** : la branche de migration du DS vers comete-design-tokens 0.52.0 n'inclut pas
`tools/powerbi-kit`. La passe de renommage du mapping du kit (`config/theme-tokens.json`)
sera faite ensuite, dans le même geste que le dégel logos et tokens déjà consigné au TODO.

**Contexte / raison** : coordination inter-sessions avant le push du tag v0.52.0. Aucun
travail kit en vol (PR #288 mergée le 23 septembre), le kit est figé sur tokens ^0.13.0,
possède son propre outillage de validation (`build` + `verify`), et les alias dépréciés
garantissent qu'il continue de builder entre-temps. Migrer son mapping dans la branche DS
aurait grossi la revue sans bénéfice.

## 2026-12-02, suppression du kit Power BI (alpha.213)

**Décision** (Axel) : « supprime le dossier power-bi-kit, je n'en aurai plus l'utilité ».
`tools/powerbi-kit` est retiré du dépôt et du workspace pnpm. La décision précédente (migration
séparée du kit) devient sans objet, comme la branche distante `powerbi-kit-tokens-052`.

**Contexte / raison** : plus d'usage prévu. Le code reste dans l'historique git si un besoin
réapparaît. Une suppression évite qu'il soit pris en compte par les migrations de tokens et les
audits à venir, ce qu'un simple marquage « déprécié » n'aurait pas garanti.

## 2026-12-04, Page.Bar : sous-titre et zone trailing alignés entre Figma et le code

**Décision** : `Page.Bar` reçoit une prop `subtitle` (texte secondaire sous le titre, tronqué sur
une ligne, token `page-bar.color.subtitle` → `text.default.subtle.default`). Dans Figma, ❖ PageBar
reçoit les propriétés `subtitle` / `↳ subtitle` et une zone `trailing` (booléen `trailing`, bouton
subtle exposé) placée avant `globalActions`, comme la prop `trailing` du code.

**Contexte / raison** : demande d'Axel pour l'outil terrain MCE (appareil partagé : utilisateur en
titre, site en sous-titre, « Quitter » seul en trailing, actions globales masquées). Le sous-titre
avait d'abord été ajouté dans Figma seul ; Axel a demandé de réaligner le code. Sans sous-titre, la
barre garde son DOM d'origine (pas de changement cassant). Avec sous-titre, la barre compacte
passe de 56 à 60 px.

## 2026-12-04 — Tokens en `latest`

**Décision** : la devDependency `@aexae/comete-design-tokens` passe à `latest`, à la racine et
dans `storybook/`. La peer dependency passe de `^0.68.0` à `>=0.74.0`.

**Contexte / raison** : Axel veut que le DS suive chaque version des tokens. Storybook était
resté épinglé en 0.73.0 et n'aurait pas eu `--page-bar-color-subtitle`. La peer `^0.68.0` laissait
une appli en 0.68 sans couleur de sous-titre ; `>=` plutôt que `^`, car en 0.x `^` bloque sur la
mineure (même règle que dans comete-icons).

## 2026-12-09 — Surfaces sombres revues dans Figma (tokens 0.82.0)

**Décision** : le DS passe aux tokens 0.82.0 (alpha.252, peer `>=0.82.0`). Aucun CSS Module ne
change : les composants lisent déjà `--surface-*`.

**Contexte / raison** : Axel a mis à jour les variables de surface et de gris dans Figma et
demande de les reporter. En sombre, `surface.default`, `surface.sunken.default` et
`surface.raise.default` changent d’alias, et la primitive `dark-grey.solid.200` (overlay) s’éclaircit.
Détail dans le DECISIONS des tokens.

## 2026-12-09 — Double contour des calques et Popover (tokens 0.83.0)

**Décision** : Popover en contour extérieur (`border`) plus filet intérieur (ombre interne
`inset 0 0 0 var(--border-width-default)`, ajoutée devant l'élévation), rayon `--radius150`.
ModalDialog sur `--border-surface-overlay-inner` seul, Drawer via `--drawer-color-border` (qui
pointe sur le filet intérieur). Panneaux des sélecteurs et Spotlight sur
`--border-surface-overlay-outer` seul.

**Contexte / raison** : Axel a scindé `border/surface/overlay` dans Figma et revu le Popover
(« reporte mes changements sur les couleurs et le popover »). Chaque composant reprend ce que son
composant Figma lie. L'ombre interne évite un élément de plus dans le DOM et suit le rayon. Les
panneaux des sélecteurs et Spotlight n'ont aucun des deux contours dans Figma : ils gardent
l'équivalent de l'ancien token, à aligner sur le Popover (TODO).

## 2026-12-09 — Popover : tokens de composant, surface partagée, contours concentriques

**Décision** : le style du Popover (surface, double contour, rayon, élévation) vit dans
`Popover/PopoverSurface.module.css`, sur les tokens `--popover-*`. Le Popover, `PopoverPanel`
(interne) et la carte du Spotlight l'appliquent. Les sélecteurs en mode éditable gardent un
panneau rendu sur place (`PopoverPanel`), pas un Popover en portail.

**Contexte / raison** : Axel veut que les sélecteurs et Spotlight héritent du style du Popover, et
des arrondis concentriques pour le double contour. Un seul conteneur suffit : bordure = filet
intérieur, ombre pleine de même épaisseur = contour extérieur, même centre, arrondis calculés par
le navigateur. En mode éditable, le champ garde le focus pendant la saisie et Tab passe du champ
au calendrier : un portail casserait cet ordre. Spotlight garde son `ModalOverlay` (voile découpé
autour de la cible), seule sa carte prend la surface du Popover.

## 2026-12-09 — Card rogne son contenu, calendriers en couche supérieure (alpha.259)

**Décision** (Axel : « le contenu d'une carte ne doit pas déborder », puis choix « rogner et
sortir les calendriers ») : `Card` rogne son contenu sur son arrondi (`overflow: clip`). Les
panneaux rendus sur place des sélecteurs (`PopoverPanel`) passent dans la couche supérieure du
navigateur par l'API Popover, pour ne pas être coupés par la carte ni par aucun ancêtre.

**Contexte / raison** : dans une carte, le fond d'un en-tête d'Accordion dépassait du coin
arrondi. Rogner la carte coupait aussi le calendrier des sélecteurs en mode saisie, rendu sur
place pour garder le focus dans le champ. La couche supérieure garde le panneau à sa place dans le
DOM tout en le sortant du rognage. L'anneau de focus de la carte devient un `outline`, seul tracé
que la carte ne rogne pas sur elle-même (écart assumé à la règle « focus = FocusRing »).

## 2026-12-13 — Card : rognage sur une couche de contenu, prop `decoration` (alpha.263)

**Décision** (Axel : « il ne faut pas couper ces éléments », puis « ok pour 1 », nom de prop
`decoration` choisi par Axel) : la carte ne rogne plus elle-même. Son contenu passe dans une
couche intérieure, seule rognée sur l'arrondi. Un élément qui doit dépasser se déclare par la prop
`decoration`, rendue hors de cette couche.

**Contexte / raison** : l'alpha.259 rognait toute la carte, ce qui coupait aussi les éléments
voulus débordants (pastille à cheval sur un coin) et obligeait à dessiner l'anneau de focus en
`outline`. Avec une couche dédiée, le débordement devient un choix explicite et l'anneau de focus
revient au `FocusRing` commun. Inventaire préalable : aucun enfant débordant dans une carte dans
le design system ni dans Storybook, `comete_webapp` n'utilise pas encore `Card`.

## 2026-12-18 : chargement de la SideNav en rail, ombres de défilement, ❖ Skeleton

- **Décision** : `SideNav.Skeleton` reprend en rail la géométrie d’un item du rail (icône centrée, libellé court dessous, même hauteur). Le masque des ombres de défilement est opaque sur 85 % de sa hauteur (au lieu de 30 %). Livré en DS 1.0.0-alpha.283 (PR #503).
- **Figma** : `❖ Skeleton` passe de `appearance=default|subtle` à `shape=rectangle|circle`, comme la prop du code. Le variant `subtle` n’avait aucune instance et reposait sur `DEPRECATED-skeleton/subtle`. Rayons liés à `radius050` et `radius-round`, rectangle intérieur vide supprimé. La rangée Avatars des stickers passe en cercles.
- **Contexte** : en rail, le chargement gardait la ligne du mode déployé et débordait. Une trace d’ombre restait visible au repos sous l’en-tête de la SideNav. Écart relevé aussi sur la PR comete_webapp #1919, qui copie les masques du DS.

## 2026-12-18 : Banner, texte qui passe à la ligne et rôle ARIA selon l’urgence

- **Décision (Axel)** : le texte d’un Banner passe à la ligne, il n’est jamais tronqué. Le code le faisait déjà. Figma est aligné : contenus d’emplacement sans troncature (renommés `Slot content / Text` et `Text with action`), variantes en hauteur ajustée au contenu, icône centrée.
- **Décision** : rôle ARIA `alert` pour `critical` et `warning`, `status` pour `success`, `information` et `announcement` (DS 1.0.0-alpha.284). Un bandeau permanent ne coupe plus le lecteur d’écran à chaque affichage.
- **Contexte** : revue de comete_webapp #1913, qui tronque le message du bandeau de session support et a créé une prop `action` alors que le contenu du Banner est libre (texte, lien, bouton).

## 2026-12-19 : SideNav et BottomNav Figma refaits de zéro, menus des espaces en contenus

- Décision : la `❖ SideNav` Figma devient une coquille neutre (axe `mode` expanded | rail) dont l'en-tête, le contenu et le pied sont des instances exposées, à échanger. Les menus des espaces de Link (manager, agent, client, partenaire) sont des composants `SideNav / Menu / …`, en expanded et en rail, avec les sections MCE et Administration en booléens. Même principe pour `❖ BottomNav` et `BottomNav / Menu / …`. Le placeholder rose « Slot » est retiré.
- La section principale d'un menu n'a pas de titre : l'espace se lit dans le sous-titre de l'en-tête (règle des guidelines SideNav).
- Les slots en INSTANCE_SWAP ont été écartés : une propriété d'échange est partagée par les variantes, et la variante rail reprenait l'en-tête et le menu déployés.
- Contexte : l'ancienne SideNav Figma était devenue illisible. Tokens inchangés, rendu des modes default et rail repris du code. Stories `Espaces` ajoutées dans Storybook avec les mêmes menus (`storybook/stories/_navSpaces.ts`).

## 2026-12-19 : SideNav et BottomNav refaits, remplacés dans tout le fichier Figma

- Les nouvelles coquilles et pièces remplacent les anciennes sur les pages ❖ SideNav et ❖ BottomNav, dans ❖ Page, ❖ Drawer et les exemples de pages. Les anciens composants sont supprimés (point de retour : version Figma « Avant remplacement des anciennes SideNav et BottomNav »).
- Gouttière du rail ramenée à 4 px et en-tête du rail à 80 px, comme en mode déployé : tokens `side-nav.spacing.rail.gutter` et `side-nav.spacing.rail.header-padding-bottom` (tokens 0.102.0), demandés par Axel.
- Première entrée des menus : « Accueil » (icône Home), réglage d'Axel dans Figma, repris dans les stories.
- L'entrée « Plus » de la BottomNav est une destination qui mène à la page « Plus » (MCE, Administration), dans les stories et les stickers. `QuickActionsMenu` reste réservé au FAB (erratum d'Axel, alpha.289, qui corrige alpha.288).
- `SideNav.Empty` en rail : pas de correctif, le texte passe à la ligne sans déborder.

## 2026-12-19 : List, audit face aux DS du marché, tout traité (alpha.292 à 295)

- **Décision** (Axel, « traite tout dans l’ordre ») : `ListItemButton href` rend un lien,
  `ListSection` nomme sa sous-liste, une seule annonce de chargement. `aria-current` réservé à la
  rubrique courante (`"page"` pour un lien).
- **ListView** (choix d’Axel : composant à part, comme Spectrum) : `GridList` de React Aria, sélection
  simple ou multiple avec cases à cocher, un arrêt de tabulation et les flèches. List reste la liste à
  lire ou de navigation.
- **Tokens** : famille `list.*` (0.105.0, 44 tokens, enfants `box`, `divider`, `head`, `icon`, `item`,
  `overline`, `secondary`, `secondary-action`, `skeleton`, `state`, `text`, `trailing`), valeurs
  reprises du code.
- **Figma aligné sur le code** : densité `isDense` (au lieu de `compact` et `dense`), `isBordered` et
  `hasDividers` en variantes de ❖ List (16), emplacement `{children}` mort supprimé, ligne focus à
  40 px, opacité désactivée sur la ligne entière, secondaire en 14/18, textes vide et erreur et bouton
  « Réessayer » (comete, Autorenew) du code, ❖ ListView créé, Guidance comparant List, ListView et Table.
