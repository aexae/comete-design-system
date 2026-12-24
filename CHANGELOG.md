# Changelog

Toutes les modifications notables de ce projet sont documentées dans ce fichier.

Le format s'inspire de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/),
et le projet suit (à terme) le [versionnage sémantique](https://semver.org/lang/fr/).
Tant que le projet est en `1.0.0-alpha`, des changements cassants peuvent survenir
entre versions alpha.

## [Unreleased]

### Changements cassants (BREAKING)

- **`SideNav.Header` : prop `onClose` supprimée.** Elle ajoutait un bouton de fermeture dans
  l'en-tête de la nav en `Drawer`, retiré par la règle du 2026-12-16 (#482). Migration : retirer
  `onClose` et passer `showToggle={false}`. La nav se ferme par le voile, Échap ou le choix d'une
  rubrique.

### Ajouté

- **`Popover.Trigger`** : relie un déclencheur à son `Popover` sans importer React Aria. Sous
  `Popover.Trigger`, le popover est un dialogue nommé par son `aria-label`, qui prend le focus et
  se ferme avec Échap et au clic extérieur. L'usage existant (`DialogTrigger` et `Dialog`) reste
  valable.
- **Spinner, prop `label`** : texte d'attente visible, posé dans la région `status` et lu une seule
  fois. À droite du spinner, dessous en `large` et `xlarge`.

### Modifié

- **Spinner, accessibilité** : `aria-label` n'est plus un attribut mais un texte masqué dans la
  région `status`, qu'un lecteur d'écran annonce par son contenu. Même prop, même défaut
  (« Chargement »).

- **Icône d'ouverture de la nav** : JSDoc de `Page.Bar` et `SideNav`, stories de Page, PageBar et
  Recherche globale passent à `Menu` pour la nav en `Drawer` (règle §6 clarifiée). JSDoc de
  `BottomNav` : l'exemple « Demandes » prend l'icône `Forum`.

### Documentation

- **Storybook, onglet « Utilisation »** : la page de doc des 19 composants prêts pour le
  développement montre l'import et des exemples de code courants, chacun avec son rendu. Les
  exemples sont du vrai code (`storybook/stories/usage/<Nom>.usage.tsx`), compilé et lu par ESLint
  avec le reste du Storybook. L'onglet devient un critère du statut « Ready for dev »
  (`docs/figma-mcp-rules.md`).

### Ajouté (alpha.296)

- **Button, couleurs `onDarkSurface` et `onLightSurface`** (tokens 0.106.0, peer `>=0.106.0`) :
  bouton `link` posé sur un fond de couleur fixe (Banner, Card bold, image). Clair sur fond foncé,
  foncé sur fond clair, dans les deux thèmes, contrairement à `inverted` qui suit le thème.
  Réservées à `link` : une autre apparence retombe sur `inverted` ou `default`.
- **Banner, prop `action`** (`{ label, onPress }`) : une action en bouton `link` à droite du
  message, dans la couleur fixe qui convient à l’apparence (Figma « Text with action »).

### Modifié (alpha.296)

- **Banner, mise en page** (Figma du 2026-12-23) : l’icône est à 8 px du message au lieu de 12
  (`--banner-spacing-gap`), et la zone de contenu fait au moins la hauteur d’un bouton. Un Banner
  d’une ligne passe de 44 à 56 px de haut, avec ou sans action.
- **Banner, description** au format du 2026-12-13 (`@keywords`), retiré de `LEGACY`.
- **IconTile, icône avec sa marge** (Figma du 2026-12-23) : l’icône reprend `spacing` par défaut.
  Le dessin rapetisse dans sa boîte de 16, 20, 24 ou 28 px.

### Modifié (alpha.295)

- **List et ListView** : lisent la famille de tokens `--list-*` (tokens 0.105.0, peer `>=0.105.0`)
  au lieu des sémantiques et des primitives `--space*`, `--size*`. Le retrait des séparateurs sous un
  avatar lit les tailles `--avatar-size-*-container`. Rendu inchangé.
- **ListView, story** : lien Figma vers le nouveau ❖ ListView.

### Modifié (alpha.294)

- **IconTile, tokens** (Figma du 2026-12-19, page ❖ IconTile) : lit sa famille `--icon-tile-*`
  (tokens 0.104.0, peer `>=0.104.0`) pour le fond, la couleur et la taille de l’icône, le côté et
  l’arrondi de la tuile.
- **IconTile, taille par défaut** : `small` (32 px) au lieu de `medium` (40 px), comme dans Figma.
  Une tuile posée sans `size` rapetisse : préciser `size="medium"` pour garder l’ancien rendu.
- **IconTile, icône** : 16, 20, 24 et 28 px selon la taille. La tuile `large` passe de 24 à 28 px.
- **IconTile, couleurs d’icône corrigées** : `comete` prend `icon.comete.primary` (elle prenait
  `brand`, qui change sous BrandProvider), `warning` prend `icon.warning` (elle prenait un gris
  foncé fixe, presque invisible sur la tuile sombre en thème sombre).
- **IconTile, docs** : description au format du 2026-12-13 (`@keywords`), guidelines reprises de
  la Guidance Figma, apparence `comete` ajoutée aux stories.

### Ajouté (alpha.293)

- **ListView** : liste interactive sur la `GridList` de React Aria. Sélection simple ou multiple
  (une case à cocher par ligne), un seul arrêt de tabulation, flèches pour passer d’une ligne à
  l’autre, `onAction` ou `href` par ligne. Les lignes reprennent les sous-composants de List
  (`ListItemAvatar`, `ListItemText`, `ListItemTrailing`), ses styles et ses états (chargement
  annoncé une fois, vide). `List` reste la liste à lire ou de navigation.

### Ajouté (alpha.292)

- **List, liens** : `ListItemButton href` rend un lien (`<a>`, `Link` de React Aria) au lieu d’un
  bouton, avec `target` et `rel`. Une ligne de navigation s’ouvre au clic du milieu ou dans un
  nouvel onglet, et s’annonce « lien ». Courante, elle porte `aria-current="page"`.
- **List, `ListSection`** : section titrée dont le titre nomme la sous-liste (`<ul aria-labelledby>`).
  Un lecteur d’écran annonce « Compte, liste, 2 éléments ». Reprend la densité, les séparateurs et
  l’espacement de la liste. `ListHead` reste disponible, purement visuel.

### Corrigé (alpha.292)

- **List, chargement** : une seule annonce « Chargement… » au lieu de trois par ligne squelette.
  La liste porte `aria-busy` et les lignes squelettes sont masquées aux lecteurs d’écran.
- **List, valeurs en dur** : bordure de `isBordered` en `--border-width-default`, tailles des
  squelettes en tokens.
- **List, description** : au format du 2026-12-13 (`@keywords` compris).

### Modifié (alpha.291)

- **DropIndicator** : masqué aux technologies d’assistance (`aria-hidden="true"`) au lieu de
  `role="separator"`, qui l’annonçait comme une séparation fixe. L’orientation passe de
  `aria-orientation` à `data-orientation`. L’annonce du déplacement reste à la charge de la liste.

### Modifié (alpha.290)

- **DropIndicator** : lit sa famille de tokens `--drop-indicator-*` (tokens 0.103.0, peer
  `>=0.103.0`) au lieu de `--border-selected-default` et des primitives `--size*`. Rendu inchangé.
  Description au format du 2026-12-13 et guidelines réécrites. Le ❖ Figma prend les mêmes
  propriétés que le code (`orientation`, `appearance`, `side`).

### Documentation (alpha.289)

- **BottomNav, stories « Espaces »** : l’entrée « Plus » de l’agent et du client redevient une
  destination qui mène à la page « Plus » (story « Espaces, page Plus »). `QuickActionsMenu` reste
  réservé au bouton d’action central (FAB), comme le dit sa documentation. Corrige alpha.288.

### Modifié (alpha.288)

- **SideNav, rail** : la gouttière du rail passe à 4 px (`--side-nav-spacing-rail-gutter`) et la
  marge basse de l’en-tête du rail à 24 px (`--side-nav-spacing-rail-header-padding-bottom`).
  L’en-tête garde la même hauteur dans les deux modes : le premier item ne bouge plus quand la
  navigation se réduit ou se déploie. Tokens 0.102.0, peer `>=0.102.0`.

### Documentation (alpha.288)

- **SideNav et BottomNav, stories « Espaces »** : les menus réels des espaces de Link (manager,
  agent, client, partenaire), avec les sections MCE et Administration selon les accès, repris des
  contenus Figma `SideNav / Menu / …` et `BottomNav / Menu / …`. Dans la BottomNav, l’entrée
  « Plus » de l’agent et du client ouvre `QuickActionsMenu` avec les entrées qu’elle regroupe.

### Modifié (alpha.287)

- **Divider, apparence `subtle`** : le trait est plus marqué (`--divider-color-subtle` aliase
  `border.neutral.subtle`, tokens 0.101.0, peer `>=0.101.0`). Le trait précédent était presque
  invisible sur une surface claire, surtout en vertical.

### Changements cassants (BREAKING) (alpha.286)

- **Card, carte lien ou bouton** : le lien (`href`) ou le bouton (`onPress`) ne contient plus le
  contenu. C'est un élément vide posé sur la carte, frère de la couche de contenu. `data-hovered`,
  `data-pressed` et `data-disabled` restent sur la carte, `data-focus-visible` passe sur l'action.
  Un sélecteur qui ciblait `a.card` ou `[role="button"].card` ne trouve plus rien.
- **Card `raised`** : `color` est refusée par le type (erreur de compilation), elle était ignorée.
- **Card `outlined`** : fond opaque (surface de la page). Une carte posée sur un fond coloré ne le
  laisse plus voir. Survol et appui par le fond, plus par l'ombre.
- **Card `subtle`** : contour de 1 px, la zone de contenu perd 2 px en largeur et en hauteur.
- **CardGroup** : une case ou un bouton radio s'affiche dans le coin haut de chaque carte.
  `selectionIndicator="none"` le retire.
- **Card, chargement** : le squelette par défaut ne porte plus un `role="status"` par ligne, un
  seul sur le bloc.
- Peer `@aexae/comete-design-tokens` `>=0.100.0`.

### Ajouté (alpha.286)

- **Card** : `aria-labelledby`, `dragLabel`, `loadingLabel` (libellés à traduire), `skeleton`
  (squelette à la forme du contenu, pour garder la taille de la carte).
- **Card actionnable** : nommée par son premier titre quand ni `aria-label` ni `aria-labelledby`
  ne sont fournis. Un bouton ou un lien posé dans la carte reste utilisable (action secondaire).
- **CardGroup** : `selectionIndicator` (`corner` par défaut, `none`). Avertissement en
  développement si une carte sélectionnable contient un élément interactif.
- **Button** : couleurs d'accent en camelCase (`accentPurple`, `accentTeal`, `accentTurquoise`,
  `accentMagenta`, `accentBlueGrey`), comme le reste du DS. L'écriture kebab-case est dépréciée.

### Corrigé (alpha.286)

- **Card, contrastes** : contours `outlined` `warning` et `accentTurquoise` au-dessus de 3:1 en
  clair, contour de sélection à 5,34:1 (2,96:1 avant), contour de sélection lisible sur une carte
  `bold`, fonds survolés et pressés des cartes `bold` qui foncent dans les deux thèmes (hors
  `brand`), contour de la carte `raised` visible en sombre.
- **Card désactivée** : les boutons et liens qu'elle contient ne s'activent plus au clavier. La
  carte statique désactivée est un `group` `aria-disabled`.
- **Card `bold`** : les textes neutres de niveau `bold`, les états survolés, les liens, l'icône
  `boldest` et les bordures neutres suivent la couleur du texte de la carte.
- **Card** : `user-select: none` retiré, anneau de focus qui suit `--card-radius`, poignée de
  glissement à 24 px de côté au moins (16 px avant), squelette sans taille en dur.
- **Card, doc** : le conseil « contrôles `inverted` sur une carte colorée » est remplacé par
  « contrôles `contained` », `inverted` suivant le thème de la page.

### Ajouté (alpha.285)

- **Kbd** (Figma du 2026-12-18, page ❖ Kbd) : touche ou raccourci clavier dans une phrase, élément
  `kbd` en relief (contour du bas plus épais). Prop `size` (`s`, `m`, `l`, `m` par défaut), à
  choisir un cran sous le texte voisin. `aria-label` pour un symbole seul comme ⌘. Famille de
  tokens `--kbd-*` (tokens 0.98.0, peer `>=0.99.0` depuis SideNav).

### Corrigé (alpha.284)

- **Banner, accessibilité** : le rôle ARIA suit l’urgence. `alert` (annonce immédiate) pour
  `critical` et `warning`, `status` (annonce polie) pour `success`, `information` et `announcement`.
  Tous les bandeaux étaient en `alert`, si bien qu’un bandeau permanent (session ouverte,
  maintenance) coupait le lecteur d’écran à chaque affichage.

### Corrigé (alpha.283)

- **SideNav, chargement en rail** : `SideNav.Skeleton` reprend la géométrie d’un item du rail
  (icône centrée, libellé court dessous, 50 px de haut). Il gardait la ligne du mode déployé, tassée
  dans les 64 px du rail, et son titre de section débordait.
- **ScrollArea, ombres de défilement** : le masque couvre l’ombre sur toute sa hauteur (opaque sur
  85 % au lieu de 30 %). Une trace floue restait visible au repos, sous l’en-tête et au-dessus du
  pied de la SideNav.

### Changements cassants (BREAKING) (alpha.282)

- **SideNav** : les variables de surcharge du titre de section changent de nom, au format des
  tokens. `--sidenav-section-heading-size` devient `--side-nav-section-heading-font-size`,
  `--sidenav-section-heading-line` devient `--side-nav-section-heading-line-height`.

### Modifié (alpha.282)

- **SideNav, rail** : le bouton de bascule de l’en-tête se centre avec `--side-nav-size-header-toggle`
  (tokens 0.99.0, peer `>=0.99.0`) au lieu d’emprunter `--button-size-default-height`. Rendu inchangé.
- **SideNav, en-tête** : la hauteur minimale compte les retraits (104 px au lieu de 72 en rail), et
  le logo, le nom et l’espace masqués en rail ne portent plus la hauteur. L’en-tête du rail fait
  72 px, comme dans Figma. Marge basse de l’en-tête à 16 px (tokens 0.99.0).
- **PageToolbar** : la recherche se comprime jusqu’à 120 px au lieu de 160
  (`--page-toolbar-size-search-min-width`, tokens 0.99.0), comme dans Figma.
- **Figma** (2026-12-18) : SideNav, BottomNav, PageBar et PageToolbar débarrassées des valeurs non
  liées relevées par l’audit (paddings, rayons, gaps, bordures, largeurs). Voir `TODO.md`.

### Modifié (alpha.281)

- **Code cliquable** (Figma du 2026-12-18, page ❖ Code) : avec `onPress`, Code devient un bouton
  React Aria qui contient l'élément `code` (survol, clic, focus clavier par FocusRing). `isSelected`
  marque le fragment actif, comme la rubrique en cours d'une formule, annoncé par `aria-pressed`.
  `isDisabled` passe par l'opacité. Sans `onPress`, Code reste un élément `code` statique.
- **Code, taille** : la taille et l'interlignage suivent le texte qui entoure le fragment (12, 14 ou
  16 px), et non plus 14 px fixes.
- **Code, retour à la ligne** : un identifiant long passe à la ligne au lieu de déborder, le fond
  suit chaque morceau.
- **Code, tokens** : famille `--code-*` (tokens 0.96.0, peer `>=0.97.0` depuis Divider). Description selon la
  règle du 2026-12-13, avec `@keywords`.

### Modifié (alpha.280)

- **Divider** : lit sa famille de tokens (`--divider-color-subtle`, `--divider-color-bold`,
  `--divider-size-thickness`, `--divider-spacing-margin`, tokens 0.97.0, peer `>=0.97.0`). Rendu
  inchangé. Un Divider vertical prend la hauteur de son conteneur flex ou grid (`align-self:
stretch`), il restait à hauteur nulle dans un conteneur aligné au centre.
- **Divider, docs** : description au format du 2026-12-13 (`@keywords`), guidelines réécrites
  (l’accessibilité annonçait à tort un trait décoratif masqué, il porte `role="separator"`), story
  `Bold` et contrôle `appearance`.

### Modifié (alpha.279)

- **Storybook** : RangeCalendar, WeekCalendar, MonthCalendar, YearCalendar et TimeList passent sous
  `Components/Calendar`, comme sur la page Figma ❖ Calendar. Les identifiants de stories changent
  (`components-monthcalendar` devient `components-calendar-monthcalendar`, etc.) : mettre à jour les
  liens directs vers ces stories.
- **Calendar, docs** : correspondance des noms entre les parts Figma et le code (`<MainHeader>`,
  `<DateGrid>`, `<WeekRow>`, `<MonthGrid>`, `<YearGrid>`, `<CalendarCell>`…).

### Outillage (alpha.278)

- **Publication rétablie** : depuis le passage à pnpm 12.29.0, l'installation du workflow `Publish`
  échouait en 401 (jeton fictif de setup-node retenu par pnpm). Les versions alpha.274 à alpha.277
  ont été taguées sans être publiées. alpha.278 publie l'ensemble de leurs changements.

### Changements cassants (BREAKING) (alpha.277)

- **Checkbox, `--checkbox-surface` retirée** : la surcharge ad hoc du fond de la case disparaît au
  profit de la famille de tokens `--checkbox-*` (tokens 0.95.0).
- **Checkbox, élément racine** : `className` et `style` se posent sur une enveloppe `div`, et non
  plus sur le `<label>`. La description et le message d'erreur sont sortis du `<label>`.

### Modifié (alpha.277)

- **Checkbox refondue** (Figma du 2026-12-18, page ❖ Checkbox) :
  - tokens de composant `--checkbox-*` (case, coche, halo, zone, espacements) ;
  - case cochée sur la famille `selected`, en erreur pleine en `critical/bold` avec une coche
    `icon.on-dark-surface`, contour `icon/neutral/*` à 3:1 au moins sur toutes les surfaces sombres ;
  - halo rond au survol et au clic, coche et tiret en icônes `Check` et `Remove` (plus de SVG inline) ;
  - typographie alignée sur Field (14/20, 16/24 en `touch`, sans interlettrage négatif).
- **Checkbox, nouvelles props** : `density` (`compact`, `default`, `touch`, héritée de
  `DensityProvider` ou du groupe), `errorMessage`, `label` et `description` en `ReactNode` (un lien
  dans le libellé), rendu de `isReadOnly`.
- **Checkbox, accessibilité** : la description et l'erreur sont reliées par `aria-describedby` et
  sortent du nom accessible, l'astérisque est masqué au lecteur d'écran.
- **CheckboxGroup** : `label` (légende), `description`, `errorMessage`, `orientation`
  (`vertical`, `horizontal`), `density` transmise aux cases, `isRequired` avec astérisque,
  espacements tokenisés. JSDoc selon la règle des descriptions.
- **Menu `select-multiple`** : la case est celle de Checkbox (`CheckboxIndicator`), et non plus les
  icônes `CheckBox` et `CheckBoxOutlineBlank`.
- Tokens 0.95.0 (peer `>=0.95.0`).

### Changements cassants (BREAKING) (alpha.276)

- **Tokens 0.94.0** (peer `>=0.94.0`) : la famille `--calendar-time-option-*` disparaît (8 tokens).
  Une surcharge locale de ces variables n'a plus d'effet. Le retrait de la liste horaire passe par
  `--calendar-time-spacing-padding-x` et `--calendar-time-spacing-padding-y`.

### Modifié (alpha.276)

- **TimeList** : chaque créneau prend le rendu d'un élément de `List` (hauteur, retrait, typographie,
  survol, sélection en fond clair et texte bleu, sans arrondi), comme la liste refaite dans Figma
  avec ❖ List. La hauteur reste plafonnée par `--calendar-time-size-max-height`.
- **WeekCalendar** : l'en-tête de la colonne des numéros de semaine devient « SEM. », comme Figma.

### Corrigé (alpha.275)

- **Calendar, date du jour choisie** : son numéro reste clair sur la pastille du jour courant, dans
  les deux thèmes (`--calendar-today-color-text-selected`). En sombre, il passait en texte sombre
  sur un bleu moyen, à 2,7:1. Il atteint 5,3:1 dans les deux thèmes. Même règle dans
  `WeekCalendar` pour le jour et le numéro de la semaine en cours quand la ligne est choisie.
- Tokens 0.93.0 (peer `>=0.93.0`).

### Modifié (alpha.274)

- **Jour courant en pastille** (Figma du 2026-12-18) : une pastille ronde derrière le numéro remplace
  le contour, et le numéro passe en graisse normale. La pastille prend
  `--calendar-today-color-indicator-selected` sur une date choisie ou une borne de plage, et
  `--calendar-today-color-indicator-range` dans une plage.
- **Semaine en cours** : la même pastille marque son numéro. La barre verticale, le fond de ligne
  et le séparateur foncé disparaissent.
- Tokens 0.91.0 (peer `>=0.91.0`). Le DS ne lit plus `--calendar-today-size-indicator` ni
  `--calendar-week-color-background-current`, dépréciés.

### Outillage

- **pnpm 12.29.0** : le jeton GitHub Packages se déclare dans le `.npmrc` utilisateur, plus dans
  celui du dépôt (voir README). Storybook dépend du DS en `workspace:*`. Lockfile régénéré.

### Changements cassants (BREAKING) (alpha.273)

- **`Calendar` divisé par granularité** (décision d'Axel) : `appearance`, `isRange`, `calendars` et
  `isOpen` disparaissent.

  | Avant                                     | Après                                     |
  | ----------------------------------------- | ----------------------------------------- |
  | `<Calendar />`                            | `<Calendar />`                            |
  | `<Calendar isRange />`                    | `<RangeCalendar />`                       |
  | `<Calendar appearance="week" />`          | `<WeekCalendar />`                        |
  | `mode="period"`                           | `selectionMode="period"`                  |
  | `<Calendar appearance="month" isRange />` | `<MonthCalendar selectionMode="range" />` |
  | `<Calendar appearance="year" />`          | `<YearCalendar />`                        |
  | `<Calendar appearance="time" />`          | `<TimeList />`                            |
  | `calendars={2}`                           | `panels={2}`                              |

- L'ancien `RangeCalendar` (enveloppe de React Aria sans en-tête Comète, inutilisé) et
  `WeekCalendar.tsx` (doublon mort de la grille de semaines) sont remplacés.

### Corrigé (alpha.273)

- **`Calendar panels={2}`** (ex-`calendars={2}`) : le double calendrier à date unique reposait
  sur un calendrier de plage et ignorait `value` et `onChange`. Il choisit désormais une date.

### Modifié (alpha.272)

- **`Calendar`, recommandations du rapport** (tokens 0.89.0) : date choisie en fond plein, jour
  courant entouré d'un contour neutre, dates du mois plus contrastées, noms des jours abrégés
  (`LUN`, `MAR`…), flèche `ArrowDropDown` sur le titre du mois.
- **Densité touch** : prop `density` (ou `DensityProvider`), cellules, lignes de semaine et
  flèches à 48 px.
- **Sélecteur de semaine accessible** : une seule ligne dans l'ordre de tabulation, flèches,
  Début, Fin, Page précédente et suivante, `aria-selected`, noms accessibles en toutes lettres.
- **Liste horaire** (`appearance="time"`) : sur la `ListBox` de React Aria, sélection en mode non
  contrôlé (`defaultValue`), clavier, ascenseur visible, créneau choisi centré au montage.

### Modifié (alpha.271)

- **`ButtonGroup` en `column` : action principale en haut**, comme dans Figma. Les boutons
  s'écrivent toujours action principale en dernier, le groupe les inverse en colonne, dans le DOM
  comme à l'écran. Pied `bottom` du `Drawer` concerné.

### Ajouté / Modifié (alpha.270)

- **`Calendar` sur ses tokens `calendar.*`** (tokens 0.88.0) : conteneur, en-tête, jours de la
  semaine, cellules, jour courant, semaine en cours, double calendrier, liste horaire. Plus aucune
  valeur en pixels dans ses modules CSS (garde dans `Calendar.test.tsx`).
- **Sélection sur la famille `selected`** : bornes de plage en `background.selected.bold` (le fond
  lisait un token de bordure), texte choisi en `text.selected` (au lieu d'un rôle de statut),
  intervalle de plage plus clair, trait du jour courant en `border.selected` (et non la couleur du
  focus). Rendus légèrement changés, en clair comme en sombre.
- **Liste horaire** : créneaux de 32 px alignés sur les options de `Select` (28 px avant).
- **Boutons précédent et suivant** : `Button` icône seule partout. Le double calendrier utilisait un
  bouton React Aria brut avec des chevrons pleins de 20 px, le simple des chevrons de 24 px.
- **Correctifs** : trait du jour courant lisible sur une borne de plage. Ligne de semaine
  sélectionnée : le séparateur et le jour courant ne passent plus en blanc sur un fond clair.
- **Story Calendar / Cellule** : rend le vrai `CalendarCell` au lieu de recopier ses styles (la copie
  avait divergé).
- **Tokens** : `@aexae/comete-design-tokens` `>=0.88.0`.

### Ajouté / Modifié (alpha.269)

- **`ButtonGroup`, écart en token** : l'écart entre les boutons lit `--button-group-spacing-gap`
  (tokens 0.87.0, même valeur qu'avant). Toute rangée de boutons passe par `ButtonGroup`.
- **`ButtonGroup layout="column"`** prend toute la largeur de son conteneur, même dans un parent en
  flex (pied de Drawer).
- **`DrawerFooter`** : la documentation et les stories posent les actions dans un `ButtonGroup`,
  empilé (`column`) pour un drawer `bottom`. Le pied garde son propre écart pour un contenu mixte.
- **Tokens** : `@aexae/comete-design-tokens` `>=0.87.0`.

### Ajouté / Modifié (alpha.268)

- **`Field`, libellé natif et rattachement au contrôle** : le libellé est maintenant un `<label>`
  (et non un `<span>`) relié au contrôle par `htmlFor`. Quand `children` est un élément unique
  (`TextField`, `Select`, `<input>`…), `Field` lui transmet un `id`, un `aria-describedby` vers le
  message, l'état obligatoire (`aria-required`, sans attribut `required` natif) et l'état d'erreur
  (`aria-invalid`). Cliquer sur le texte du libellé place le focus dans le champ. Le message
  d'erreur (`messageType="critical"`) est rendu avec `role="alert"`. L'astérisque est masqué aux
  lecteurs d'écran (l'état est porté par le contrôle) et reste collé au dernier mot du libellé.
- **`Field`, prop `headingLevel`** (2 à 6) : place le libellé dans un **titre**, pour une question
  qui doit figurer dans le plan de la page ou nommer un groupe de réponses. Le niveau n'a aucun
  effet visuel (h2 sans titres de section, h3 avec). Champ seul : `<hN><label for>`, le rattachement
  natif et le clic sur la question sont conservés. Plusieurs enfants (cases, boutons radio) :
  `role="group"` nommé par le titre (`aria-labelledby`), sans `<label>`. La largeur du champ entier
  est plafonnée à 65ch (mesure de lecture d'une question jusqu'à 255 caractères). Sans la prop,
  rien ne change. Type `FieldHeadingLevel` exporté.

- **Densité `touch` : texte à 16 px / 24 px** (`InputContainer` et libellé de `Field`). WKWebView
  (iOS, `@capacitor/ios`) zoome la page à la mise au point d'un champ dont le texte fait moins de
  16 px ; la densité `touch` est celle des écrans mobiles. À `touch` seulement, le texte de la
  saisie passe de `--font-size-ui-xs` / `--line-height-ui-xs` à `--font-size-ui-s` /
  `--line-height-ui-m`, et le libellé de 14 / 20 à ces mêmes tokens. `compact` et `default` ne
  bougent pas (14 / 18 pour la saisie, 14 / 20 pour le libellé), le message reste à 12 / 16 partout.
  **Aucune hauteur ne change** : l'échelle 24 / 32 / 48 est inchangée (16 / 24 tiennent dans les
  48 px avec le padding `touch`).
- **`Field`, prop `density`** (`compact | default | touch`) : résolue par `useDensity`, comme
  `TextField`, `Select` et `Button`. Priorité : prop de `Field`, puis densité explicite de l'enfant,
  puis `DensityProvider`, puis `default`. `Field` transmet la densité résolue à son enfant unique
  si celui-ci n'en définit pas : libellé et saisie ne sont jamais à deux densités. Ce n'est pas
  une taille de libellé (un seul registre).

### Changements cassants (BREAKING) (alpha.268)

- **`Field`, une seule taille de libellé : 14 px / 20 px, medium, qui revient à la ligne.** Le
  libellé passe de 12 px à 14 px (`--font-size-ui-xs`) et `white-space: nowrap` est retiré : un
  libellé long n'est plus coupé en silence. Le même composant sert « Nom du site » et une question
  de 255 caractères. Visible sur tous les champs existants (libellé plus grand, hauteur du champ
  +2 px par ligne de libellé). Pas de prop de taille.

### Corrigé (alpha.267)

- **Drawer** : l'ouverture d'un drawer modal ne décale plus la page derrière lui. Le Drawer libérait
  le couloir de la barre de défilement (pour que le voile couvre tout l'écran) : la barre
  disparaissait et la page s'élargissait d'autant, sur les postes où elle prend de la place
  (Windows, macOS réglé pour toujours l'afficher). Il rend maintenant sa largeur en
  `padding-right` sur `<html>`, une seule fois pour des drawers empilés, et la retire à la
  fermeture.

### Storybook

- **Icon Explorer, bloc Omnis** : l'explication s'affiche sous « Télécharger le script », le bouton
  Info et son popover sont retirés.
- **Icon Explorer, PNG** : la copie et le téléchargement du PNG suivent la taille choisie dans le
  volet (ils sortaient toujours en 256 px). La taille entre dans le nom du fichier.

### Storybook

- **Icon Explorer, bloc Omnis** : logo Omnis en tête du bloc, explication réduite à « Réimporte
  l’icône sur son ID dans #ICONS. ».

### Documentation

- **Storybook, thème sombre des pages de doc** : la page suit le thème choisi dès l'ouverture
  (globals de l'URL ou de la toolbar), fond posé sur `--surface-default`. Avant, elle restait
  blanche avec des textes clairs. L'onglet choisi (Code, Guidelines) est conservé quand on
  change de thème. Le tableau comparatif des guidelines n'a plus les lignes alternées de Storybook.

### Storybook

- **Icon Explorer, volet d'une icône** : ordre de la maquette Figma (variantes, couleur, taille,
  spacing, puis Omnis, puis import et exports). Bloc Omnis : « Copier l’id Omnis » et
  « Télécharger le script », l’explication dans un popover ouvert par l’icône Info. Boutons de
  téléchargement et de copie avec leur icône.

### Modifié (alpha.266)

- **Icônes 0.19.0** (`@aexae/comete-icons`, peer `^0.19.0`) : le dessin `spacing="none"` de 60
  icônes remplit maintenant les 16 px, comme les autres (il gardait la marge du 24 px, réduit aux
  2/3). Ces icônes paraissent plus grandes en `spacing="none"`, notamment dans `IconTile` et pour
  les chevrons. Le 24 px (`spacing="default"`) ne change pas.
- **Script Omnis de l'Icon Explorer** : le 16 px est exporté en duotone `spacing="none"`, le 32 px
  reste en duotone `spacing="default"`.

### Documentation

- **Banner, onglet Guidelines** : comparatif Banner, SectionMessage et Snackbar (portée, origine,
  emplacement, durée, annonce, exemple), cas d'usage et bonnes pratiques réécrits. L'encart
  accessibilité dit maintenant ce que fait le composant (`role="alert"`, annonce immédiate).
- **`GuidelinesFlat`** : prop `compare`, tableau « Choisir entre » réutilisable par les autres
  pages de composant.

### Modifié (alpha.265)

- **Icônes 0.18.1** : le script Omnis de l'Icon Explorer affiche la fenêtre W_WORKING pendant
  l'import, avec l'étape en cours, et un message en cas d'erreur. Il est téléchargé en Latin-1
  (Windows-1252), pour garder les accents de ces messages.

### Changements cassants (BREAKING) (alpha.264)

- **Icônes 0.18.0** (`@aexae/comete-icons`, peer `^0.18.0`, au lieu de `^0.15.0` qui excluait déjà
  les versions 0.16 et 0.17) : `PhotoCamera` supprimée (utiliser `Camera`), `Reference` supprimée
  (utiliser `LabelImportant`, qui reprend son dessin). Aucun usage dans le DS.

### Ajouté (alpha.264)

- **Icônes DominoMask et ComedyMask** (anonymisation, pseudonymisation), couleurs d'icône
  `cometeSecondary`, `cycleDay`, `cycleNight` et `warningSubtle`. Toutes les icônes ont un ID Omnis.
- **Icon Explorer, bouton « Script Omnis »** : télécharge le script qui ajoute l'icône dans
  `#ICONS`, sur son ID ou sur le prochain slot libre (page et slot affichés). Nécessite oIcons page
  et slot (`oicons_page_slot_154`).
- **Icon Explorer, liens Figma** des 35 icônes qui n'en avaient pas.

### Modifié (alpha.264)

- **Couleur d'icône `comete`** : pointe sur `--icon-comete-primary` (et ses variantes sur surface
  sombre ou claire) au lieu des tokens dépréciés.

### Ajouté (alpha.263)

- **Card, prop `decoration`** : élément posé par-dessus la carte, hors rognage, qui peut dépasser
  du bord (pastille à cheval sur un coin, ruban). Il se positionne lui-même par rapport à la carte.

### Modifié (alpha.263)

- **Card, rognage déplacé sur une couche de contenu** : la carte ne rogne plus rien elle-même
  (alpha.259 rognait toute la carte). Ses enfants vivent dans une couche intérieure, seule rognée
  sur l'arrondi. Anneau de focus, poignée de glissement et décoration restent entiers. La couche
  reprend la mise en page flex posée sur la carte (direction, alignement, gouttière), donc un
  `className` ou un `style` agit sur les enfants comme avant. Dimensions des cartes inchangées.
- **Card, anneau de focus** : retour au `FocusRing` commun, l'`outline` de l'alpha.259 disparaît.
- **À savoir** : l'espacement intérieur se pose sur le contenu. Posé sur la carte, il décale la
  couche rognée d'autant.

### Modifié (alpha.262)

- **Spotlight, tokens de composant (tokens 0.86.0)** : largeur de la carte
  (`--spotlight-size-width`, la prop `width` la remplace) et pulsation (`--spotlight-pulse-*`).
  Peer `>=0.86.0`.
- **Spotlight, mouvement** : la carte entre avec le mouvement du Popover une fois placée.
  L'ancienne animation ne se déclenchait jamais (le `Dialog` de React Aria ne pose pas
  `data-entering`). La pulsation s'arrête sous `prefers-reduced-motion: reduce`.
- **Spotlight, étape courante visible** : l'avancement du tour passe de `inverted` à `default`.
  Son point courant était blanc sur la carte claire.
- **Décalages en pixels** : les valeurs par défaut numériques du Popover (`offset`,
  `containerPadding`) et du Spotlight (`offset`, `targetPadding`, `targetBorderRadius`, marge au
  bord) viennent de constantes vérifiées contre `--space050`, `--space100` et `--radius050`.

### Documentation (alpha.261)

- **Nouvelle règle de description des composants** (`docs/figma-mcp-rules.md` §3) : une définition
  qui commence par le nom du composant (140 caractères au plus), une orientation « Pour …,
  utiliser … » si un voisin prête à confusion, et des mots-clés de recherche (`@keywords`)
  recopiés dans Figma. Premier lot de 10 composants : AppIcon, Avatar, Button, ButtonGroup,
  Checkbox, EventLogo, Logo, ModalDialog, SectionMessage, Switch. `descriptions.test.ts` applique
  la nouvelle règle à ces composants, l'ancienne aux autres (liste `LEGACY`).

### Ajouté (alpha.260)

- **AppIcon** : icône d'application d'un logiciel Comète, le pictogramme sur une tuile carrée en
  `--surface-default` (`entity`, `size`, 64 px par défaut). Set Figma ❖ Logo / AppIcon.
- **EventLogo** : cartouche du Comète Club ou du Café Comète (`event`, `theme` selon le fond,
  `size`). Set Figma ❖ Logo / Events.
- **Logo Mono** : apparences `black` et `white` (set Figma ❖ Logo / Mono), pour la broderie, la
  gravure ou l'impression une couleur. Story `Mono`.

### Déprécié (alpha.260)

- **Logo `entity="club"` et `entity="cafe"`** : remplacés par `EventLogo`. Toujours rendus,
  retirés des stories, retrait à la prochaine version majeure de `@aexae/comete-logos`.

### Dépendances (alpha.260)

- `@aexae/comete-logos` 0.15.1 → 0.17.0.

### Changements cassants (BREAKING) (alpha.259)

- **Card rogne son contenu** : `overflow: clip` sur la carte. Le fond d'un enfant pleine largeur
  (en-tête d'Accordion, bandeau, image) s'arrête à l'arrondi et ne dépasse plus du coin. Tout
  enfant qui dépassait volontairement de la carte (pastille à cheval sur un coin, anneau de focus
  extérieur d'un élément collé au bord) est désormais coupé. Les calques en portail ne sont pas
  concernés.

### Modifié (alpha.259)

- **Sélecteurs en mode saisie, calendrier hors rognage** : `PopoverPanel` passe dans la couche
  supérieure du navigateur (API Popover, `popover="manual"`) à l'endroit où son CSS le plaçait. Il
  reste à sa place dans le DOM (focus, tabulation, thème du bloc) et suit le champ au défilement
  et au redimensionnement. Il s'ouvre vers le haut quand la place manque dessous, et reste dans la
  largeur de la fenêtre. Sans API Popover, comportement inchangé.
- **Card, anneau de focus** : dessiné en `outline` sur la carte (lien, bouton, élément de groupe),
  à la place d'un `FocusRing` enfant que le rognage aurait coupé.
- **Stories Card** : `ClippedContent`, `WithPicker` et sa jumelle de test, jouées dans Chromium,
  WebKit et Firefox.

### Modifié (alpha.258)

- **Popover, mouvement sur tokens** : entrée en `--duration-normal` et `--easing-entrance`, sortie
  en `--duration-fast` et `--easing-exit`, au lieu de 150 et 100 ms en dur. Le calque glisse de
  `--space050` depuis le côté de son déclencheur (`data-placement` : au-dessus, il monte). Aucune
  animation sous `prefers-reduced-motion: reduce`.
- **Panneaux des sélecteurs en mode éditable** : ils entrent avec le même mouvement que le
  Popover. Une story de test vérifie dans les trois moteurs qu'ils prennent la surface et le
  thème du bloc.

- **BrandProvider, texte du Button contained brand** : le texte est choisi par contraste sur le fond
  de marque généré, dans chaque thème. Il garde le texte clair (`text-on-dark-surface`) s'il atteint
  4,5:1 au repos, au survol et à l'appui, sinon il prend le plus lisible des deux
  (`text-on-light-surface` sur un fond clair). `BrandProvider` surcharge pour cela
  `--button-color-contained-brand-text-default`, et l'icône du bouton suit le texte. Nouvelles
  fonctions exportées `brandForeground` et `contrastRatio`.
- **Générateur de marque resynchronisé avec les tokens** : `border-brand-bold` clair en palier 700
  (était 900), `background-brand-bold` sombre en 700, 600 et 500 (était 600, 500 et 400),
  `text-brand-boldest` sombre en 200, 100 et 50 (était 300, 200 et 100). Un test compare désormais
  chaque palier du générateur à la famille `comete-*` des tokens.

### Corrigé (alpha.256)

- **MonthPicker, YearPicker, placeholder coupé** : en mode saisie, le placeholder « MM » (et
  « AAAA ») était rogné. La largeur du champ était exprimée en `ch`, unité calée sur le chiffre
  « 0 », plus étroit que les capitales. Chaque champ est maintenant dimensionné par un gabarit
  invisible qui reprend son placeholder (`.segment`, `data-sizer`). Story `Empty` ajoutée aux
  deux composants, avec un test de mesure joué dans Chromium, WebKit et Firefox.
- **Stories MonthPicker, YearPicker, WeekPicker** : le libellé « Sélection » n'affiche plus
  `undefined` quand le champ est vidé.

### Storybook

- **Icon Explorer et ID Omnis** : le volet de détail affiche les ID Omnis de l’icône. Une recherche
  faite de chiffres seulement affiche l’ID sous le nom de chaque icône trouvée (la recherche par ID
  existe depuis comete-icons 0.15.0).
- **Icon Explorer et Figma** : l’onglet Design ouvre la page du fichier « Comète icons », le volet
  de détail ouvre l’icône elle-même. Table des nœuds générée par `pnpm figma:icon-nodes`
  (`storybook/stories/_iconFigmaNodes.ts`).

### Modifié (alpha.255)

- **Popover, tokens de composant (tokens 0.84.0)** : le Popover lit `--popover-*` (surface,
  contours, épaisseur, rayon, élévation, largeur minimale). Double contour concentrique sans
  conteneur de plus : le filet intérieur est la bordure, le contour extérieur une ombre pleine
  posée au-dehors. Peer `>=0.84.0`.
- **Sélecteurs et Spotlight au style du Popover** : les panneaux des sélecteurs en mode éditable
  passent par `PopoverPanel` (interne, rendu sur place pour garder le focus dans le champ et
  l'ordre de tabulation). La carte du Spotlight reprend la même surface. Rayon de 12 px et double
  contour partout.
- **Ombre de défilement en sombre** : encre noire, de nouveau visible sur la page sombre.
- **Gouttière de page sous `laptop`** : 16 px au lieu de 12 (`--page-spacing-gutter-mobile`),
  comme Figma. PageBar, PageToolbar et PageBody s'élargissent d'autant.

### Modifié (alpha.254)

- **Tokens 0.83.0 (valeurs Figma)** : en sombre, les surfaces surélevées (`--surface-raise-*`)
  s'assombrissent et les calques (`--surface-overlay-default`) s'éclaircissent, le calque repasse
  au-dessus de la carte. En clair, `--border-comete-primary-bold` et `--border-brand-bold` passent
  au bleu 700 (Button outlined, Card outlined). Contour de Card raised visible en sombre. Icône de
  BottomNav au repos un cran plus foncée. Peer `>=0.83.0`.
- **Popover** : double contour comme dans Figma, contour extérieur
  (`--border-surface-overlay-outer`) et filet intérieur (`--border-surface-overlay-inner`), rayon
  de 12 px (`--radius150`, au lieu de 6 px).
- **ModalDialog et Drawer** : filet intérieur seul (`--border-surface-overlay-inner`), comme dans
  Figma. En clair, ce filet est invisible.
- **Sélecteurs de date, d'heure, de semaine, de mois et d'année, Spotlight** :
  `--border-surface-overlay` (déprécié) remplacé par `--border-surface-overlay-outer`.

### Ajouté (alpha.253)

- **ButtonGroup, prop `layout`** : `"inline"` (par défaut, rangée) ou `"column"` (boutons empilés
  sur toute la largeur, pour un écran sous `tablet` ou un panneau étroit). L'ordre du DOM ne change
  pas. Type `ButtonGroupLayout` exporté. Variante `layout` ajoutée au `❖ ButtonGroup` Figma.

### Modifié (alpha.253)

- **ButtonGroup, règle d'usage** : 2 à 4 boutons (au lieu de 2 ou 3). Hiérarchie documentée :
  action principale `contained` `brand` à droite, secondaire `outlined` neutre, tertiaire `subtle`
  neutre. Description, JSDoc, stories et Figma alignés.

### Documentation

- **Tag** : description d’usage selon la règle des composants (JSDoc, story, Figma). Le Tag sort de la
  liste `PENDING` de `descriptions.test.ts` : tous les composants sont désormais couverts.

### Modifié (alpha.252)

- **Surfaces sombres, tokens 0.82.0** : valeurs revues dans Figma. En sombre, la page
  (`--surface-default`) passe à #1d1d1f, le creux (`--surface-sunken-default`) à #18181a, le
  surélevé (`--surface-raise-default`) à #303134 et les calques (`--surface-overlay-default`) à
  #26272a. Le clair ne change pas. Peer `>=0.82.0`.

### Modifié (alpha.251)

- **Drawer, coins** : les drawers left et right n'ont plus de coins arrondis. Le drawer bottom
  garde ses 16 px (`--drawer-radius-bottom`). Tokens `>=0.81.0` (`--drawer-radius-side` retiré).

### Changements cassants (BREAKING) (alpha.250)

- **Drawer, tokens 0.80.0 requis** : `--drawer-radius` est remplacé par `--drawer-radius-side`
  (12 px, left et right) et `--drawer-radius-bottom` (16 px). Peer `>=0.80.0`.

### Modifié (alpha.250)

- **Drawer, coins** : 12 px sur les drawers left et right, 16 px gardés sur le drawer bottom.
- **Drawer, empilement fluide** : le drawer recouvert recule par `transform` (sa largeur ne change
  plus, son texte ne se réécrit plus) et s'assombrit au rythme du glissement du drawer qui arrive,
  avec la même durée et la même courbe. Il revient au rythme de la sortie.
- **Drawer inline sans sursaut** : le contenu garde sa largeur pendant l'ouverture et le repli (le
  panneau le découvre), et le panneau prend la hauteur de son conteneur au lieu de la dicter. Il
  est collé au bord de son conteneur : plus de coins arrondis, un filet côté contenu seulement, et
  la story retire l'écart et la marge autour du panneau. Une taille en pourcentage laisse le
  contenu suivre la largeur.

### Modifié (alpha.249)

- **Avatar xsmall, notification en pastille** : sur un avatar xsmall, `notification` affiche une
  pastille critical (Badge `importance="low"`, sans nombre) en haut à droite, symétrique de la
  présence. Le compteur reste à partir de small.

### Modifié (alpha.248)

- **Avatar, badges lisibles** : sur un avatar xsmall ou small, le badge de notification et la
  pastille de présence gardent la taille du Badge (16 px de haut, pastille de 8 px). Ils étaient
  réduits à 50 et 75 %, soit un libellé de 6 px et une pastille de 4 px en xsmall. Les grands
  avatars agrandissent toujours leurs badges.

### Changements cassants (BREAKING) (alpha.247)

- **Drawer, tailles en px** : `narrow` 320, `medium` 480, `wide` 640 (tokens `--drawer-size-*`) au
  lieu de 30, 50 et 75 % de l'écran. `extended` (90 %), `full` et `auto` ne changent pas.
- **Drawer, côté par défaut** : `placement` vaut `right` (était `left`). Passer `placement="left"`
  pour la navigation.
- **Drawer, `mode`** remplace `isModal` : `mode="inline"` au lieu de `isModal={false}`.
- **Drawer, empilement « push » supprimé** : la prop `stacking` et le type `DrawerStacking`
  disparaissent. L'empilement par superposition reste (un drawer en ouvre un autre).
- **Drawer, `swipeable`** ne s'applique plus qu'au placement `bottom` (avertissement sinon).

### Ajouté (alpha.247)

- **DrawerHeader** : `subtitle` (relié par `aria-describedby`), `onBack` et `backLabel` (bouton
  retour pour une navigation interne), `actions`, `closeLabel` (libellé « Fermer » paramétrable).
- **Drawer** : `isDismissable` et `isKeyboardDismissDisabled` pour protéger un formulaire en cours
  (le clic sur le voile ou Échap ne ferment plus). Type `DrawerMode`.
- **Drawer inline** : nommé par le titre de son `DrawerHeader` (`aria-labelledby`), il s'ouvre et
  se replie en largeur au lieu d'apparaître d'un coup.
- **Stories** : « Drill-in (retour) » et « Formulaire protégé ».

### Modifié (alpha.247)

- **Drawer sur les tokens de composant `--drawer-*`** (tokens 0.79.0) : rayon 16 px (4 avant),
  comme Figma. Couleurs, ombre, marges, durées et empilement passent par la famille. Plus de
  bordure en px ni de couleur brute.
- **Drawer sous `tablet`** : un drawer latéral prend toute la largeur, sauf `size="auto"`, et
  aucun drawer n'a de coins arrondis.
- **`placement="top"`** est déprécié (avertissement en développement).
- **Storybook** : la SideNav dans un Drawer passe en `size="auto"`.
- **Tokens 0.79.0**, peer `>=0.79.0`.

### Modifié (alpha.246)

- **Badge sur les tokens de composant `--badge-*`** (tokens 0.78.0). Aucun changement d'API. Couleurs
  selon les paires déclarées des fonds : texte blanc fixe sur les fonds high (information, success,
  accents, en sombre le texte devenait foncé, 2,2 à 3,2:1), encre fixe sur warning et turquoise,
  `text.neutral.boldest` sur warning medium (lisible en sombre). La pastille `low` prend la couleur
  d'icône du rôle : 3:1 sur la surface dans les deux thèmes (2,3 à 2,8:1 en sombre avant).
- **Découpe du Badge** : la surcharge des conteneurs devient `--badge-cutout-color-surface` (était
  `--badge-cutout-color`, variable non publiée). Popover, Drawer, ModalDialog et BottomNavItem
  suivent. Une application qui posait `--badge-cutout-color` doit la renommer.
- **Badge dans un ToggleButton ou un BottomNavItem désactivé** : plus d'estompage en double (0,14
  d'opacité au lieu de 0,38), le conteneur s'estompe seul.
- **Tokens 0.78.0, effets visibles** : fonds subtlest sombres plus profonds (950), texte de famille
  AA dessus. Fond turquoise plein avec texte foncé (Button contained et Card bold turquoise), teal
  plein plus soutenu en sombre, texte turquoise plus foncé en clair. Peer `>=0.78.0`.
- **Cluster** : l'exemple de la JSDoc utilisait `<Badge>` avec des enfants, remplacé par `<Tag label>`.

### Modifié (alpha.245)

- **Descriptions de composants** : chaque composant a une description qui dit ce qu'il est,
  quand l'utiliser et quoi prendre à la place (240 caractères au plus). Même texte en tête du
  JSDoc, de la page Storybook et du composant `❖` dans Figma. Le Tag suivra avec sa refonte.
- **Guidelines** : onglet ajouté sur ScrollArea, Theme (« Thème sur un bloc »), Tab et MenuItem.
  Toutes les pages de composant en ont un.
- **Test** `src/components/descriptions.test.ts` : JSDoc conforme et story alignée, sinon la CI échoue.

### Ajouté (alpha.244)

- **Règles ESLint partagées** : nouvel export `@aexae/comete-design-system/eslint`
  (`configs.app`, `configs.strict`). Refuse l'attribut `data-theme` écrit à la main, et en
  mode strict tout portail créé hors du design system.
- **Avertissement en développement** : un Popover (donc Popup, Menu, Select, sélecteurs)
  ouvert depuis un élément thémé par un `data-theme` écrit à la main le signale en console.
- **Registre des calques** (`storybook/stories/_overlayRegistry.tsx`) et matrice du thème
  de bloc générée à partir de lui : 14 calques, 4 situations (bloc sombre dans une page
  claire, l'inverse, bloc imbriqué, marque), 3 cas croisés (calque ouvert depuis un calque,
  modale dans un conteneur, thème changé pendant l'ouverture), 3 moteurs.
- **Gardes** : `src/tokens/overlayCoverage.test.ts` fait échouer la CI si un composant ouvre
  un calque sans figurer au registre, ou crée un portail hors des enveloppes.

### Modifié (alpha.244)

- **Point de passage unique des calques** : ModalDialog, Drawer, QuickActionsMenu et
  Spotlight passent par une enveloppe interne (`components/_overlay`) qui reprend le thème
  du bloc. Avec `Popover`, ce sont les deux seuls fichiers autorisés à créer un portail.
  Aucun changement d'API ni de rendu.
- **CI** : moteurs Playwright mis en cache.

### Changements cassants (BREAKING) (alpha.243)

- **Tokens 0.77.0, `--text-default-*` renommés en `--text-neutral-*`** dans tout le DS
  (composants, styles partagés dont `themeScope`, stories dont ThemeOnBlock), comme les autres
  familles neutres. Les anciens noms restent des alias dépréciés côté tokens : une application qui
  les lit fonctionne encore, mais doit migrer. Peer `>=0.77.0`.

### Modifié (alpha.243)

- **Tag bold neutral et Badge neutral high** : texte blanc fixe
  (`--text-on-dark-surface-neutral-boldest-default`). En sombre, le texte inversé devenait foncé
  sur un gris moyen (2,6:1), il passe à 5,6:1.
- **Tokens 0.77.0, effets visibles** : anneau de focus plus soutenu en clair (`blue.600`, 3:1 sur
  toutes les surfaces), texte tertiaire plus lisible en sombre, icônes d’accent et de succès plus
  foncées en clair, icône du bouton d’action de la BottomNav blanche dans les deux thèmes.

### Ajouté (alpha.242)

- **Theme** : nouveau composant qui thème un bloc en clair ou en sombre, quel que soit le
  thème de la page (`<Theme mode="dark">`). Pose `data-theme`, rétablit la couleur du texte
  et la surface (`hasBackground`), et transmet le thème par contexte. Remplace le
  `data-theme` écrit à la main. Hook `useThemeScope()` (thème et marque du bloc le plus proche).
- **Calques flottants** : Popover (donc Popup, Menu, Select, DatePicker, TimePicker,
  MonthPicker, WeekPicker, YearPicker), ModalDialog, Drawer, QuickActionsMenu et Spotlight
  reprennent le thème et la marque du bloc qui les ouvre. Rendus hors du bloc, ils
  prenaient le thème de la page.
- **Tests en navigateur** : matrice du thème de bloc (calques d'un bloc sombre dans une page
  claire et l'inverse, bloc imbriqué, marque) jouée dans Chromium, WebKit et Firefox
  (`pnpm test:browsers` dans `storybook/`, nouvelle étape de CI).
- **Garde** : `src/tokens/themeScope.test.ts` interdit `[data-theme]`,
  `prefers-color-scheme` et `light-dark()` dans les CSS Modules.

### Modifié (alpha.242)

- **Tokens 0.76.0** : `color-scheme` posé par chaque thème (contrôles natifs et ascenseurs
  non stylés suivent le thème), et quatre tokens `background.skeleton.default`,
  `background.scrollbar.default`, `background.scrollbar.hovered`,
  `background.scroll-shadow.default`. Peer `>=0.76.0`.
- **Skeleton, ScrollArea, zones défilantes** : les 17 règles écrites sous
  `[data-theme="dark"]` ou `prefers-color-scheme` sont remplacées par ces tokens. Elles
  restaient sombres dans un bloc clair imbriqué dans une page sombre.
- **ScrollArea** : en thème clair, le pouce fonce d'un cran (au repos et au survol). Il
  partage désormais la couleur des zones défilantes natives. Le sombre ne change pas.
- **BrandProvider** : avec `name`, la marque lit le thème sur l'élément de marque lui-même
  et non sur un ancêtre. Corrige la marque sombre appliquée à un bloc clair dans une page
  sombre. Le provider reprend le thème du `Theme` englobant, et la marque suit la
  préférence du système quand aucun thème n'est posé.
- **Lecture des tokens** : les gardes du DS et l'explorateur de tokens lisent
  `tokens.flat.json` au lieu de chercher `:root {` dans le CSS.

### Ajouté (alpha.241)

- **Page.Bar** : prop `subtitle` optionnelle, affichée sous le titre en texte secondaire et
  tronquée sur une ligne (token `--page-bar-color-subtitle`). Omise, la barre garde sa
  structure. Story « With subtitle ». Aligné sur la propriété `subtitle` de ❖ PageBar.

### Modifié (alpha.241)

- **Tokens 0.74.0** : `page-bar.color.subtitle`.
- **Dépendance aux tokens** : `latest` en devDependency (racine et Storybook, resté en 0.73.0
  jusqu'ici), peer `>=0.74.0` au lieu de `^0.68.0`, première version qui porte
  `--page-bar-color-subtitle`.

### Ajouté (alpha.240)

- **Storybook** : page « Foundation / Thème sur un bloc », avec deux tests joués en navigateur
  (clair et sombre côte à côte, bloc clair dans un bloc sombre).

### Modifié (alpha.240)

- **Tokens 0.73.0** : un bloc portant son propre `data-theme` est thémé en entier. Les tokens de
  composant et le sémantique clair y sont redéclarés, ils n'étaient résolus que sur `:root`.
- **BrandProvider** : l'override de marque vise aussi les blocs `[data-theme]`, pour qu'un bloc
  thémé garde la couleur du client.

### Ajouté (alpha.239)

- **Storybook** : page « Illustration animée » pour `NfcBadgeScan` (états `prompt`, `success`,
  `error`). Les illustrations animées ne figurent pas dans l'explorateur d'`Illustration`, qui
  ne liste que le registre statique.

### Modifié (alpha.239)

- **Tokens 0.72.0** : `illustration.result.color.success.background` et
  `illustration.result.color.critical.background` pour les pastilles de résultat.
- **Illustrations 0.1.0-alpha.7** : `NfcBadgeScan` lit ces deux tokens.

### Modifié (alpha.238)

- **Illustrations 0.1.0-alpha.6** : nouveau point d'entrée `@aexae/comete-illustrations/animated`
  avec `NfcBadgeScan` (consigne animée de lecture d'un badge NFC). Aucun composant du design
  system ne l'utilise pour l'instant.

### Modifié (alpha.237)

- **Tokens 0.71.0** : surfaces reprises de Figma. En thème sombre, `surface.default`,
  `surface.sunken`, `surface.overlay` et `surface.raise` changent de valeur, changement visible
  sur toutes les pages. En clair, `surface.inverted` passe sur `dark-grey.solid.400`.
- **InputContainer** : le fond au survol lit `surface.sunken.default`, `surface.sunken.hovered`
  étant retiré des tokens.

### Modifié (alpha.236)

- **Tokens 0.70.0** : en thème sombre, le voile `surface.mask` (et donc `blanket`, sous Drawer,
  ModalDialog, QuickActionsMenu et Spotlight) passe sur les gris clairs translucides
  `dark-grey.alpha`, comme dans Figma. Changement visible : le voile éclaircit la page au lieu de
  l'assombrir. Nouvelle famille de tokens `illustration.*` pour les illustrations en aplats.

### Modifié (alpha.235)

- **Text** : interlignes alignés sur les styles Figma. `large` passe de 20 à 24 px
  (`--line-height-ui-m`), `medium` de 18 à 20 px (`--line-height-ui-s`), `xsmall` de 14 à 16 px
  (`--line-height-ui-xxs`). Changement visible : un texte de ces tailles sur plusieurs lignes est
  plus haut.
- **Tokens 0.69.0** : en thème sombre, fond `brand` bold (Button contained brand, Card bold brand)
  plus foncé d'un palier, textes `brand` et `critical` boldest plus clairs, bordure discrète du
  cycle de jour plus marquée. Valeurs reprises de Figma.

### Ajouté (alpha.234)

- **Text** : trois tailles de plus, `xlarge` (20 px, interligne 24), `xxlarge` (28 px, interligne 32) et `xxxlarge` (32 px, interligne 40), en `regular`, `medium` et `bold`. Ce sont les styles
  Figma Body/XL, Body/XXL et Body/XXXL, pour un grand texte d'interface qui n'est pas un titre
  (chiffre mis en avant, initiales d'un grand avatar).
- **Hero** et **Heading** : prop `weight` (`semibold` ou `bold`), comme les styles Figma
  Hero/…/Semibold et Bold, Headings/…/Semibold et Bold. Sans `weight`, la graisse reste celle de
  la taille (Hero : `bold` de `xxlarge` à `large`, `semibold` en dessous. Heading : `semibold`).
  Types `HeroWeight` et `HeadingWeight` exportés.

### Corrigé (alpha.233)

- **Stories du Button** : les liens Figma pointaient vers l'ancien `❖ _Button (deprecated)`. Ils
  renvoient maintenant au `❖ Button` actuel, sur la variante qui a la même apparence et la même
  couleur que la story. La story Inverted a désormais son lien.

### Modifié (alpha.232)

- **Welcome** : le logo de la comète n'est plus modifié. Lumière (chevelure et queue) et
  changement de cap retirés, le logo est fixe. Seul le cosmos défile derrière lui.

### Modifié (alpha.231)

- **Welcome** : la lumière de la comète part désormais de sa tête arrondie (l'ancien halo
  éclairait le côté de la queue). Une chevelure blanche et dorée sur la tête, et une queue qui
  s'étire dans l'axe du glyphe (cœur chaud étroit, voile froid plus large), dans le même axe que la
  dérive du cosmos. Lumière et logo pivotent ensemble.

### Modifié (alpha.230)

- **Welcome** : les orbites du hero sont remplacées par un cosmos. Trois plans d'étoiles dérivent
  lentement en parallaxe vers le haut à gauche, à l'opposé de la course de la comète, qui change
  doucement de cap (cycle de 48 s). Les étoiles s'estompent sous le texte. Tout s'arrête avec
  `prefers-reduced-motion`.

### Ajouté (alpha.229)

- **`Page contentWidth`** (`full` par défaut, `wide`, `medium`, `narrow`) : plafonne la largeur du
  contenu en élargissant la gouttière `--page-gutter` au lieu de poser un `max-width`. Bar, Toolbar
  et Body restent alignés sur la même colonne, les fonds restent pleine largeur et `Bleed isFull`
  va toujours jusqu'au bord de la Page. Tokens `--page-size-content-max-width-*` (tokens 0.68.0),
  `wide` calé sur `BREAKPOINTS.laptop`. Type exporté `PageContentWidth`. Story « Content width »
  avec test d'alignement. Figma : propriété `contentWidth` sur `❖ Page`.
- `--page-gutter` est désormais déclarée avec `@property` (type `<length>`) : sa valeur est figée
  en px sur les enfants directs de la Page puis héritée, ce qui la rend fiable dans tout
  descendant.

### Modifié (alpha.229)

- **Welcome** : construite sur `Page contentWidth="wide"`, hero en `Bleed isFull` aligné sur la
  colonne du contenu. Gouttière du DS au lieu d'un padding recopié (12 px sous `laptop`).
- Tokens `@aexae/comete-design-tokens` 0.68.0.

### Corrigé (alpha.228)

- **Explorateur de tokens** : les épaisseurs de bordure (`border-width.*`, tokens 0.67.0) étaient
  rangées dans une famille « Other ». Elles ont leur famille « Épaisseurs de bordure » en vue dense,
  avec un filet à l'épaisseur du token. Une primitive d'un groupe inconnu de l'explorateur prend
  désormais le premier segment de son nom comme famille au lieu de « Other ».

### Modifié (alpha.227)

- **Explorateur de tokens** :
  - vue dense de la maquette Figma 21650:12982 (nom, cadre avec la valeur et son repère, copie)
    pour les tailles, espacements, opacités, z-index, breakpoints, contrôles et durées. Les barres
    partent de la gauche, à l'échelle réelle jusqu'à 64 px, estompées au-delà. Plus de valeur
    affichée deux fois ;
  - easing et ombres : carte de valeur élargie, libellé complet sur plusieurs lignes ;
  - hauteurs de ligne lisibles (deux lignes « Ag » à la taille assortie, au lieu d'une phrase coupée
    lettre par lettre) et tailles hero en « Ag » ;
  - volet de détail : aperçu des rayons en 64 × 64.

### Changements cassants (BREAKING) (alpha.226)

- **Tokens `^0.67.0`** : les variables CSS de la Card passent en catégorie d'abord
  (`--card-outlined-neutral-color-border` → `--card-color-outlined-neutral-border`,
  `--card-raised-elevation` → `--card-elevation-raised`…). Une application qui surcharge une
  variable `--card-*` doit la renommer. Rendu inchangé.

### Ajouté (alpha.226)

- Tokens `--border-width-default`, `--border-width-selected`, `--border-width-focused`, utilisés par
  la Card via `--card-border-width-*`.

### Modifié (alpha.225)

- **Explorateur de tokens** (`Foundation/Tokens`), selon la maquette Figma 21653:9756 :
  - onglets **Tous les tokens**, **Javascript** (ex-story « Utilisation », complétée de l'export
    plat), **Omnis** (fichiers JSON de Comète SQL, clés, couleurs entières) et **Historique des
    changements** (tokens introduits par version, cliquables). La story « Utilisation » disparaît ;
  - colonne centrale : niveaux, titre de 32 px (niveau, famille ou sous-catégorie), dépréciés et
    Token picker à droite, puis recherche et format des couleurs ;
  - barre latérale triée par ordre alphabétique, séparée par un filet, avec les sous-catégories de
    la famille ouverte (Typographie > Font-size, Couleurs > blue, Button > color…) qui filtrent la
    liste ;
  - typographie au modèle d'Atlassian : description et version par token, texte composé avec le
    token en aperçu (taille avec sa hauteur de ligne, graisse, police, style, interlettrage) ;
  - rayons en vue dense (maquette 21650:12983) : nom, cadre arrondi et valeur, copie ;
  - courbes d'easing visibles (trait de 2 px au lieu de 0,08 px, marge pour les dépassements,
    diagonale de référence) ;
  - plus aucun token déprécié dans le CSS de l'explorateur (`icon.comete`,
    `background.comete.bold.default`, `border.comete.bold`).

### Modifié (alpha.224)

- **Switch** : libellé en Body/M (14 px, `font-size.ui.xs`), comme dans Figma. Il était en 16 px.
- **Explorateur de tokens** (`Foundation/Tokens`) :
  - niveaux dans l'ordre Composants (sélectionné par défaut), Sémantiques, Primitives, Tous ;
    barre latérale dans l'ordre Tous, Composants, Sémantiques, Primitives ;
  - composants et primitives : une description par famille (Button, red, space…) et sa version
    d'introduction, sans pied ni filet par token. Les sémantiques gardent un pied par token et ses
    états ;
  - nouvel outil **Token picker** (à la manière d'Atlassian) : questions successives (élément,
    rôle, intensité, état) jusqu'au token sémantique ou à l'élévation, avec valeurs claire et
    sombre, description, copie et lien vers le détail ;
  - en-tête au format d'Atlassian : titre Hero 40 px, chapeau 16 px, 80 px au-dessus et au-dessous ;
  - détail : « Aa » sur la ligne de base du texte des paires.

### Modifié (alpha.223)

- **Popover et panneaux des sélecteurs** (DatePicker, MonthPicker, WeekPicker, YearPicker,
  TimePicker) : fond `surface.overlay.default` et contour `border.surface.overlay`, comme les
  autres calques flottants. Même rendu aujourd'hui, les deux familles ayant les mêmes valeurs.
- Tokens `^0.66.1` (descriptions des surfaces raise et overlay).

### Modifié (alpha.222)

- **Détail d'un token** (retours d'Axel) : icône Notes en 16 px, calée sur la première ligne. Liens
  d'alias et « Utilisé par » au corps du texte, en chemin à points. Filets entre les sections.
- **« J'ai un problème avec ce token »** : plus de popup. Le bouton copie la référence du token
  (chemin, variable, version des tokens) et ouvre le canal Teams « Design system, icônes, logos
  et tokens ». Le message et les captures se rédigent dans Teams.

### Modifié (alpha.221)

- **Explorateur de tokens aligné sur la maquette Figma** (nœud 21625:3631) et sur la liste
  d'Atlassian (`Foundation/Tokens`) : nom du token en pastille, chemin à points
  (`background.neutral.subtlest.default`). Une carte de valeur par thème, colonnes Clair et
  Sombre : surface du thème, barre de couleur, primitive portée (`cool-grey.50`). Un token et ses
  états (default, hovered, pressed) partagent une seule description, celle de l'état par défaut,
  suivie de « Introduit dans la version X ». La doctrine de la famille ouvre chaque section. En
  recherche, la description reste dans la ligne. Le détail affiche aussi la version.
- **Détail d'un token selon la maquette Figma** (nœud 21627:3662) : chemin à points en titre,
  version d'introduction, usage (icône Notes) séparé de la paire de texte (« Aa Texte en … »),
  tokens cités en liens, colonnes Thème clair et Thème sombre avec copie de chaque valeur.
- **« J'ai un problème avec ce token »** : popup avec un champ de saisie et l'ajout de médias.
  Elle ouvre la conversation Teams avec Axel Cremont, message prérempli (token, version, texte).
  Un lien Teams ne transporte pas de fichier : chaque image se copie dans le presse-papiers pour
  être collée dans Teams, une vidéo se joint depuis Teams.
- **Tokens 0.66.0** : champ `since` (version d'introduction) sur chaque token et groupe de
  `tokens.flat.json`. Aucun nom de token lu par le DS ne change.

### Modifié (alpha.220)

- **Contour des surfaces surélevées et des couches modales en clair** (demande d'Axel) : depuis
  tokens 0.58.0, `surface.raise` et `surface.overlay` sont blanches sur une page blanche, seule
  l'ombre les détachait. Bordure `border.surface.raise` sur la Card `raised`
  (`card.raised.color.border`), le Popover et les panneaux de DatePicker, MonthPicker, WeekPicker,
  YearPicker et TimePicker. Bordure `border.surface.overlay` sur ModalDialog, Drawer et Spotlight. Valeur `border.neutral.subtlest` en clair.
  Transparente en sombre.
- **Tokens 0.65.1** (inclut 0.64.0 : contrastes calculés, descriptions de groupes).

### Modifié (alpha.219)

- **Tokens 0.64.0** : `TOKENS.md` et `tokens.flat.json` publient les contrastes calculés des paires déclarées et les descriptions de familles. Aucun nom de token lu par le DS ne change.
- **Explorateur de tokens refondu** (`Foundation/Tokens`) : description de chaque token (lue dans
  les commentaires du CSS), recherche par nom, usage et valeur (insensible à la casse et aux
  accents, termes mis en évidence), filtres par niveau (sémantique, composant, primitive) et par
  famille avec compteurs, dépréciés masqués par défaut et signalés, aperçus adaptés au type (clair et
  sombre côte à côte pour les couleurs), nuancier des palettes primitives, détail du token (valeurs,
  alias, tokens cités cliquables, tokens qui l'utilisent), copie de `var(--nom)` en un clic. Mise en
  page responsive (cartes sous `tablet`, trois colonnes dès `laptop`) bâtie sur les composants du DS
  et 100 % tokens. Nouvelle story « Utilisation ». Onglets « Examples » et « Changelog » retirés
  (redondant pour le premier, historique inexact pour le second).

### Modifié (alpha.218)

- **Tokens 0.63.0** : les tokens sémantiques `--*-comete-*` deviennent `--*-comete-primary-*`
  (anciens noms gardés en alias dépréciés côté tokens). Le DS lit désormais les nouveaux noms
  (41 usages, 16 fichiers). Nouvelles familles `--*-comete-secondary-*` (jaune Comète, filets et
  décoration) et `--border-cycle-*`, `--icon-cycle-*`, `--text-cycle-*` (vacations de jour et de
  nuit).
- **Bleu des actions Comète** : `--background-comete-primary-bold-default` passe de
  `comete-blue-600` à `comete-blue-700` (tokens 0.61.0). Button contained comete, Card bold comete
  et action de la BottomNav changent de teinte, le texte blanc posé dessus passe AA.
- **Story Welcome** : l'accent du titre lisait un token de fond (`--background-warning-bold-default`)
  pour colorer du texte. Il lit maintenant `--text-on-dark-surface-comete-secondary-subtle-default`.

### Corrigé (alpha.217)

- **Page.Bar compacte à 56 px de haut, comme dans Figma** : la hauteur minimale ne comptait ni le
  padding ni le filet bas (`box-sizing: content-box`), la barre montait à 73 px. Elle passe en
  `border-box`, la zone de sécurité iOS s'ajoute toujours en plus des 56 px. La story Compact
  vérifie maintenant hauteur, gouttière et retrait vertical.

### Modifié (alpha.216)

- **Tokens 0.62.0** : le paquet publie `build/tokens.flat.json` et `build/TOKENS.md` (descriptions,
  valeurs claire et sombre, dépréciés). `CLAUDE.md` et `docs/figma-mcp-rules.md` y renvoient pour
  choisir un token. Inclut 0.61.0. Aucun nom de token lu par le DS ne change.

### Modifié (alpha.215)

- **Tokens 0.60.0** : nouveau token `--logo-placeholder-default` (logo client neutre des bases de
  démo, calé sur Figma). Descriptions des tokens réécrites selon la règle de rédaction (commentaires
  du CSS seulement). Aucun nom de token lu par le DS ne change.

### Changements cassants (BREAKING, alpha.214)

- **Card refondue** (audit comparatif de 11 DS, arbitrages d'Axel du 2026-12-02, voir DECISIONS) :
  - nouvelle apparence `raised` (surface surélevée neutre, ombre constante, survol par la couleur,
    ignore `color`) ;
  - `bold` `comete` et `brand` ne sont plus navy (`background.*.bold`). Texte et icônes de toutes les
    cartes `bold` en blanc fixe, foncé sur warning (corrige `bold neutral` en sombre, 2,6:1 avant) ;
  - `subtle neutral` passe au niveau `subtlest`, comme les autres couleurs ;
  - un seul signal de survol : l'ombre pour `outlined`, la couleur pour les autres. Rayon de 8 px ;
  - **`isSelected` supprimé** : la sélection passe par le nouveau `CardGroup`
    (`selectionMode="single"` en boutons radio, `"multiple"` en cases à cocher), avec une bordure de
    sélection distincte de l'anneau de focus ;
  - **`href`** (avec `target`, `rel`) : carte-lien. `onPress` passe par React Aria (`useButton`) ;
  - glissement par React Aria (`useDrag`) : poignée utilisable au clavier (Enter), image de
    glissement = la carte, élévation `dragged` au lieu de l'opacité. `onDrag` et `onDragEnd`
    reçoivent l'événement React Aria, `dragItems` règle les données transportées. Une carte
    déplaçable n'est plus actionnable ;
  - tous les styles passent par les tokens `card.*` (tokens 0.59.1). Plus de valeurs en dur
    (transition, opacité de glissement, aperçu 160 × 70, largeur minimale du chargement).
- **Dépendance directe `react-aria`** (^3.53.1, déjà présente en transitif) pour `useButton`,
  `useHover`, `useFocusRing` et `mergeProps`.

### Modifié (alpha.214)

- **Tokens 0.59.1** (inclut 0.58.0) : `surface.raise` et `surface.sunken` clairs calés sur Figma
  (Popover et panneaux des sélecteurs passent au blanc), `surface.overlay.<statut et accent>`
  dépréciées (aucun usage dans le DS), famille `card.*`.
- JSDoc de `Bleed` : exemple `<Card color="sunken">` (couleur inexistante) remplacé.

### Changements cassants (BREAKING, alpha.213)

- **Gouttière de Page (`--page-gutter`) calée sur la largeur de la Page**, comme la Bar compacte
  (container query `page`), et non plus sur celle de l'écran : 24 px seulement si la Page atteint
  `laptop`. Une Page plus étroite sur grand écran (SideNav dépliée, panneau, split view) passe à
  12 px. La Bar compacte n'a plus jamais la gouttière laptop.
  Commit poussé sur `breakpoints-navigation` juste après la fusion de la #398, récupéré ici.

### Supprimé (alpha.213)

- **`tools/powerbi-kit`** (kit de thème Power BI) : retiré du dépôt et du workspace pnpm, plus
  utilisé (demande d'Axel du 2026-12-02). Il reste dans l'historique git.

### Modifié (alpha.212)

- **Tokens 0.57.0** (inclut 0.56.0) : libellés de navigation (label par défaut de la `BottomNav`,
  sous-titre de la `SideNav`, description de l'état vide) en `text.default.subtle`,
  `text.selected.default` clair au palier 800, `background.success.bold` sombre en 700/600/500
  (Banner success à 5,5:1). 0.56.0 renomme les breakpoints (`--breakpoint-watch` → `-tv`), que le DS
  ne lit pas. Aucun nom de token lu par le DS ne change.

### Modifié (alpha.211, breakpoints et navigation)

- **Tokens 0.53.0** : texte blanc fixe (`--text-on-dark-surface-neutral-boldest-default`) sur les
  boutons contained colorés, comme dans Figma. Nouvelles bordures `--border-on-dark-surface`,
  `--border-on-light-surface` et leurs variantes par couleur. Renommage 0.52.0 appliqué aux
  fichiers propres à cette branche.
- **Icônes 0.15.0** : couleurs calées sur les tokens 0.53.0. `default`, `subtle`, `subtlest` et
  `bold` gardent leur nom et lisent `--icon-neutral-*`. `day`, `night`, `brandBoldest` et
  `cometeBoldest` disparaissent de `IconColor` (inutilisées dans le DS). Nouvelles couleurs
  `on-dark-surface-<couleur>` et `on-light-surface-<couleur>`.

### Changements cassants (BREAKING, alpha.211)

- **Nouvelle échelle `BREAKPOINTS`**, aux noms explicites et alignée sur Figma et les tokens
  (`--breakpoint-*`, tokens 0.49.0) : `{ watch: 0, mobile: 280, tablet: 600, laptop: 1200,
desktop: 1536, tv: 1920 }`. Les clés `sm` / `md` / `lg` disparaissent (`sm` → `tablet`,
  `lg` → `laptop`, `md` fusionné dans `tablet`).
- **`Table hideBelow`** : `"sm" | "md" | "lg"` → `"tablet" | "laptop"`. Les colonnes en `"sm"` ou
  `"md"` passent en `"tablet"` (masquées sous 600 px de conteneur), celles en `"lg"` en
  `"laptop"` (masquées sous 1200 px). Le palier 900 px n'existe plus : les colonnes ex-`md`
  restent visibles entre 600 et 900 px.
- **`Grid`** : la clé responsive `desktop` devient `laptop` (même seuil, 1200 px) :
  `columns={{ mobile, tablet, laptop }}`.
- **Seuils sous `tablet` (600 px de conteneur)** : variante compacte de `Page.Bar` et repli
  `collapseLabel` du `Button` (au lieu de 768 px). Entre 600 et 767 px de conteneur, la barre
  reste donc large et les boutons gardent leur libellé.

### Ajouté (alpha.211)

- **`SideNav.Header` : prop `onClose`** pour la nav affichée dans un `Drawer` (web sous `laptop`) :
  l'en-tête affiche un bouton `LeftPanelClose` « Fermer la navigation » à la place de la bascule
  rail. Remplace l'usage `showToggle={false}` dans le Drawer (toujours disponible).
- **`breakpointUp(bp)` / `breakpointDown(bp)`** (exportés avec `BREAKPOINTS`) : chaînes de media
  query (`"(min-width: 600px)"`, `"(max-width: 599px)"`) pour `window.matchMedia`, afin que les
  applications branchent leurs bascules (navigation, mise en page) sur l'échelle du DS sans
  recopier de valeur.

### Modifié (alpha.211)

- **`Drawer` : le panneau glisse depuis son côté** (`left`, `right`, `top`, `bottom`), à l'entrée
  comme à la sortie, au lieu d'un fondu. Le voile fond sans rendre le panneau transparent. Entrée
  `--duration-slow` + `--easing-entrance`, sortie `--duration-normal` + `--easing-exit` ; les
  valeurs en dur (200 ms) disparaissent. Les règles de glissement ne s'appliquaient pas (React
  Aria pose `data-entering`/`data-exiting` sur le `Modal`, pas sur le panneau).
- **`SideNav` : la bascule déployé ⇄ rail devient un morph** : items, icônes, libellés, titres de
  section, séparateurs et pied interpolent taille et position ; logo, nom et description en
  fondu. `prefers-reduced-motion` coupe toutes les transitions.
- **Stories** : BottomNav, PageBar et PageToolbar présentées dans un cadre centré comme dans Figma
  (helper `_stage`) ; nouvelles stories PageBar « With back », « With logo », PageToolbar
  « Compact », Page « Mobile » (boutons sans libellé dans la toolbar), Grid « Layout grid »
  mobile / tablet / laptop avec la grille Figma visible ; « PageBar › With toolbar » retirée ;
  corps des pages en placeholder (sauf « Sticky bar »).
- **Icône d'ouverture de la navigation cohérente à toutes les largeurs** : l'icône montre
  l'action. `LeftPanelOpen` quand la nav est masquée ou en rail (bouton de la `Page.Bar` qui ouvre
  le `Drawer`, bascule rail → déployé), `LeftPanelClose` quand elle est visible (bascule
  déployé → rail, fermeture du `Drawer`). L'icône `Menu` (hamburger) n'est plus utilisée.
- **Règle de navigation des applications** (documentation) : `BottomNav` sous `tablet`,
  `SideNav` dès `tablet` (au lieu de ≤ 768 / ≥ 769 px) : la tablette portrait passe en
  `SideNav` (story `SideNav › Application tablet, portrait`, qui remplace
  `BottomNav › Application tablet, portrait`). Web : `Drawer` sous `laptop`, `SideNav`
  persistante dès `laptop` (inchangé).
- **Garde anti-drift étendue** : `breakpoints.test.ts` refuse toute largeur de `@media` /
  `@container` hors `BREAKPOINTS` (valeur ou valeur − 1) dans `src` et les stories. Le hero
  de la page Welcome passe de 760 px à `tablet`.

### Modifié (alpha.210)

- **Tokens 0.55.0** : `surface.raise` en gris clair (`grey.solid.50`) et en `dark-grey.solid.300`
  en sombre, avec `hovered` et `pressed`. `surface.overlay` sombre en `dark-grey.solid.300`. Textes
  et icônes des Banner announcement, success et information en blanc fixe. Textes des Avatar
  comete et accents au niveau `boldest`.
- **Tokens 0.54.0** : surfaces sombres plus foncées (`dark-grey.solid` 50/100/200 calés sur
  Figma), marges latérales de la `BottomNav` à 12 px, fond des items du `QuickActionsMenu` en
  `background.neutral.subtlest` au repos, `blanket` devenu un token de composant (mêmes noms
  CSS), palette primitive `yellow` supprimée (inutilisée). Inclut les changements de 0.53.0
  (texte blanc des boutons contained colorés, bordures `on-dark-surface` / `on-light-surface`).
- **Disabled par opacité dans tout le DS** : les 25 composants qui lisaient `--text-disabled`,
  `--icon-disabled`, `--border-disabled` ou `--background-disabled-default` (dépréciés) gardent
  leurs couleurs et s'estompent avec `--opacity-disabled` : Accordion, Badge, Calendar
  (TimeCalendar, TimeDrumPicker), Card, Checkbox, InputContainer et les champs (TextField, Select,
  DatePicker, TimePicker, WeekPicker, MonthPicker, YearPicker), List, Menu, Radio, Stepper, Switch,
  TablePager, Tabs, ToggleButtonGroup, Text `color="disabled"`. Les jours hors mois et
  indisponibles du calendrier et l'état vide du Select passent en `--text-default-subtlest-default`.
- **`Icon`** : dans un champ désactivé, l'icône garde sa couleur (le champ entier est estompé).
- **`Button`** désactivé par son champ (`InputContext`) ne s'estompe pas une seconde fois.
- **`BrandProvider`** : `generateBrandTheme` couvre `--border-on-dark-surface-brand` et
  `--border-on-light-surface-brand` (tokens 0.53.0).
- **Gardes** : `deprecatedDisabledTokens.test.ts` supprimé, les tokens disabled tombent sous la
  garde générale des tokens dépréciés.

### Modifié (alpha.208)

- **Tokens 0.52.0, textes, icônes et bordures calés sur Figma** : le DS lit les nouveaux noms
  (`--text-default-default` devient `--text-default-boldest-default`, `--text-subtle-default`
  devient `--text-default-subtle-default`, `--text-<couleur>-default` devient
  `--text-<couleur>-bold-default`, `--border-default` devient `--border-neutral-subtle`,
  `--border-focused` devient `--border-focused-default`, `--icon-default` devient
  `--icon-neutral-bold`…). 689 références migrées dans `src/`, les stories et la doc.
  Les anciens noms restent des alias dépréciés côté tokens, donc rien ne casse pour les
  applications, qui migrent à leur rythme.
- **Rendu** : les valeurs suivent Figma. Textes de couleur plus clairs en clair (palier 700 au
  lieu de 800 ou 900) et plus soutenus en sombre (400 au lieu de 200), icône neutre en
  cool-grey au lieu de blue-grey, surfaces sombres en `dark-grey`, fonds `bold` sombres au
  palier 600 ou 500, `blanket` sombre aligné sur `surface.mask`.
- **`BrandProvider`** : `generateBrandTheme` couvre toute la famille brand des tokens 0.52.0
  (grille des textes, `on-dark-surface` et `on-light-surface`, `--icon-brand`), `boldest` en
  800/900/950 en clair. Les noms dépréciés (`--icon-brand-default`, `--text-brand-default`…)
  ne sont plus surchargés.
- **Garde** : `src/tokens/deprecatedTokens.test.ts` fait échouer la CI si un `var()` de `src/`
  lit un token déprécié (hors tokens disabled, suivis par leur propre garde). Le test de
  `generateBrandTheme` vérifie que la table couvre exactement la famille brand publiée.

### Modifié (alpha.207)

- **`BottomNavItem`, état sélectionné et ouvert** : le libellé passe en graisse medium et la
  pastille de fond derrière l'icône et le libellé disparaît, comme dans Figma. L'état se lit
  par le bleu du libellé et de l'icône, la graisse du libellé et l'icône pleine. La découpe du
  badge reprend toujours la couleur de la barre. Aucun changement d'API.

### Changements cassants (BREAKING, alpha.206)

- **Tokens 0.50.0, `subtler` devient `subtle`** : l'échelle d'emphase des fonds est désormais
  `subtlest` / `subtle` / `bold` / `boldest`. Les applications remplacent
  `--background-*-subtler-*` par `--background-*-subtle-*`, `--background-selected-subtlest-*`
  par `--background-selected-subtle-*` et `--background-cycle-{day,night}-subtlest-*` par
  `--background-cycle-{day,night}-subtle-*`. Aucune valeur ne change. Le peer
  `@aexae/comete-design-tokens` passe à `^0.50.0`.
- **`Bleed`** : `background="subtler"` devient `background="subtle"`.
- **`BrandProvider`** : les variables de marque générées suivent les nouveaux noms.

### Modifié (alpha.205)

- **Seuil responsive de `Page` et `Button` aligné sur `BREAKPOINTS.md` (900 px)** : la variante
  compacte de `Page.Bar` (et le comportement compact de la `Page`) ainsi que le repli
  `collapseLabel` du `Button` basculent désormais sous **900 px** de largeur de conteneur
  (`@container (max-width: 899px)`), au lieu de 768 px. Le seuil 768 n'appartenait pas à
  l'échelle `sm`/`md`/`lg`. Entre 768 et 899 px de conteneur, la barre passe donc en compact et
  les boutons `collapseLabel` en icône seule. `breakpoints.test.ts` garde ce seuil.

### Changements cassants (BREAKING, alpha.204)

- **`QuickActions` devient `QuickActionsMenu`**, comme dans Figma, avec le renommage des types et des tokens :
  - composant `QuickActions` → `QuickActionsMenu` et `QuickActionsProps` → `QuickActionsMenuProps` ;
  - type d'une action `QuickAction` → `QuickActionsItem` et `QuickActionTone` → `QuickActionsItemTone` ;
  - tokens 0.48.0 : `--quick-actions-*` → `--quick-actions-menu-*` (rangée `row` → `item`, `color-overlay` → `color-blanket`, `color-row-label` → `item-color-text`), valeurs inchangées ;
  - variable surchargeable `--quick-actions-offset` → `--quick-actions-menu-offset` ;
  - story `Navigation/BottomNav/QuickActions` → `Navigation/BottomNav/QuickActionsMenu`.

### Modifié (alpha.203)

- **QuickActions** : migré sur ses tokens de composant `--quick-actions-*` (tokens 0.47.0) pour le
  voile, le fond de rangée default/hovered/pressed, le libellé, la hauteur minimale, les
  espacements, le rayon et l'élévation. La pastille reste un `IconTile`. Rendu identique.
- **QuickActions, focus clavier** : passe par `FocusRing` (anneau `border.focused` commun, à fleur
  de la rangée) au lieu d'un `box-shadow` local sur `--background-focused-default`.
- **Tokens 0.45.0 à 0.47.0** : en thème sombre, les fonds `bold` passent en 600/500/400 et
  `boldest` en 200/100/50 sur toutes les familles. `boldest` suit donc le thème. Card `bold`
  comete et brand prennent le texte et les icônes inversés de `.bold` (le blanc fixe
  `on-dark-surface` faisait 1,3:1 sur le 200 sombre). `generateBrandTheme` (BrandProvider) suit
  les mêmes paliers sombres. Point ouvert côté tokens : le texte inversé sur `bold` sombre est
  sous AA pour plusieurs familles (Button contained compris), arbitrage en attente.

### Modifié (alpha.202)

- **Button `inverted`** : anneau de focus dédié, `--button-color-focus-border-inverted`
  (`border.focus-inverted`, tokens 0.43.0).
- **Button `link-subtle`** : l'icône suit la couleur du bouton, comme le texte et comme Figma. Elle
  était forcée en `subtle`.
- **Guidelines du Button** : quand utiliser `color="inverted"` et quand l'éviter.

### Changements cassants (BREAKING, alpha.201)

- **Tokens 0.42.0** : `--text-inverted` devient `--text-inverted-default` (avec `-hovered` et
  `-pressed`). Les 43 usages du DS sont migrés, overrides locaux compris (Card). Les apps qui lisent
  `--text-inverted` doivent passer à `--text-inverted-default`.

### Ajouté (alpha.201)

- **Button** : couleur `inverted` sur les cinq apparences (contained, outlined, subtle, link,
  link-subtle), pour un bouton posé sur une surface inversée (`surface.inverted`). Suit le thème.
  Fonds translucides `background.inverted.*`, texte et icône inversés, liens à états. Story
  « Inverted ». Figma : 210 variantes `color=inverted` dans le ❖ Button.

### Modifié (alpha.200)

- **Tokens 0.41.0 : warning en orange**, comme dans Figma. Fonds (`bold`, `boldest`, `subtler`,
  `subtlest`), `--border-warning-*`, `--icon-warning` et `--surface-overlay-warning` passent de
  la palette `yellow` à `orange` aux mêmes paliers (le texte warning l'était déjà). Aucun nom
  ne change, mais la teinte change dans Banner, Badge, Snackbar, Tag, Button, etc.

### Ajouté (alpha.199)

- **Tokens 0.40.0** : `--background-{neutral,success,warning,critical,information}-boldest-*` et
  `--background-accent-{purple,teal,turquoise,magenta,blue-grey}-boldest-*` (`default`,
  `hovered`, `pressed`), fond foncé fixe dans les deux thèmes, texte en
  `--text-on-dark-surface`. Aucun composant ne change. Nuancier par famille dans
  Foundation/Couleur.

### Modifié (alpha.198)

- **Tokens 0.39.0** : nouveau `--border-on-dark-surface` (bordure blanche fixe sur le navy,
  pendant de `--text-on-dark-surface`). Aucun composant ne change.
- **Storybook** : palier `boldest` dans les nuanciers (Welcome, Foundation/Couleur), Welcome sur
  `IconTile` et `Card bold comete`, tokens inexistants corrigés dans plusieurs stories.

### Changements cassants (BREAKING, alpha.197)

- **Snackbar** : l'apparence `discovery` devient `announcement` (même violet, icône `New` au lieu
  de `Help`), comme le Banner. Remplacer `appearance="discovery"` par
  `appearance="announcement"`.
- **Text** : la couleur `link` est retirée. Un lien dans un paragraphe est un vrai lien,
  `<Button appearance="link" isInline>` (texte courant souligné). `--text-link-default` n'est plus
  lu par aucun composant.

### Modifié (alpha.197)

- **BottomNav** : la pastille ne glisse plus d'un item à l'autre. Elle se résorbe sur l'item quitté
  et s'agrandit sur l'item choisi (échelle 0,6 à 1 et fondu, `--duration-fast` soit 100 ms,
  `--easing-emphasized`). Pseudo-élément par item, plus de mesure JavaScript.
- **SideNav** : la pastille glissante passe sur `--easing-emphasized` (tokens 0.37.0).
- **Storybook** : les liens `/…` des stories ne quittent plus la story (neutralisés dans
  `preview.tsx`). Story SideNav « Scroll » cliquable. Les liens des guidelines suivent le style
  des liens (texte courant souligné) au lieu du bleu information.

### Changements cassants (BREAKING)

- **Tokens 0.36.0** : `--background-default-default` devient `--background-field-default`
  (remplissage des champs et contrôles : InputContainer, Checkbox, Switch, Badge) et
  `--background-default-inverted` devient `--surface-inverted` (stories Logo). La story
  FiltresOptionB référençait `--background-default`, token inexistant, corrigé en
  `--surface-default`.

### Changements cassants (BREAKING)

- **Banner** (tokens 0.35.0) : l'apparence `discovery` est retirée, fusionnée dans
  `announcement` qui avait le même rôle. `announcement` passe du fond neutre sombre au violet
  accent (`background.accent.purple.bold`) et prend l'icône `New`. Remplacer
  `appearance="discovery"` par `appearance="announcement"`.

### Ajouté (alpha.195)

- **SideNav et BottomNav** : pastille de sélection glissante. Au changement d'item sélectionné,
  une pastille unique glisse vers le nouvel item (`--duration-normal`, `--easing-default`), sans
  transition sur un simple redimensionnement, coupée sous `prefers-reduced-motion`. Hook interne
  `useSlidingIndicator` (mesure, `MutationObserver`, `ResizeObserver`). Sans mesure possible
  (rendu serveur, jsdom), chaque item peint son fond comme avant. SideNav : la pastille porte
  aussi les fonds survolé et appuyé de l'item sélectionné. Story SideNav Default cliquable.

### Modifié (alpha.195)

- **Button `link`** : souligné dès le repos, comme Figma (ni disabled ni selected ne le sont).
  `link` neutre en couleur de texte courant (`text.default.*`, tokens 0.35.0). `link` subtle et
  subtlest : `hovered` corrigés et `pressed` ajoutés.
- **SideNav** : transition de fond des items sur les tokens de mouvement (était `100ms ease`).
- Tokens `^0.35.0`.

- **Tokens 0.34.0** : la famille `--background-surface-*` devient `--surface-*`, aplatie
  (`--surface-default`, `--surface-sunken-*`, `--surface-raise-*`, `--surface-overlay-*`,
  `--surface-mask-*`, `--surface-comete`). `--background-surface-critical` supprimé (doublon de
  `--surface-overlay-critical`). Les 36 fichiers consommateurs (composants, stories, preview)
  sont migrés. Doctrine surface vs background dans le README des tokens.

### Modifié

- **Checkbox** (fond non coché) et **Switch** (pouce) : `--background-default-default` au lieu
  de `--surface-default`, comme dans Figma (un contrôle peint un remplissage, il n'est pas une
  surface). Visible uniquement en thème sombre (cool-grey 950 au lieu de 900).
- **Storybook Icon** : la liste des couleurs du control vient de `ICON_COLORS` exporté par
  comete-icons 0.14.0, plus de liste recopiée. Peer dependency `@aexae/comete-icons` `^0.14.0`.

- **Tokens 0.33.0 et comete-icons 0.13.0** : `--text-on-warning` / `--icon-on-warning`
  deviennent `--text-on-light-surface` / `--icon-on-light-surface`, `--text-on-comete` /
  `--icon-on-comete` deviennent `--text-on-dark-surface` / `--icon-on-dark-surface`.
  Couleur d'icône `color="on-warning"` remplacée par `color="on-light-surface"`, nouvelle
  couleur `on-dark-surface`. Peer dependency `@aexae/comete-icons` `^0.13.0`.

### Ajouté

- **Banner `appearance="discovery"`** (fond accent purple, icône `New`) pour annoncer des
  nouveautés ou des mises à jour majeures.

### Modifié

- **Fond critical bold en sombre** : red 600 (tokens 0.33.0, aligné sur Figma). Les textes et
  icônes posés dessus passent en blanc fixe (`on-dark-surface`) : Button contained critical,
  Tag bold critical, Badge critical high, Snackbar critical, Card bold critical, Banner critical.
- **Banner** : message en font-weight medium, taille de l'icône par `--banner-size-icon`.
- **SideNav** : item de 32 px (padding vertical 4 px), item désactivé en opacité seule
  (`--side-nav-opacity-disabled`, couleurs inchangées), opacité de la marque du pied à 0,5,
  largeur et hauteur d'en-tête par tokens (`--side-nav-size-width`,
  `--side-nav-size-header-min-height`).
- **BottomNav** : item désactivé en opacité seule (plus de couleurs dépréciées).
- **PageToolbar** : largeurs du champ de recherche par tokens
  (`--page-toolbar-size-search-min-width`, `--page-toolbar-size-search-max-width`).

### Ajouté

- **Tokens 0.32.0 : `--icon-on-comete`**, icône blanche fixe dans les deux thèmes, pendant de
  `--text-on-comete`. `Card` `bold` en `comete` ou `brand` l'applique à ses icônes (overrides
  `--icon-default`, `--icon-subtle`, `--icon-subtlest`), qui restaient en `--icon-inverted` et
  devenaient sombres sur navy en thème sombre.

### Modifié

- **Tokens 0.32.0 : voiles ramenés à deux rôles.** `--blanket-default` reste le voile plein
  écran des couches modales ; `--background-surface-mask-{default,hovered,pressed}` devient le
  voile local (chargement, média survolé ou pressé), en primitives grey-alpha.
  `--interaction-*` et `--background-alpha-default` sont retirés (aucun consommateur dans le DS).
  `--background-surface-mask` est renommé `--background-surface-mask-default` (non consommé ici).
- **Storybook Icon** : le control `color` liste les 23 couleurs de `IconColor` triées par ordre
  alphabétique ; `brandBoldest`, `comete` et `cometeBoldest` (comete-icons 0.12.0) manquaient.

### Modifié

- **Tokens 0.31.0 : tokens de composant** pour `Banner` (`--banner-*`), `Page`
  (`--page-*`, `--page-bar-*`, `--page-toolbar-*`), `SideNav` (`--side-nav-*`) et
  `BottomNav` (`--bottom-nav-*`). Leurs CSS lisent désormais ces tokens au lieu des tokens
  sémantiques, rendu inchangé. Les propriétés locales `--bar-compact-*` et `--sidenav-*`
  et les valeurs en dur du bouton d'action du BottomNav disparaissent. L'icône du `Banner`
  est enveloppée dans un `span` pour recevoir sa couleur par token (comme l'Avatar).

### Ajouté

- **Tokens 0.30.1 : `--text-on-comete`**, texte blanc fixe dans les deux thèmes pour les
  surfaces navy fixes (`--background-surface-comete`, `--background-*-boldest-*`).
  `Card` `bold` en `comete` ou `brand` l'utilise (texte et overrides `--text-*`), ainsi que
  la page Welcome. `--text-inverted` suit le thème et tombait à 1,2:1 sur navy en sombre.

### Modifié

- **Tokens 0.30.1 : `--icon-bold`** aligné sur Figma (`cool-grey-950` en clair,
  `cool-grey-50` en sombre). La poignée du Switch redevient visible en thème sombre.
  Tokens `--text-subtlest-inverted` et `--logo-comete-subtlest` retirés (autre chantier).
- **comete-icons 0.12.0** : couleurs `brand` et `comete` des icônes réparées (lisaient
  `--icon-brand` et `--icon-comete`, renommés en 0.26.0), ajout de `brandBoldest` et
  `cometeBoldest`.

### Changements cassants (BREAKING)

- **Tokens 0.26.0 : `--icon-brand` devient `--icon-brand-default`, `--icon-comete`
  devient `--icon-comete-default`** (groupes `icon.{brand,comete}.{default,boldest}`).
  `BrandProvider` émet les nouveaux noms. Les consommateurs qui lisaient `--icon-brand`
  doivent migrer.

### Ajouté

- **`Button` : couleurs `brand` et accent** (`accent-purple`, `accent-teal`,
  `accent-turquoise`, `accent-magenta`, `accent-blue-grey`) sur les 5 apparences,
  comme dans Figma. Tokens `--button-color-<apparence>-<couleur>-*`
  (`@aexae/comete-design-tokens` 0.29.0). En `link` et `link-subtle`, le survol et
  l'appui des accents utilisent `--text-accent-<famille>-hovered` / `-pressed`.
  L'icône d'un bouton `comete` prend la couleur d'icône `comete` (et non plus
  `brand`).

- **Niveau `boldest` (navy) sur les familles `comete` et `brand`** (tokens 0.26.0) :
  `--background-{comete,brand}-boldest-{default,hovered,pressed}`,
  `--text-*-boldest`, `--border-*-boldest`, `--icon-*-boldest`, générés aussi par
  `BrandProvider`. Surface navy non interactive `--background-surface-comete`.

- **`Spinner`** : indicateur de chargement indéterminé en forme de comète (tête
  ronde et queue pleine effilée, rythme accélération, étirement, pause).
  `size` xsmall / small / medium / large / xlarge (8 / 16 / 24 / 48 / 96 px, tokens
  `--spinner-size-*`) et `fill` (taille du conteneur). `appearance` inherit
  (`currentColor`), inverted (`--spinner-color-inverted`) ou comete (dégradé jaune
  du logo). Région `status` avec `aria-label` (« Chargement »), option
  `decorative`. En `prefers-reduced-motion`, comète figée tournant lentement.

### Modifié

- **Polices : Noto Sans et Noto Sans Mono uniquement** (`@aexae/comete-design-tokens`
  0.29.0). `--font-family-code` passe de la pile monospace système à Noto Sans Mono.
  Les tokens `--font-family-{poppins,outfit,satoshi,space-grotesk,urbanist}` sont
  supprimés (aucun usage dans le DS). `Code` ajoute `monospace` en repli. Storybook
  charge Noto Sans et Noto Sans Mono au lieu de Poppins. Les applications doivent
  charger ces deux familles.

- **`Button` `contained` `subtle` / `subtlest` : fond au repos tokenisé**
  (`--button-color-contained-{subtle,subtlest}-background-default`, tokens 0.28.0, même
  gris que `neutral`). Sans règle, le `<button>` affichait le gris par défaut du
  navigateur : le rendu ne change pas, il passe par un token.
- **`BottomNav.Action` sur `--background-comete-bold-default`** au lieu de
  `--background-brand-bold-default` : c'est un contrôle, il ne suit pas la charte client
  (ADR 0001). Tokens 0.27.0 : `--logo-comete-default` blanc en thème sombre.
- **`brand` est un miroir exact de `comete`** (tokens 0.26.0) : sans `BrandProvider`,
  un composant rendu en `brand` rend comme en `comete`. Le fond `bold` de `brand` passe
  du navy au bleu action (`comete-blue-700`) et `text-brand-default` de 700 à 900. La
  table de paliers de `BrandProvider` suit (bold 700 / 800 / 900, text 900 / 800 / 700).
- **`Card` `bold` en `comete` ou `brand` : fond navy** (`*-boldest-*`, états compris)
  au lieu du bleu action. Règle : jamais de navy sur un contrôle, le bleu action pour les
  appels à l'action. Figma était déjà en navy.
- **Storybook** : page Welcome et story SideNavHeader sur `--background-surface-comete`
  au lieu de `--background-brand-bold-default`.
- **Outillage : Vite 8, tsup 9, TypeScript 6, Vitest 5, Storybook 10.6.7.** L'API, les
  exports et les feuilles CSS du paquet sont inchangés. Dans `dist/`, les modules
  internes des CSS Modules s'appellent désormais `X.module.js` (avant
  `X.module.css.js`) : sans effet tant que l'on importe par les points d'entrée publics.
- **`@aexae/comete-design-tokens` 0.24.0** (peer + dev) : tokens de composant nommés
  par catégorie, `--avatar-*`, `--avatar-group-*`, `--autosave-indicator-*`.
- **`Avatar` : tokens de composant.** Tailles, taille d'icône, coin, opacité désactivée
  et couleurs passent par `--avatar-*`.
- **`Avatar` : l'icône suit la couleur.** Avec `color` ou `isSelected`, l'icône par
  défaut prend la couleur de l'avatar au lieu de rester grise. La classe CSS `rounded`,
  sans effet depuis le retrait de l'apparence carrée, n'est plus posée.
- **`Avatar` : une seule lettre en `small`** (comme en `xsmall`). Un compteur `+N`
  reste affiché en entier.
- **`Avatar` : `isSelected` sans anneau de focus.** La sélection se lit au fond
  (`--avatar-color-selected-*`), l'anneau reste réservé au focus clavier. Exception :
  une photo chargée cache ce fond, l'anneau de focus marque alors la sélection.
- **`AvatarGroup`** : épaisseur de l'anneau (`--avatar-group-border-width-*`) et
  chevauchement (`--avatar-group-spacing-overlap-*`) passent par des tokens, au lieu de
  marges inline calculées en TSX. Un `Avatar` hors groupe avec `borderColor` n'a plus
  d'anneau.
- **`Button` : link-subtle neutral** au repos et à l'appui en `text-default` (survol
  `text-subtle`), aligné sur Figma. Opacité désactivée via `--button-opacity-disabled`.
- **`Button`, `TextField`, `Select`** : le spinner de chargement est désormais le
  composant `Spinner` (comète). Rendu visuel modifié.
- **`Button` : `isLoading` garde la couleur du bouton.** L'état passe par `isPending`
  de React Aria au lieu de `isDisabled` : appui et survol bloqués, focus conservé,
  attente annoncée, sans l'opacité « désactivé » (aligné sur Figma). `data-disabled`
  n'est plus posé en chargement, `data-pending` l'est.
- **`Button` : typographie par densité.** Compact en Body/S/Medium (12/16), default en
  Body/M/Medium (14/20), touch en Body/L/Medium (16/24).
- **`@aexae/comete-design-tokens` 0.23.0** (peer + dev) : icônes des contrôles à
  **16 / 24 / 32 px** (compact / default / touch) au lieu de 16 / 20 / 24, et tokens
  de composant `--spinner-size-*` / `--spinner-color-*` (dont `--spinner-color-comete-*`).

### Déprécié

- **Tokens disabled sémantiques** (`@aexae/comete-design-tokens` 0.24.1) :
  `--background-disabled-default`, `--text-disabled`, `--border-disabled` et
  `--icon-disabled`. Le disabled passe par l'opacité (`--<composant>-opacity-disabled`).
  Ils seront supprimés quand les composants du DS auront migré.

### Changements cassants (BREAKING)

- **`--text-accent-<famille>-inverted` supprimés** (`@aexae/comete-design-tokens`
  0.25.0, purple, teal, turquoise, magenta, blue-grey). Aucun composant du DS ne les
  lisait. En échange, `--text-accent-<famille>-hovered` et `-pressed` sont ajoutés.
- **Tokens de composant du `Button` renommés** (`@aexae/comete-design-tokens` 0.24.0) :
  `--button-<apparence>-<couleur>-*` devient `--button-color-<apparence>-<couleur>-*`
  (`default` devient `neutral`), `--button-selected-*` et `--button-focus-border`
  passent sous `--button-color-*`, `--button-size-<densité>-{padding-x,padding-y,gap}`
  devient `--button-spacing-<densité>-*` et `--button-size-<densité>-radius` devient
  `--button-radius-<densité>`. Les consommateurs qui lisent ces variables doivent
  suivre les nouveaux noms.
- **`@aexae/comete-design-tokens` 0.20.0** (peer + dev) : les tokens de texte
  sémantiques et neutres sont restructurés en groupes `default/hovered/pressed`.
  Les variables `--text-comete`, `--text-success`, `--text-critical`,
  `--text-warning`, `--text-information`, `--text-subtle`, `--text-subtlest`,
  `--text-default`, `--text-brand` et `--text-accent-*` deviennent
  `--text-<nom>-default` (+ `-hovered` / `-pressed` selon les cas). Toutes les
  références internes du DS ont été mises à jour. Les consommateurs utilisant ces
  variables doivent ajouter le suffixe `-default`.
- **`--text-warning`** passe du jaune (`yellow`) à l'orange (`orange`) et
  **`--text-brand`** de `comete.blue.900` à `comete.blue.700` (alignement Figma).
- **`BrandProvider`** génère désormais `--text-brand-default/-hovered/-pressed`
  (au lieu de `--text-brand`).

### Corrigé

- **`Button` : la taille de l'icône suit enfin la densité.** Depuis alpha.175, les
  classes de densité posaient `--button-icon-size` sans que le conteneur `.icon` la
  consomme : le SVG retombait sur la taille par défaut de l'`Icon` (24 px) à toutes
  les densités. Le conteneur prend désormais `width/height: var(--button-icon-size)`.
- **`@aexae/comete-design-tokens` 0.21.0** (peer + dev) : icônes des contrôles
  alignées sur Figma, **16 px en compact, 20 px en default, 24 px en touch** (au lieu
  de 20 / 24 / 24). Seul le `Button` consomme ces tokens. Rendu visuel modifié : les
  icônes des boutons compact et default sont plus petites de 4 px.
- **`Button` : le spinner `isLoading` suit la densité** (16 / 20 / 24 px via
  `--button-icon-size`) au lieu d'un SVG fixe de 24 px.
- **`@aexae/comete-design-tokens` 0.22.0** (peer + dev) : `--control-padding-x-touch`
  passe de 12 à 16 px et `--button-size-touch-padding-x` redevient son alias. Rendu du
  `Button` inchangé. Les champs touch (`InputContainer` : `TextField`, `Select`, etc.)
  gagnent 4 px de padding horizontal.

### Modifié

- **`Button` consomme la couche de tokens de composants `--button-*`** (tokens
  0.20.0). Chaque apparence × couleur × état référence `--button-<appearance>-<color>-<part>-<state>`
  au lieu des tokens sémantiques directs. `link-subtle` devient **déclinable par
  couleur** (comme `link`), avec feedback de couleur au survol/pression, en plus
  du soulignement pointillé. Les dimensions (hauteur, padding, radius, gap, icône)
  passent par `--button-size-*`. Aucun changement d'API du composant.
- **`Card`** : les surcharges de couleur de texte des variantes `bold` (inversé),
  `warning` et désactivée pointent désormais sur `--text-<nom>-default` (au lieu de
  `--text-<nom>`), pour rester effectives avec les tokens 0.20.0 (les composants
  texte descendants lisent le nom suffixé). Les surcharges d'icône restent
  inchangées (les tokens `--icon-*` ne sont pas restructurés).

### Modifié (icônes)

- **`@aexae/comete-icons` 0.11.1** et **`@aexae/comete-illustrations` 0.1.0-alpha.5** :
  attribut SVG `clip-path` converti en `clipPath` dans les composants générés
  (plus d'erreur console « Invalid DOM property `clip-path` » dans React).

- **`@aexae/comete-icons` 0.11.0** (dépendance de dev, Storybook épinglé ;
  peer élargie à `^0.11.0`) : icônes `SignatureExpired` (signature électronique
  expirée, ID Omnis 180010), `Reference` et `Sunny`. **Cassant côté icônes** :
  `WbSunny` devient `Sunny`, `AlternateEmail` est retirée (supprimée de Figma).
  La story des gabarits de page utilise désormais `Sunny`.
- **Icon Explorer** : la recherche porte sur le nom, les **tags d'usage** et les
  **ID Omnis** (`searchIcons` du paquet d'icônes), sans tenir compte des accents
  ni de la casse. L'infobulle de chaque carte affiche les usages et les ID Omnis.

### Modifié (outillage)

- **Prettier systématique** : tout le dépôt (racine + `storybook/`) est formaté,
  `prettier` en devDependency, scripts `pnpm format` / `pnpm format:check`, la CI
  bloque sur `format:check`.

### Modifié (Storybook)

- **Légendes homogènes** : toutes les légendes de variantes (Icon, Logo,
  Illustration, IconTile, AvatarGroup, Badge, MenuItem, DropIndicator, FocusRing,
  CalendarCell, Skeleton, Switch, TextField, TimePicker, Tag) utilisent le helper
  `Labeled` / `Legend` : 12 px, `--text-subtle`, libellé sous l'instance, plus de
  monospace ni de `--text-subtlest`.

- **Libellé sous chaque variante** dans les stories qui rendent plusieurs
  instances d'un composant (pattern de Button « Icon only — All variants »),
  via le helper partagé `stories/_labeled.tsx` (`Labeled`, `LabeledRow`) :
  Avatar, Badge, Banner, Button, ButtonGroup, Couleur, IconTile, ModalDialog,
  ProgressIndicator, ScrollArea, SectionMessage, Skeleton, Snackbar, Switch,
  Tag. Le libellé reprend la valeur brute de la prop (`small`, `outlined`,
  `outlined · disabled`). La légende d'`Avatar` « All sizes » abandonne une
  couleur hardcodée au profit de `--text-subtle`.

### Modifié

- **`Page` — gouttière de contenu à 12px** : `Page.Body` passe à un retrait
  horizontal fixe de 12px (`space150`) au lieu de la gouttière responsive
  24 / 16 / 8. `--page-gutter` désigne désormais cette gouttière de contenu :
  `Bleed isFull` et les stories qui alignent du contenu sur le Body la suivent
  automatiquement. `Page.Bar` et `Page.Toolbar` gardent la gouttière responsive,
  renommée `--page-header-gutter`. Figma aligné (frames `<Page.Body>` de ❖ Page
  à `space150`).

- **`BottomNav.Item` — pastille pour les états sélectionné et ouvert** : la zone
  icône + libellé prend un fond `background-selected-subtlest-default` (rayon
  rond) quand l'item est sélectionné ou ouvert (`isOpen`), et le libellé passe
  en `text-selected` dans les deux cas (il restait gris à l'état ouvert). La
  découpe du badge prend la couleur de la pastille. Aligné sur Figma.
- **`Button` — `link` / `link-subtle` en texte pur et couleur link rétablie** :
  les apparences `link` et `link-subtle` n'ont plus de couleur de fond au survol
  ni à la pression (feedback uniquement sur le texte, via l'épaississement du
  soulignement), conformément à Figma. L'apparence `link` retrouve sa couleur
  dédiée (`--text-link-default` / `-hovered` / `-pressed`) par défaut, tout en
  acceptant les couleurs sémantiques (`comete`, `critical`, etc.). La couleur
  link reste réservée à `link` (ce n'est pas une valeur de `ButtonColor`, donc
  inapplicable à `contained` / `outlined`). L'apparence `subtle` et les couleurs
  `subtle` / `subtlest` sont **conservées** (elles servent aux boutons-icônes).
  Aucun changement d'API.
- **`Button` — couleurs `subtle` / `subtlest` sans fond au repos** : en apparence
  `contained`, les couleurs `subtle` et `subtlest` n'ont plus de fond gris au
  repos (elles portaient le même `--background-neutral-subtler-default` que
  `default`). Le fond réapparaît au survol et à la pression (comportement ghost
  des boutons-icônes). Changement visuel uniquement, aucun changement d'API.
- **`Logo` — vocabulaire aligné sur Figma et `@aexae/comete-logos` 0.14.0** :
  la prop `product` devient **`entity`** (type `LogoEntity`, alias déprécié
  `LogoProduct`) car l'entreprise Comète n'est pas un produit mais a un logo ;
  `entity="comete-software"` = logo du logiciel (ERP, sans signature, défaut) et
  `entity="comete-company"` = logo de l'entreprise (signature « logiciels de la
  sécurité privée » en colonne par défaut) ; `appearance="inverse"` devient
  **`inverted`** (même mot que les jetons `--logo-comete-inverted`) ; `format`
  accepte **`wordmark`** (le dessin Figma du wordmark, lettres et « o » en anneau,
  sans pictogramme). **Cassant** : remplacer `product` par `entity`,
  `product="comete"` par `entity="comete-software"` et `appearance="inverse"`
  par `inverted`.
  Avec `@aexae/comete-logos` 0.15.0 : les pièces s'appellent `EntityIcon`,
  `EntityRootName`, `EntitySuffix` (ex-`Product…`) ; **`mycomete` est retiré** du
  registre ; `comete-software` **n'affiche jamais la signature**, quel que soit
  `taglineAlign` ; la liste des entités est alphabétique dans Storybook.

### Ajouté

- **Dépendance `@aexae/comete-icons` 0.10.0** (root et storybook). Rend disponible
  l'icône `Service` (ex-`WorkRange`, Gantt « période de travail »). Version amont
  cassante (les exports `WorkRange` et `ViewTimeline` y sont retirés), mais le DS ne les
  référençait pas, donc aucun impact sur ses composants.
- **`Avatar` — `color`** (`neutral` par défaut, `comete`, `accentPurple`, `accentTeal`,
  `accentTurquoise`, `accentMagenta`, `accentBlueGrey`) : couleur de fond et de contenu
  quand l'avatar montre des initiales ou une icône. **Catégorielle, jamais un statut**
  (ADR 0002) : un avatar identifie — une personne, un fil de discussion, une équipe — il
  ne dit pas « tout va bien », ce qui relève de `presence`, `notification` ou d'un `Tag`.
  Fond `subtlest` et contenu `--text-*`, comme le `Tag` subtle et l'`IconTile`, avec les
  états survol et appui pour un avatar interactif. Le jeton de texte est **celui que
  `Text` emploie déjà** pour la même couleur : `Avatar color="accentPurple"` et
  `Text color="accentPurple"` tombent sur `--text-accent-purple`, de sorte qu'un nom
  d'auteur prenne exactement la teinte de son avatar. Sans effet sur une photo, qui
  couvre le fond ; `isSelected` l'emporte sur la couleur. Story « Fil de discussion ».
- **`ScrollArea`** (nouveau composant) : zone défilante dont l'ascenseur est **rendu par
  le composant** plutôt que laissé au navigateur. Le défilement reste natif — molette,
  doigt, clavier — et le contenu n'est jamais déplacé par transformation : on masque
  l'ascenseur du système et on dessine le nôtre par-dessus, en lisant `scrollTop` /
  `scrollHeight`. Trois choses que l'ascenseur natif ne sait pas faire :

  1. **Flotter au-dessus du contenu** sans lui prendre de place — les navigateurs ont
     retiré `overflow: overlay`.
  2. **Paraître pendant le défilement** puis s'estomper — CSS n'a pas de pseudo-classe
     « en train de défiler ».
  3. **Réagir au survol de façon fiable** sur toutes les configurations.

  API : `axis` (`vertical` par défaut, `horizontal`, `both`), **`visibility`** (`hover`
  par défaut, `scroll`, `auto`, `always`), **`hideDelay`** (600 ms), `maxHeight`,
  `maxWidth`, `hasOverflowShadows`, `isFocusable`, `role`, `aria-label`. Barre de 10px
  (`--size125`) et pouce de 6px, collés au bord. Couleurs du pouce, mesurées contre
  `--background-surface-default` : en clair `--grey-solid-500` #8c8f97 (3,24:1) au repos
  et `--icon-subtlest` #6f8488 (3,94:1) au survol ; en sombre `--icon-subtle` #8d9fa3
  (3,85:1) et `--text-subtle` #b5c1c4 (5,76:1). `--grey-solid-500` est un jeton
  **primitif**, seul écart assumé à la règle maison : aucun sémantique neutre ne se situe
  entre #6f8488 (3,94:1) et #b5c1c4 (1,84:1, sous le seuil). Le pouce se
  glisse à la souris et au doigt (capture de pointeur), sa taille a un plancher pour
  rester visable sur un contenu très long, et sa **cible de préhension atteint
  `--control-height-touch` (48px)** par un pseudo-élément invisible — WCAG 2.5.5 tenu
  sans épaissir le trait. Les ascenseurs sont `aria-hidden` : ce sont des doublures
  visuelles du défilement natif, déjà piloté par la zone. `visibility="scroll"` est le
  seul mode visible **au doigt**, où il n'y a pas de survol.

- **Couche utilitaire `styles/scrollbar.module.css`** : définition **unique** des zones
  défilantes, en quatre rôles cumulables — `scrollable` (la mécanique), `themed`
  (l'ascenseur), `hidden` (ascenseur masqué, défilement conservé) et `shadows`
  (l'indication de débordement). Sur le modèle de `styles/typography.module.css`.
  `Drawer`, `ModalDialog`, `Popover`, `Select`, `TimeCalendar` et `TimeDrumPicker` la
  consomment au lieu de recopier les mêmes déclarations. Interne au paquet, rien à
  changer côté consommateur.
- **Icônes `WorkRange`, `Security` et `Today`** disponibles via `<Icon icon="…" />`, et
  `CalendarToday` réalignée sur Material `calendar_today` (bump `@aexae/comete-icons` → `0.9.1`).
  La peer dependency s'élargit en `^0.8.0 || ^0.9.0` (non cassant). Icons 0.9.1 exporte aussi
  `getIconByOmnisId` / `omnisIcons` : correspondance ID d'icône Omnis → icône du paquet.
- **Garde anti-drift des tokens** (`src/tokens/cssTokens.test.ts`) : toute custom property
  lue par le DS (CSS Modules et TSX, fallbacks imbriqués inclus) doit exister dans
  `@aexae/comete-design-tokens` ou être déclarée par le DS. Un token disparu derrière un
  fallback fait désormais échouer la CI. Exceptions runtime listées explicitement.
- **Tokens `text-subtle-inverted` / `text-subtlest-inverted`** : deux variantes de texte
  inversé pour hiérarchiser du texte secondaire sur une surface inversée (fond foncé en
  thème clair, fond clair en thème sombre). Bump `@aexae/comete-design-tokens` → `0.18.0`.
- **`ModalDialog` — `showHeader`** : à `false`, masque le header (titre, icône d'apparence,
  croix) pour les surfaces dont le contenu commence par sa propre commande — une palette de
  recherche, où le champ tient lieu d'en-tête et `esc` remplace la croix. Le `title` reste
  **obligatoire** et reste rendu, masqué visuellement : c'est lui qui donne son nom
  accessible au dialog (React Aria le lit via `slot="title"`). Défaut `true`, comportement
  inchangé.
- **`ModalDialog` — `pinned`** : contenu **épinglé** entre le header et le body, hors de la
  zone qui défile. Pendant de `DrawerHeader` côté modale, pour les surfaces dont la commande
  doit rester sous la main pendant qu'on parcourt le contenu (le champ d'une palette de
  recherche). À préférer à un conteneur défilant imbriqué : celui-ci reçoit l'ascenseur du
  système et non celui du DS, les pseudo-éléments `::-webkit-scrollbar` ne se transmettant
  pas aux descendants. Sans header, c'est le bloc épinglé qui porte le retrait haut.
- **`ModalDialog` — `container`** : confine la modale **et son voile** dans un conteneur
  plutôt que dans la fenêtre (cadre mobile d'une story, zone applicative qui doit rester
  visible autour). Le conteneur doit être positionné (`position: relative`). Même procédé
  que `BottomNav.ActionMenu` (`UNSTABLE_portalContainer`).
- **`Table` — `rowSeparation="hovered"`** : la ligne survolée reçoit son fond de survol **et** un
  filet ; les autres lignes restent nues.
- **`QuickActions`** (nouveau composant) : menu d'actions rapides du FAB (`BottomNav.Action`) —
  pattern « speed dial », des **pastilles flottantes** au-dessus d'un voile (pastille
  d'icône circulaire à gauche, libellé à droite). Rend **uniquement la couche flottante** (le
  déclencheur reste le FAB, inchangé). Construit sur `ModalOverlay` / `Modal` / `Dialog`
  (react-aria-components) : voile, piège de focus, Échap, retour du focus sur le déclencheur,
  apparition décalée. API : `actions` (2 à 5 : `id`, `icon`, `label`, `tone`, `onPress`),
  `isOpen`, `onOpenChange`, `aria-label` (« Actions rapides »). **Règle de couleur (ADR 0002)** :
  `tone` = nature de l'action, jamais son identité — palette sémantique des autres composants
  (`comete` par défaut, `critical`, `warning`, `success`, `information`), sans restriction de
  type ; la couleur ne va que sur la **pastille d'icône**, jamais sur la rangée. Garde-fou sur
  la **composition** : avertissement en développement au-delà de 2 tons distincts ou de plus
  d'une action `critical` (le composant rend quand même). Pas de description, pas de bouton
  « Fermer », plafond à 5 actions (avertissement en développement) ; au-delà ou pour expliquer
  une action : tiroir (`Drawer`).
- **`BottomNav.Action` ouvert** : le FAB remonte au-dessus du voile de `QuickActions`
  (z-index appliqué uniquement quand `aria-expanded="true"`, aucun z-index sur la barre
  basse). Son socle (contour) reste sous le voile, comme la barre : le contour du FAB garde
  son rendu d'origine. Comportement, rotation et `aria-expanded` inchangés.
- **`List` — `hasDividers`** : séparateur **subtle** (`--border-subtle`) entre les items,
  **inset** : il démarre à l'aplomb du texte et ne passe jamais sous l'icône ni l'avatar de
  gauche (pseudo-élément, aucun décalage) ; pleine largeur avant un `ListHead`, sans filet
  après le dernier élément. Complète `gap` (séparation par l'air).
- **`ListItem` / `ListItemButton` — `isUnread`** : item **non lu** — texte principal et
  sous-texte en semibold (600) et pastille (`Badge` information) après le contenu, en fin de ligne ; « Non lu »
  est annoncé aux lecteurs d'écran (masqué visuellement). Story « Unread » (séparateurs activés via `hasDividers`).
- **`Table` — `rowSeparation`** (`none` | `dividers` | `striped` | `hovered`, défaut
  `none`) : séparation visuelle des lignes pour les grands écrans — filet fin entre
  chaque ligne, bandes une ligne sur deux, ou fond de survol + filet uniquement sur la ligne
  survolée. Filets en `box-shadow` sur les cellules : aucun décalage au survol.
- **`TableRow` — `onToggleSelect`** : mode **sélectionnable**. Un clic sur la ligne
  coche la case ; un contrôle interactif dans la ligne (case, bouton, lien, ancre
  `href`/`onPress`) garde la **priorité**. `useTableSelection().getRowClickProps(key)`
  le renvoie prêt à étaler.
- **`Table.SelectionBar` — `total`** : précise le libellé, « 3 lignes sélectionnées
  **sur 120** ». `label` reçoit aussi le total.
- **SideNav — rail de 80 px** : nouvel état **rail** (`mode="rail"`), pour tablette
  et desktop. Rail de **80 px** (maquette Figma) : chaque item empile l'icône
  (24 px) et un libellé court (10 px) dessous, barre de sélection de 4 × 20 px,
  titres de section (12 px) et séparateurs sur toute la largeur utile. Le rail est
  **fixe** : il ne s'agrandit **jamais au survol**. On passe de `expanded` (240 px) à
  `rail` par le bouton de bascule de l'en-tête ou `Ctrl/Cmd+Shift+E` (désactivable
  via `enableShortcut`). Custom property `--sidenav-rail-width`. En rail,
  `SideNav.Item` requiert une icône (`iconBefore`) — un `console.warn` le signale en
  dev. Type `SideNavMode` exporté.
- **SideNav.Header — `showToggle`** (défaut `true`) : retire le bouton de bascule
  `expanded` ⇄ `rail` de l'en-tête (utile dans un `Drawer` sur mobile web, où il n'y a
  pas de rail).
- **SideNav — règles par plateforme** (documentées sur le composant et dans
  Storybook) : **app mobile** = pas de SideNav, la `BottomNav` porte seule la
  navigation ; **mobile navigateur web** = la SideNav s'affiche dans un `Drawer`
  `placement="left"`, par-dessus le contenu ; **tablette et desktop** = navigation
  permanente, déployée ou en rail, qui ne disparaît jamais.

- **Story BottomNav « Plus en page »** : l'alternative au popup — « Plus » est une
  destination (`Page.Bar` compacte avec « Retour » + `List` en deux sections),
  sélectionné comme ses voisines, sans état ouvert.

- **`TablePager` / `Table.Pager`** (sous-composant de `Table`) : navigation entre pages —
  précédente / suivante encadrent des pages numérotées `1 2 3 4 5 … 8` (7 emplacements
  au plus, largeur stable), page courante pleine (`aria-current="page"`), précédente /
  suivante désactivées aux extrémités, taille selon la densité (28 / 32 / 40 px). Props :
  `page` (0-indexée), `pageCount`, `onPageChange`, `density`, `aria-label`.
  Jamais plus de **4 numéros** (`visiblePages="4"`, défaut : `1 2 3 … 12`, `1 … 5 6 … 12`,
  `1 … 10 11 12`) — les pages intermédiaires sont masquées par des points de suspension ;
  `3` | `5` | `7` restent disponibles (relayé par `TablePagination`). `TablePagination` le compose ; `Table.Pagination` est aussi exposé.

### Corrigé

- **Contraste du pouce d'ascenseur.** Un pouce restylé est un composant d'interface au
  sens du **WCAG 1.4.11**, qui demande 3:1 contre le fond : l'exemption « rendu par
  défaut du navigateur » tombe dès qu'on le style. **Le jeton change selon le thème**,
  parce qu'aucun jeton neutre ne donne à la fois un gris assez clair sur blanc et assez
  contrasté sur #374043 :

  |        | thème clair                          | thème sombre                       |
  | ------ | ------------------------------------ | ---------------------------------- |
  | repos  | `--icon-subtlest` #6f8488 **3,94:1** | `--icon-subtle` #8d9fa3 **3,85:1** |
  | survol | `--icon-subtle` #596b70 **5,58:1**   | `--text-subtle` #b5c1c4 **5,76:1** |

  Les quatre crans passent le seuil, et le survol va dans le bon sens des deux côtés :
  il assombrit sur fond clair, il éclaircit sur fond sombre. Le survol porte sur le
  **conteneur**, pas sur le pouce : viser une barre de 8px pour la voir réagir n'aurait
  pas de sens. Bascule par `data-theme` avec repli `prefers-color-scheme`, comme
  `Skeleton`. Aucun couple de la famille `--border-*` ne pouvait tenir ce rôle —
  `--border-default` et `--border-bold` y valent tous deux #49585b en thème sombre.
  **`SideNav` adopte les mêmes jetons** : un seul pouce dans tout le DS. Son
  révélé-au-survol lui reste propre, seul le déclenchement diffère.

- **`SideNav` — valeurs en dur.** La largeur de l'ascenseur passe de `8px` à
  `var(--size100)` et le rayon du pouce de `4px` à `var(--radius-round)`. Même rendu,
  mais plus de valeur hardcodée dans ce bloc.
- **`ModalDialog` — corps défilant.** Le corps avait `flex: 1`, donc `flex-basis: 0` :
  Safari effondre un tel élément à zéro en colonne flex à hauteur `vh` (modale
  visuellement vide, pied remonté en haut). Il passe à `flex: 1 1 auto` avec
  `min-height: 0`, comme le corps du `Drawer` — même garde, désormais au même endroit.
- **Ascenseurs révélés au survol.** Au repos, piste ET pouce sont transparents : plus
  aucune colonne permanente le long du contenu. Ils apparaissent au survol de la zone
  (piste `--background-neutral-subtlest-default`, pouce aux couleurs conformes ci-dessus),
  avec une transition sur `--duration-normal`. Le couloir reste réservé : l'ascenseur
  paraît et disparaît sans jamais décaler le contenu. Même parti pris que `SideNav`,
  généralisé à toutes les surfaces défilantes.

  **Conséquence assumée** : au doigt, où il n'y a pas de survol, l'ascenseur ne paraît
  jamais. C'est `.shadows` (prop `hasOverflowShadows` de `ScrollArea`) qui dit alors
  qu'il reste du contenu. L'afficher pendant le **défilement** puis l'estomper n'est pas
  faisable en CSS — il n'existe pas de pseudo-classe « en train de défiler ».

- **Apparence des ascenseurs — plus discrète.** La piste passe de
  `--background-surface-elevation-sunken-default` à **transparent** : une rainure grise
  dessinait une colonne permanente le long du contenu, visible même quand il n'y avait
  presque rien à faire défiler. Seul le pouce porte l'information utile. La largeur ne
  change pas. S'applique partout d'un coup, via la couche `styles/scrollbar.module.css`.

  Les jetons retenus restent un **pis-aller** : `--icon-*` désigne des marques
  d'interface, `--text-*` de la prose, ni l'une ni l'autre une pièce de mécanique. Il
  manque une rampe de remplissage neutre pour ça, définie par thème. Sujet ouvert (ADR).

- **Ascenseurs thémés — `Drawer`, `ModalDialog`, `Popover`, `Select`, `TimeCalendar`** : la
  largeur de 8px (`--size100`) voulue par le DS ne s'appliquait **nulle part sur Chrome**.
  Ces composants posaient `scrollbar-color` (pour Firefox) **et** des règles
  `::-webkit-scrollbar` ; or Chrome ignore les pseudo-éléments webkit dès qu'une propriété
  standard est posée sur le même élément. On obtenait la barre du système (15px), seulement
  recoloriée. Les propriétés standard sont désormais confinées à
  `@supports not selector(::-webkit-scrollbar)`, comme le faisait déjà `SideNav`. Mesuré sur
  Chrome 152 : 15px avant, **8px après**. La règle vit maintenant à un seul endroit, dans la
  couche `styles/scrollbar.module.css`.

- **`SectionMessage`** (titre, contenu) et **`Breadcrumbs`** (page courante) : `--text-primary`,
  token inexistant, remplacé par `--text-default`. La couleur était héritée du parent.
- **`Avatar`** (`size="xxlarge"`) : `--radius125` n'existait pas, le coin était carré. Le
  token (10 px) est ajouté dans `@aexae/comete-design-tokens`. Bump → `0.19.0`.
- **`InformativeState`** : le plancher de largeur cède quand la place manque. `box-sizing`
  vaut `content-box` ici : les 256px s'entendaient HORS padding et les 2 × 48px s'y
  ajoutaient, soit 352px imposés — l'état débordait horizontalement dans un conteneur
  étroit (cadre mobile, modale confinée), or il sert surtout là. Comportement inchangé dès
  qu'il y a la place.
- **`List` — `isBordered`** : la liste est désormais en `box-sizing: border-box`. Avec
  `width: 100%` en content-box, la bordure la faisait dépasser de 2 px de son parent, qui
  affichait alors un défilement horizontal (ex. liste d'agents de la recette « Filtres »
  mobile).
- **`Drawer` (modal)** : plus de bande blanche à droite, non voilée, à l'ouverture. React Aria
  verrouille la page avec `overflow: hidden` **et** `scrollbar-gutter: stable` ; le voile
  s'arrêtait avant ce couloir réservé. Le Drawer libère le couloir (`scrollbar-gutter: auto`)
  tant qu'il est ouvert et restitue l'état initial à la fermeture.
- **`Checkbox`** : la racine est `position: relative`. L'`<input>` natif masqué par React Aria
  (`position: absolute`) se calait sur un ancêtre lointain (ex. un popover) ; au clic, le
  focus faisait défiler ce parent — même en `overflow: hidden` — et son contenu disparaissait
  (popup « Filtres » blanche après sélection d'une option).
- **`Badge` — largeur minimale de 16px** : le `min-width` passe de 12px (`--size150`) à
  16px (`--size200`), la hauteur du badge. Un badge d'un seul caractère ne peut plus être plus
  étroit que haut, ni être écrasé sous cette largeur par un parent flex. La largeur d'un
  badge qui a plus de contenu reste celle de son texte (6px de marge de chaque côté) : un « 1 »
  reste un peu plus étroit qu'un « 4 ».

- **`Badge` — ne se comprime plus** : `flex-shrink: 0` sur la règle de base (tous les niveaux
  d'importance, point `low` compris). Posé dans une ligne flex à côté d'un libellé long, un
  badge était écrasé (jusqu'à 13,5px de large) : c'est désormais le voisin qui cède.

### Modifié

- **`SideNav.Item` en rail — plus de barre à gauche.** L'item sélectionné du rail portait
  une barre de 4 × 20 px que l'item déployé n'a pas. Il reprend maintenant le visuel de
  l'item déployé (fond et texte sélectionnés), sans indicateur propre au rail.

- **`SideNav.FooterBrand` — prop `rail`.** Variante affichée en mode rail à la place des
  enfants (typiquement le logo au format `icon`). Avant, chaque écran recodait le
  basculement logo / icône, ou ne le faisait pas : le pied différait d'un endroit à
  l'autre. Sans `rail`, les enfants restent affichés dans les deux modes. Les stories
  passent toutes par un seul pied de marque.

- **`SideNav.FooterBrand` — plus d'état de survol.** La marque de pied remontait à pleine
  opacité au survol alors qu'elle n'est pas cliquable : un survol promet un clic qui
  n'existe pas. Elle reste à opacité réduite, sans transition.

- **Ascenseur du DS — affichage permanent dès que le contenu déborde.** Le pouce de la
  couche partagée `styles/scrollbar.module.css` (Drawer, ModalDialog, Popover, Select,
  TimeCalendar) et celui de la `SideNav` n'étaient révélés qu'au survol : rien ne disait
  qu'il restait du contenu, et au doigt l'ascenseur ne paraissait jamais. Il est désormais
  visible au repos (mêmes jetons, contraste ≥ 3:1 dans chaque thème), un cran plus marqué
  au survol du pouce ; la piste ne se teinte toujours qu'au survol. Sans débordement, rien
  n'est dessiné. Le couloir reste réservé : aucun décalage du contenu. `ScrollArea`
  (`visibility`) est inchangé.

- **`Page.Body` — plus de retrait bas.** Le corps de page avait
  `padding-block: var(--space100)`, soit 8px en haut **et** en bas. Seul celui du haut
  a une raison d'être : il détache le contenu de la toolbar qui le surmonte. En bas il
  n'y a rien dont se détacher, et sur un contenu qui ne défile pas il ne produisait
  qu'une bande morte au ras de la fenêtre — là où un contenu qui touche le bord dit
  au contraire que la page continue. Devient `padding-block-start`.

  **À savoir** : sur une page dont le corps DÉFILE, la dernière ligne s'arrête
  désormais au ras du bord. L'espacement de fin de contenu, quand il en faut un,
  appartient au contenu (un `Stack`, une section), pas au conteneur.

- **`Button`** (`density="touch"`) : padding horizontal porté de 12 px à 16 px (`--space200`)
  pour respecter la règle padding X ≥ 2 × padding Y (8 px), vérifiée par un test. Le bouton
  touch s'élargit de 8 px. `--control-padding-x-touch` (12 px) reste celui des champs.
- **`TableHeaderCell` triable — icône de tri subtle** : la flèche utilise `--icon-subtle` dans tous
  les états (aperçu au survol, tri actif).
- **`TableHeaderCell` triable — icône de tri** : plus de double flèche « expand »
  (`UnfoldMore`). Au survol d'une colonne non triée, la **flèche haut** apparaît
  atténuée (aperçu du tri croissant) ; un tri actif garde sa flèche pleine.
- **`TablePagination`** : le sélecteur s'intitule « **Résultats par page** » (au lieu de
  « Lignes par page ») et propose **25 / 50 / 100** par défaut — **10 retiré**.
- **`TablePagination`** : mise en page revue — « **Résultats par page** » à gauche,
  « **1 à 25 sur 248** » (annoncé aux lecteurs d'écran) et la `Pagination` à droite.

- **`BottomNavItem` — état ouvert allégé (item « Plus »)** : l'état
  `aria-expanded` animait cinq choses en parallèle (fond, croisement d'icônes avec
  `rotate`/`scale`, agrandissement et descente de l'icône, effacement du
  libellé). Il ne garde qu'**un seul signal** : le croisement d'icônes en
  **fondu pur** (`--duration-fast`). Plus de `transform`, plus de fond (`::before`
  supprimé), le libellé reste **visible** (nom accessible conservé).
  `BottomNavAction` est inchangé. Le bleu (`--text-selected`) reste réservé à
  `data-selected` : un item qui ouvre un popup n'est pas sélectionné.
  L'icône de fermeture est la **croix seule** (`Close`), plus la croix dans un cercle
  (`Cancel`). `prefers-reduced-motion` désactive les transitions.
- **SideNav — retrait horizontal homogène** : en-tête, items, séparateurs, titres de
  section et pied partagent désormais **le même bord gauche** (variable
  `--sidenav-inset`, 20 px depuis le bord de la nav) ; ils étaient à 16 / 20 / 24 px.
  L'espace **avant et après un item est identique** (8 px de chaque côté) : la
  gouttière de défilement (8 px) est logée dans la marge droite de la nav au lieu de
  s'y ajouter (19 px à droite pour 8 px à gauche auparavant). La largeur déployée reste
  240 px (items de 224 px + 2 × 8 px, conforme à la maquette).
- **SideNav — titre de section** : `.sectionHeading` passe de 10 px à **12 px**
  (`--font-size-ui-xxs`).

### Changements cassants (BREAKING)

- **`SideNav.Item` — prop `description` supprimée**, avec le `.itemDescription` qui la
  rendait. Un item de navigation porte un libellé, pas un résumé : la seconde ligne
  allongeait la rangée, brisait le rythme vertical de la liste et disparaissait de
  toute façon en mode rail. Retirer la prop des appels suffit à migrer.
- **`SideNav.ItemSkeleton` — prop `hasDescription` supprimée.** Conséquence directe :
  c'était le placeholder d'une 2ᵉ ligne qui n'existe plus. Un squelette à deux lignes
  pour un item qui n'en a qu'une annoncerait un chargement trompeur.
- **`FilterChip` / `FilterChipRow`** : composants **supprimés** (organisme de filtres
  rapides), avec leurs types et leur story `Components/FilterChip`. Retirer les imports
  correspondants ; le panneau de filtres de la recette « Filtres » (`Popup` / `Drawer`)
  reste la référence.
- **`Table.SelectionBar`** : la prop **`onClear`** et le bouton « Tout
  désélectionner » sont **supprimés** (doublon avec la case à cocher d'en-tête du
  tableau). Retirer `onClear` des usages.
- **`useTableSelection().getRowClickProps(key)`** renvoie `{ onToggleSelect }` (à étaler
  sur `TableRow`, inchangé côté usage) au lieu de `{ onClick }` ; le filtrage des
  contrôles interactifs est désormais fait par `TableRow`.
- **`TablePagination`** : `rowsPerPageOptions` par défaut `[25, 50, 100]` (était
  `[10, 25, 50]`) ; libellé par défaut « Résultats par page : ».
- **SideNav — mode replié (`collapsed` / `hidden`) supprimé.** La navigation est
  permanente : `SideNavMode` vaut `"expanded" | "rail"`. Sur mobile web, utiliser un
  `Drawer placement="left"`.
- **SideNav — peek au survol supprimé.** Plus aucun agrandissement au survol (rail
  comme déployé) : on bascule par le bouton de la nav ou `Ctrl/Cmd+Shift+E`.
- **`SideNav.Trigger` (`SideNavTrigger`, `SideNavTriggerProps`) supprimé** : il
  servait à rouvrir la nav repliée. Pour le hamburger mobile web, utiliser un
  `Button` qui ouvre le `Drawer`.
- **`SideNav.Provider` — props `isCollapsed` / `defaultCollapsed` / `onCollapsedChange`
  supprimées** → utiliser `mode` / `defaultMode` / `onModeChange`.
- **`useSideNav()`** ne renvoie plus que `{ mode, setMode }` (`isCollapsed`,
  `onToggleCollapse`, `isPeeking`, `closePeek` et les setters de survol sont retirés).

## [1.0.0-alpha.164] - 2026-10-13

### Ajouté

- **`Popup`** : le padding interne de la carte est désormais pilotable par la
  variable CSS `--popup-padding` (défaut `--space200`, non-breaking). Permet à
  un contenu qui porte déjà ses propres retraits de coller aux bords, sans
  élargir l'API publique du composant. Même procédé que `--menu-popover-width`
  et `--focus-ring-offset`.

### Modifié

- **Bouton « Effacer » — `Select`, `DatePicker`, `TimePicker`, `MonthPicker`,
  `WeekPicker`, `YearPicker`** : le bouton n'est plus affiché en permanence. Il
  est **masqué au repos** et révélé au **survol ou au focus** du champ, en
  s'ajoutant à l'icône calendrier / horloge (les deux visibles ensemble).
  Alignement sur la convention déjà en place dans `TextField` / `SearchField`,
  inchangés. Le masquage utilise `visibility` et non `display` : la place reste
  réservée, l'icône d'ouverture ne se décale pas. Sur support tactile, faute de
  survol, le bouton n'apparaît qu'à la prise de focus.

- **Croix d'effacement — `TextField` / `SearchField`, `Select`, `DatePicker`,
  `MonthPicker`, `WeekPicker`, `YearPicker`, `TimePicker`** : la croix utilise
  désormais `--icon-subtlest` partout. Elle était en `--icon-default` (plus
  foncée) sur `Select` et sur les sélecteurs de date / mois / semaine / année /
  heure, déjà en `subtlest` sur `TextField`. Les sélecteurs surchargent la
  classe `.comete-icon--default` du `<Icon>` via `:global()`.

- **Bouton « Effacer » — `DatePicker`, `TimePicker`, `MonthPicker`, `WeekPicker`,
  `YearPicker`** : il n'est plus masqué. Il reste **toujours visible** dès que le
  champ a une valeur, au lieu d'être révélé au survol ou au focus (remplace la
  convention décrite plus haut pour ces cinq composants ; `TextField` /
  `SearchField` et `Select` sont inchangés).
- **`Select` — libellé de groupe** : la taille du libellé des groupes d'options
  (`.groupLabel`) passe de 10 px (`--font-size-ui-xxxs`) à 12 px
  (`--font-size-ui-xxs`). L'interligne (16 px) et la mise en capitales sont
  inchangés.
- **`DatePicker` — icône et bouton calendrier** : l'icône passe de
  `CalendarMonth` à `CalendarToday`. Le rond de survol des boutons trailing
  (calendrier, Effacer) **englobe tout le dessin de l'icône** : `CalendarToday`
  dessine 18 × 20 px dans sa boîte de 24 px (diagonale ≈ 26,9 px), un rond de
  24 px (ou de 26 px, avec la bordure transparente du `Button`) laissait dépasser
  les coins. Le rond fait 28 px (`--size350`) ; il déborde d'1 px en haut et en
  bas dans le retrait du champ, dont la hauteur ne change pas.
- **`TimeDrumPicker` / `TimePicker` — plus d'espace entre les colonnes** : les
  colonnes (heures, minutes, secondes, AM/PM) et le « : » étaient séparés de
  `--space100` (8 px). Ils se touchent désormais (`gap: 0`) ; le retrait
  extérieur du sélecteur est conservé. Le sélecteur à deux colonnes passe de
  100 px à 84 px de large.

### Corrigé

- **`TimePicker` (saisie) — boutons non calés à droite** : quand le champ
  s'agrandissait, le bouton « Effacer » et l'icône horloge restaient collés au
  texte (le champ de saisie `.timeInput` était dimensionné sur son contenu).
  Il occupe désormais la largeur disponible, comme `.dateInput` du `DatePicker` :
  les boutons restent calés à droite.
- **`TimePicker` — le sélecteur d'heure se referme une fois l'heure choisie** :
  le popover à tambours restait ouvert après le choix (il ne se fermait qu'au
  clic extérieur ou à Échap). Il se referme désormais quand l'heure est
  **complète**, c'est-à-dire au **clic** sur la dernière colonne : minutes en
  24 h (secondes si `showSeconds`), AM/PM en 12 h. Choisir une heure ne ferme
  pas (il reste les minutes à choisir). `TimeDrumPicker` expose pour cela
  `onComplete`, déclenché par un clic et non par le défilement (qui émet en
  continu et au calage initial des colonnes). `DatePicker`, `MonthPicker`,
  `WeekPicker` et `YearPicker` se referment déjà au choix.
- **`List` — réserve de l'action secondaire** : `ListItem` et `ListItemButton`
  réservaient la place à droite via `var(--space700)`, un token **inexistant**
  dans `@aexae/comete-design-tokens`. La déclaration était invalide, donc
  `padding-right` retombait à `0` et le contenu textuel passait **sous**
  l'action secondaire (mesuré à 48 px de recouvrement). Remplacé par
  `--space600` = retrait de l'action (`--space200`) + sa largeur (`--size400`).
- **`List` — `isFlush` combiné à une action secondaire** : `isFlush` annulait
  aussi la réserve droite ci-dessus, ramenant le recouvrement. La réserve est
  désormais rétablie dans ce cas, réduite à la seule largeur de l'action, et
  l'action elle-même se cale au bord pour rester alignée sur le texte mis à plat.
- **`SearchField` / `TextField type="search"` — deux croix d'effacement** : au
  survol ou au focus d'un champ rempli, Chromium et Safari affichaient leur
  croix native **en plus** du bouton « Effacer » du DS. L'accessoire natif
  (`::-webkit-search-cancel-button` et `::-webkit-search-decoration`) est
  désormais masqué : seul le bouton du DS (`isClearable`) subsiste.
- **`DatePicker` (saisie, date et plage) — bouton calendrier** : trois défauts
  liés. Le `DatePicker` de React Aria injecte dans **tous** ses boutons un contexte
  (`isPressed: state.isOpen`, `onPress` = ouverture seule, `aria-expanded`) qui
  pilote **son propre** état d'ouverture, distinct de celui du DS. Résultat : le
  bouton restait coloré en état « appuyé » une fois le calendrier ouvert, un
  second clic sur l'icône ne refermait pas le calendrier, et « Effacer » héritait
  lui aussi de ce contexte. Le bouton calendrier est désormais sorti du contexte
  (`slot={null}`) : il **ouvre et referme** le calendrier, expose
  `aria-haspopup="dialog"` et `aria-expanded` à jour, et ne reste plus appuyé.
  « Effacer » est lui aussi sorti du contexte. Choisir une date (ou une plage
  complète) **referme** le calendrier.
- **Logo, rendu hors tokens** (e-mails, exports, page sans la feuille des tokens) :
  le suffixe et la signature Comète prenaient un gris unique `#6F8488`, à 3,9:1 sur
  blanc et 3,0:1 sur navy, sous le seuil AA. Bump `@aexae/comete-logos` → `0.13.1`
  (racine + storybook), qui donne un ton de repli par apparence : 5,6:1 (`brand`),
  8,9:1 (`neutral`), 6,5:1 (`inverse`). Aucun changement de rendu avec les tokens
  chargés, aucun changement d'API.

## [1.0.0-alpha.163] - 2026-10-06

### Changements cassants (BREAKING)

- La peer dependency `@aexae/comete-icons` passe de `^0.7.0` à `^0.8.0`. Icons 0.8.0 ne
  change aucune icône : il corrige sa propre peer dependency sur les tokens, qui exigeait
  `^0.13.0` et excluait donc 0.14 à 0.17 (en semver 0.x, `^0.13.0` vaut
  `>=0.13.0 <0.14.0`). C'était le dernier avertissement de peer non satisfaite à
  l'installation du design system.

## [1.0.0-alpha.162] - 2026-10-06

### Modifié

- **Logo, variante `inverse`** : le suffixe « on time » passe sur le ton atténué du
  thème opposé (`--logo-comete-subtle-inverted`). La variante `inverse` se pose sur la
  surface opposée au thème, mais le suffixe prenait le ton atténué du thème courant :
  1,6 à 2,6:1, illisible. Il remonte à **5 à 8:1**. Aucun changement d'API.
- Bump `@aexae/comete-design-tokens` → `0.17.0` (nouveau token
  `--logo-comete-subtle-inverted`) et `@aexae/comete-logos` → `0.13.0` (consomme ce
  token ; sa peer dependency sur les tokens passe de `^0.13.0` à `^0.17.0`).

## [1.0.0-alpha.161] - 2026-10-06

### Changements cassants (BREAKING)

- **ProgressBar `appearance="auto"`** (valeur par défaut) suit désormais l'axe de statut
  de l'ADR 0002 : `information` de 0 à 99 %, `success` à 100 %. Les anciens seuils
  (`critical` ≤ 20, `warning` 21–69, `information` 70–99) sont supprimés : ils peignaient
  en rouge toute barre qui démarre et traitaient une progression normale comme une alerte.
  Pour une jauge à seuils (quota, capacité, échéance), passer `appearance="warning"` ou
  `"critical"` explicitement depuis la règle métier.

## [1.0.0-alpha.160] - 2026-10-04

### Modifié

- **Couleurs disabled** : les tokens `disabled` (fond, texte, icône, bordure) pointent
  désormais sur les primitives alpha (`black-*` / `white-*`) au lieu de `grey.solid`.
  Le contraste texte sur fond disabled remonte de ~1,27:1 à **2,62:1** (clair) et de
  ~2,1:1 à **3,42:1** (sombre). Le fond disabled devient semi-transparent et s'adapte à
  la surface sous-jacente. Les 26 composants qui consomment ces tokens suivent
  automatiquement, sans modification de code.
- **Texte par défaut (thème sombre)** : `text.default` passe de `cool-grey.200` (`#d8dedf`)
  à `cool-grey.50` (`#f7f8f8`), texte par défaut plus lumineux et contrasté en dark.
- Bump `@aexae/comete-design-tokens` → `0.16.0` (regroupe les deux changements ci-dessus).

## [1.0.0-alpha.159] - 2026-09-29

### Modifié

- **Icônes** : `InvoiceStatusCheck` resynchronisée depuis Figma, accent en
  `--icon-information` (bump `@aexae/comete-icons` → `0.7.5`).

## [1.0.0-alpha.158] - 2026-09-29

### Ajouté

- **Icônes** : `CalendarAi`, `Female`, `Instruction`, `Male`, `TextFields`, `VisibilityBadge`
  et `License` (existait sans export) via `<Icon icon="…" />` (bump `@aexae/comete-icons` → `0.7.4`).

### Modifié

- **Icônes** : couleurs alignées sur Figma, zéro couleur codée en dur dans le paquet
  (110 composants corrigés) ; 28 icônes aux tracés mis à jour depuis Figma (famille
  `Clocking*`, `Description`, `HourlyRate`, `Tune`, `Lock`, `Pdf`, `Report`, etc.).
  `--icon-selected` n'apparaît plus dans le dessin des icônes (reste disponible via
  la prop `color`).

## [1.0.0-alpha.157] - 2026-09-29

### Ajouté

- **Icônes** : nouvelle icône `DeployedCode` (Material Symbols `deployed_code`) via
  `<Icon icon="DeployedCode" />` (bump `@aexae/comete-icons` → `0.7.3`).

## [1.0.0-alpha.155] - 2026-09-15

### Modifié

- **Couleurs (tokens)** — via `@aexae/comete-design-tokens@0.13.2` :
  - Bouton `color="comete"` (contained), thème clair : fond default/hover/pressed
    passe de comete-blue `950/900/800` à `700/800/900` (bleu de marque plus vif
    qui fonce à l'interaction ; blanc sur le fond par défaut = 5.34:1, AA).
  - Tokens `selected` / `focused` repointés de la palette `blue` vers `comete.blue`
    au même step (clair + sombre) : `--border-focused`, `--border-selected`,
    `--background-focused-default`, `--text-selected`, `--icon-selected`,
    `--border-selected-inverted`, `--border-focus-inverted`.

### Ajouté

- **`Page.Toolbar`** : nouveau slot `filters` (optionnel, non-breaking) — le
  déclencheur du panneau de filtres (typiquement un unique bouton « Filtres »
  ouvrant un popover) rendu sur la ligne de la toolbar, **entre la recherche et
  `start`**, pour que recherche + filtres + vues + actions tiennent sur une
  seule ligne. Largeur de contenu, jamais comprimé.
- **`ListItemButton`** : nouvelle prop `isFlush` (défaut `false`) qui annule le
  padding **horizontal** de l'item (le vertical / la cible tactile de 44 px est
  conservé). À utiliser quand un conteneur parent définit déjà le retrait
  horizontal, pour un unique bord d'alignement.
- **`ListHead`** : nouvelle prop `isFlush` (défaut `false`) qui annule le padding
  **horizontal** du sous-titre de section (le vertical est conservé), pour
  l'aligner sur des items eux-mêmes mis à plat (`ListItemButton isFlush`).
- **Drawer — mode non modal** : nouvelle prop `isModal` (`true` par défaut,
  non-breaking). En `isModal={false}`, le Drawer devient un **panneau persistant
  rendu dans le flux** — sans voile ni piège à focus, sans fermeture au clic
  extérieur / Échap, et sans voler le focus à l'ouverture. Réservé aux
  placements `left` / `right`.

## [1.0.0-alpha.154] - 2026-09-07

### Corrigé

- **Typographie** : le token `--font-family-code` passe de `SF Mono` (exclusif
  Apple, sans fallback → texte non-monospace hors macOS) à une **pile monospace
  système** cross-platform : `ui-monospace, SFMono-Regular, "SF Mono", Menlo,
Consolas, "Liberation Mono", monospace` (via `@aexae/comete-design-tokens@0.13.1`).
  Le rôle « code » rend désormais en monospace sur toutes les plateformes.

## [1.0.0-alpha.153] - 2026-09-03

### Ajouté

- **Icônes** : nouvelle icône `AdminPanelSettings` via `<Icon icon="AdminPanelSettings" />`
  (bump `@aexae/comete-icons` → `0.7.2`).

## [1.0.0-alpha.152] - 2026-09-03

### Ajouté

- **Icônes** : nouvelle icône `HourlyRate` disponible via `<Icon icon="HourlyRate" />`
  (bump `@aexae/comete-icons` → `0.7.1`). Son accent duotone rouge est mappé sur
  `--icon-critical`.

## [1.0.0-alpha.151] - 2026-09-03

### Ajouté

- **Icônes** : 3 nouvelles icônes disponibles via `<Icon icon="…" />` —
  `SubcontractorFilter`, `Revenue`, `FinanceMode`. Bump de la dépendance
  `@aexae/comete-icons` → `^0.7.0` (peer). Elles apparaissent automatiquement
  dans l'explorateur d'icônes de Storybook (liste dynamique).

## [1.0.0-alpha.150] - 2026-08-17

### Changements cassants (BREAKING)

- **Migration de scope `@naxit/*` → `@aexae/*`** : les dépendances d'icônes,
  logos et illustrations sont désormais publiées sous le scope de l'organisation
  `@aexae` (alignement avec `@aexae/comete-design-tokens` et
  `@aexae/comete-design-system`). Les `peerDependencies` du DS passent de
  `@naxit/comete-icons` / `@naxit/comete-illustrations` à
  `@aexae/comete-icons` (>=0.6.1) / `@aexae/comete-illustrations`
  (>=0.1.0-alpha.4). **Action requise côté consommateur** : installer les
  paquets `@aexae/*` correspondants (les `@naxit/*` ne sont plus utilisés). Plus
  aucune référence à `naxit` dans le code, les commentaires, la documentation ni
  la configuration.

## [1.0.0-alpha.149] - 2026-08-12

### Corrigé

- **Build / dist — feuilles livrées en `*.css` plein, plus en `*.module.css`
  (critique)** : le build émettait les feuilles sous leur nom source
  `X.module.css`, avec les classes déjà scopées (`X-module__local`) figées dans le
  JS. Or les bundlers des consommateurs (Vite, webpack `css-loader modules.auto`)
  appliquent la transformation CSS Modules à **tout** fichier `*.module.css`, y
  compris dans `node_modules` : ils **re-scopaient** `.X-module__local` en
  `._X-module__local_hash`, si bien que la feuille ne ciblait plus les classes
  posées dans le DOM → composants non stylés chez Vite/webpack (alors que le paquet
  paraissait sain avec un bundler sans CSS Modules par extension, ex. esbuild).
  Le build « aplatit » désormais les feuilles en `*.css` (script
  `scripts/plainify-css.mjs`) et réécrit l'import side-effect injecté ; ces
  feuilles sont de fait globales et ne sont plus re-traitées par personne. Garde
  ajoutée dans `scripts/smoke-dist.mjs` : échec si un `*.module.css` est livré.

## [1.0.0-alpha.148] - 2026-08-12

### Corrigé

- **Build / dist — paquet non stylé (critique)** : chaque composant importe son
  module CSS, mais l'ancien build (tsup) compilait ces `*.module.css` en objets
  vides (`{}`) → tous les composants posaient des classes `undefined`, aucun style
  n'était appliqué chez les consommateurs (l'`index.css` était valide mais ne ciblait
  rien). Le build passe sur **Vite (library mode)** pour le JS + CSS Modules (même
  pipeline que les tests/Storybook), avec **`tsup --dts-only`** pour les `.d.ts`
  bundlés. Garde de non-régression ajoutée : `scripts/smoke-dist.mjs` (lancé par
  `pnpm build`) + `publint` en CI.

### Ajouté

- **Table — lignes interactives accessibles** : `TableRow` accepte `href`
  (navigation) ou `onPress` (action, p. ex. ouvrir un panneau). L'élément
  focusable réel est un vrai `<a href>` / `<button>` rendu **dans la cellule
  primaire** (première `TableCell`, ou celle marquée `isRowAnchor`), jamais sur
  le `<tr>` : l'affordance devient atteignable au clavier et annoncée par les
  lecteurs d'écran, la sémantique de table est préservée. Le clic sur le reste
  de la ligne est un confort souris qui délègue à cet élément (et ignore les
  interactifs internes : checkbox de sélection, boutons d'action). Nouveau
  `isRowAnchor` sur `TableCell` pour désigner la cellule primaire.

- **Table** : nouveaux états et API absorbant des patterns jusqu'ici story-only :
  - `TableBody isNoResults` (+ `noResultsTitle`/`noResultsDescription`/
    `noResultsAction`/`noResultsState`) — état « aucun résultat » (recherche/
    filtre sans correspondance), distinct de `isEmpty` (aucune donnée). Nouveau
    `kind: "noResults"` sur l'état de données interne.
  - `Table.SelectionBar` (export `TableSelectionBar`) — barre contextuelle
    « N lignes sélectionnées » + actions groupées (`count`, `onClear`,
    `children`, `label`), masquée quand `count` vaut 0, compteur annoncé
    (`aria-live`).
  - `Table` : props `stickyHeader` (en-tête collant) et `maxHeight` (conteneur
    de défilement borné) — remplacent le wrapper + styles inline de la story.
  - `TableHeaderCell isActionColumn` — nom accessible masqué (« Actions ») pour
    la colonne d'actions, au lieu d'un placeholder vide (`&nbsp;`) inaccessible.
  - `hideBelow` (`"sm" | "md" | "lg"`) sur `TableHeaderCell` ET `TableCell` —
    colonnes responsives par **container queries** (largeur du container, pas
    du viewport) : dégradation desktop → tablette. À poser sur l'en-tête ET
    chaque cellule de la même colonne ; jamais sur la sélection ni les actions.
    Activé par la prop **`responsive`** sur `Table` (opt-in — établit le query
    container ; sans elle, aucun wrapper ni impact de mise en page). Type
    `TableHideBelow` exporté.
- **List** : prop `gap` (`"100" | "150" | "200"`) — espacement vertical entre
  items (`row-gap`), pour une séparation « sans filet » (sans dividers).
  Orthogonale à `isDense` (qui agit sur le padding interne). Type `ListGap`
  exporté.
- **`useTableSelection`** — hook de sélection de lignes pour `Table` (contrôlé
  ou non) : gère l'ensemble des clés sélectionnées, le toggle par ligne, le
  « tout sélectionner » à **périmètre page courante** et l'état **indeterminate**.
  Fournit des prop-getters `getSelectAllProps()` / `getRowCheckboxProps(key, label?)`
  à étaler sur les `Checkbox` d'en-tête et de ligne, plus `getRowClickProps(key)`
  pour rendre **toute la ligne** cliquable (amélioration pointeur ; ignore les
  clics sur la case pour éviter le double toggle). Supprime le boilerplate
  d'état que chaque consommateur réécrivait ; la sélection composable existante
  (`TableRow isSelected` + `Checkbox` + `Table.SelectionBar`) est inchangée.
  Types `UseTableSelectionOptions` / `UseTableSelectionResult` exportés
  (via `@aexae/comete-design-system` et `@aexae/comete-design-system/hooks`).
- **`BREAKPOINTS`** — source unique des breakpoints responsives du DS
  (`sm: 600`, `md: 900`, `lg: 1200`), exportée depuis
  `@aexae/comete-design-system` (+ type `Breakpoint`). `Grid` (media queries
  viewport) et `Table` (`hideBelow`, container queries) reflètent désormais ces
  valeurs ; une garde de test (`breakpoints.test.ts`) empêche toute dérive entre
  les constantes et le CSS.
- **Tag** : types `TagStatusColor` (`neutral` | `information` | `warning` |
  `success` | `critical`) et `TagCategoryColor` (`comete` + les cinq `accent*`)
  exportés. `TagColor` reste leur union — **non cassant**, tout code existant
  compile à l'identique. Le découpage rend la doctrine de l'ADR 0002 visible à
  l'autocomplétion et permet de typer un mapping statut → couleur de façon que
  le compilateur interdise d'y glisser une couleur catégorielle.

### Déprécié

- **`TableRow onClick`** : déprécié au profit de `href` / `onPress`. Posé sur le
  `<tr>`, il ne crée ni rôle, ni ordre de tabulation, ni gestion clavier — la
  ligne cliquable reste invisible au clavier et aux lecteurs d'écran. Toujours
  fonctionnel (avec un `console.warn` en développement) ; ignoré si
  `href`/`onPress` est fourni.

### Modifié

- **Table** : les flèches de tri des en-têtes triables ne s'affichent plus qu'au
  **survol** (et au focus clavier) ; la colonne actuellement triée garde sa
  flèche visible.
- **Table** (`hideBelow`) : seuils de masquage des colonnes **alignés sur la
  source unique `BREAKPOINTS`** — `sm 480→600`, `md 768→900`, `lg 1024→1200`.
  Cohérence avec les breakpoints de `Grid` (600/1200) ; l'API (`"sm"|"md"|"lg"`)
  est inchangée, seuls les seuils (largeur de container) bougent.
- **`ListItemTrailing`** : calé en **haut** de l'item (`align-self: flex-start`)
  au lieu d'être centré — reste en regard de la 1re ligne du titre quand
  celui-ci passe à 2 lignes (`ListItemText lineClamp`). Sans effet sur les items
  d'une seule ligne (la hauteur y égale la ligne d'état réservée). Démontré dans
  la recette `Table → List`, où les titres d'incident (longs) passent en
  `lineClamp={2}`.

### Documentation

- **ADR 0002 — sémantique des couleurs de statut**
  (`docs/adr/0002-semantique-couleurs-statut.md`), de portée **DS entière**
  (`Tag`, `Badge`, `IconTile`, `SectionMessage`, `Banner`, `Snackbar`,
  `ProgressBar`, `Text`, `Icon`) : acte l'axe unique des cinq
  sens — `neutral` (pas commencé, archivé), `information` (étape en cours),
  `warning` (action ou décision attendue), `success` (**l'état souhaité est
  atteint**), `critical` (échec ou refus). Distingue les **deux lectures** de
  cet axe : _progression_ (l'état souhaité est l'arrivée → l'étape courante est
  `information`) et _cycle de vie_ (l'état souhaité est le régime nominal →
  `Actif` est `success`). Pose le critère `critical` / `warning` : `critical` =
  ça a raté ou ça a été refusé ; `warning` = quelqu'un doit décider, ce qui
  inclut les interruptions réversibles. Acte l'exclusion des couleurs
  catégorielles (`comete`, `accent*`) du vocabulaire de statut et quatre règles
  d'usage (une couleur = un sens ; un tag = une dimension ; le libellé porte le
  sens ; `subtle` par défaut). Écrit explicitement le **hors périmètre** : la
  liste des statuts métier et leur mapping ne vivent pas dans le DS mais dans
  une couche produit versionnée séparément.
  L'ADR recense les composants concernés et laisse **trois écarts
  explicitement non tranchés** : `Banner.appearance = "announcement"`,
  `Snackbar.appearance = "discovery"` et le mode `auto` de `ProgressBar`, qui
  code sa propre sémantique (`critical ≤ 20`, `warning 21–99`, `success 100`).
- **Story `Foundation/Statut`** — page de référence de l'axe : les cinq sens,
  progression vs cycle de vie, un axe / plusieurs composants, statut vs
  catégorisation, l'illustration « un tag = une dimension », et les règles
  d'apparence. Vocabulaire strictement générique (le DS ignore le domaine).
  `Foundation/Couleur` y renvoie.
- **Stories Table** : les deux mappings statut → couleur sont fusionnés en une
  **map de démonstration unique** `DEMO_STATUS_COLOR`, explicitement marquée
  **non normative**, typée `TagStatusColor` et réalignée sur l'axe de l'ADR 0002
  (« En cours » passe de `success` à `information`, « Terminée » de `neutral` à
  `success`). La guideline Table qui énonçait un mapping concurrent en
  vocabulaire métier renvoie désormais à l'ADR.
- **Story de référence Table** « Recette — Table ↔ cartes » : mêmes données
  rendues en `Table` ou en grille de `Card` (titre + métadonnées + `Tag` de
  statut), bascule via un `ToggleButtonGroup` (liste / grille) dans le header du
  `Table.View`. La guideline précise que la bascule est une option par écran,
  jamais le repli téléphone par défaut (qui reste la liste compacte).
- **Recette `Table → List`** : recâblée sur le slot `ListItemTrailing` du DS
  (avatar + heure au-dessus du statut, ligne d'état réservée portée par le
  composant). La recette ne porte **plus aucune classe CSS locale** et
  `storybook/stories/Table.stories.module.css` est supprimé — la mécanique vit
  désormais dans `List`, conformément à `CONTRIBUTING.md`.
- Ajout de `CONTRIBUTING.md` — règle « une story peut détenir de l'état, jamais
  de la mécanique » (les API manquantes repérées en story s'absorbent dans le
  composant avant merge).
- **Guidelines List** : l'anti-pattern « trop d'informations dans le trailing »
  (trois métriques entassées à droite) rejoint le `dontExample` des guidelines,
  avec la règle en face — une seule information dans le trailing, les métriques
  secondaires vont au desktop ou à la fiche. La story autonome
  « Agents — 3 métriques (à éviter) » est supprimée (elle faisait doublon avec la
  démonstration guidelines).

## [1.0.0-alpha.147] - 2026-08-04

### Corrigé

- **BottomNav** : le FAB central (`BottomNav.Action`) est désormais **parfaitement
  centré** — `.nav` passe en `box-sizing: border-box` (il débordait de 8px de son
  conteneur, décalant la barre). Les libellés d'items utilisent toute la largeur de
  la cellule (retrait du padding horizontal) → plus de troncature des libellés
  courants (ex. « Main courante »).

## [1.0.0-alpha.146] - 2026-07-30

### Changements cassants (BREAKING)

- **Page.Header** : composant **supprimé** (était `@deprecated`). C'était un
  sous-ensemble strict de `Page.Bar` (titre + `leading` + `trailing`), sans les
  variantes responsive ni l'intégration des actions globales du layout. Migration :
  remplacer `<Page.Header title leading trailing />` par `<Page.Bar title leading
trailing />` ; pour un en-tête sans le trio d'actions globales, poser
  `globalActions={null}` sur la `Page`.

### Ajouté

- **Skeleton** : prop `decorative` — masque le skeleton aux lecteurs d'écran
  (`aria-hidden`, aucune région live), pour regrouper plusieurs skeletons sous une
  **seule** région d'état parente.
- **SideNav** et **BottomNav** : prop `aria-label` sur le repère `<nav>`
  (défaut « Navigation principale ») — indispensable quand plusieurs `nav`
  coexistent.

### Modifié

- **Card** : l'apparence `subtle` n'a plus d'ombre **au repos** (l'élévation
  n'apparaît qu'au hover/press pour les cartes actionnables). `bold` inchangé.
- **SideNav** : `SideNav.Trigger` expose `aria-expanded` ; `SideNav.Skeleton`
  n'émet plus qu'**une seule** région `role="status"` (au lieu d'une par
  placeholder) ; valeurs de contexte mémoïsées (moins de re-renders au survol).
- **BottomNav** : la `BottomNav.Action` centrale est réordonnée au centre du flux
  DOM (ordre de lecture = position visuelle).
- **Page** : valeur de contexte mémoïsée ; nettoyage de CSS/props/commentaires
  morts (reliquats de TopNav / Page.Header) dans Page, SideNav, BottomNav.

## [1.0.0-alpha.145] - 2026-07-30

### Changements cassants (BREAKING)

- **TopNav** : composant **supprimé** (relicat d'avant `Page.Bar`). Il faisait
  doublon avec `Page.Bar`, la barre de page unifiée qui remplace l'ancien duo
  TopNav + Page.Header. Migration : utiliser `Page.Bar` (titre + `leading` pour
  l'affordance de navigation + actions globales via `Page globalActions`).

### Ajouté

- **FilterChip** / **FilterChipRow** : nouvel organisme de **filtres rapides**
  (chips façon listing). Une chip = une facette : inactive (`outlined` +
  chevron), 1 valeur (`contained` + « Label : Valeur » via `valueLabel`), ≥ 2
  valeurs (`contained` + compteur) ; croix de retrait (cible clavier distincte).
  Le corps ouvre un panneau — **popover desktop** (application instantanée) ou
  **bottom sheet** mobile `size="auto"` (différée) selon `applyMode` (auto ou
  forcé). `FilterChipRow` compose la rangée : chips épinglées + chips
  **temporaires** (facettes actives non épinglées) + bouton « Filtres » à badge
  total ouvrant le panneau complet — invariant : jamais de filtre actif caché.
  État contrôlé côté consommateur. Complète le Drawer de filtres, ne le
  remplace pas.
- **Page** : prop `globalActions` — le layout porte lui-même les actions
  globales (notifications, réglages, avatar) et les injecte dans le `trailing`
  de chaque `Page.Bar` via contexte. Omise = trio de démo par défaut (+ `warn`
  en dev) ; `null` = aucune ; `ReactNode` = actions de l'app.
- **Button** : prop `collapseLabel` — réduit le bouton en **icône seule** (label
  masqué, `aria-label` requis) sous ~768px du conteneur ancêtre (`@container`),
  pour des toolbars responsives.
- **SideNav** : sous-composant `SideNav.FooterBrand` — enveloppe le logo de
  marque du footer avec un traitement discret (opacité réduite qui remonte au
  survol, taille bornée), en laissant `SideNav.Footer` neutre (pas d'opacité
  globale sur du contenu générique).
- **Button** : prop `shape` (`"round"` (défaut) | `"square"`) — contrôle la forme
  du rendu **icône seule** (icon-only ou `collapseLabel` réduit). `square`
  reprend les coins arrondis standard de la densité, pour aligner un bouton
  icône seule sur les boutons à label adjacents (ex. dans une toolbar).
- **Page.Toolbar** : slot dédié `search` (en plus de `start` / `end`) — le
  champ de recherche est traité à part par le layout et borné 160–240px : il se
  comprime jusqu'à 160px (placeholder préservé) quand la place manque, sans
  jamais tronquer ni descendre sur une seconde rangée. Optionnel,
  rétrocompatible (sans lui, comportement inchangé).
- **Card** : prop `isLoading` — remplace le contenu (`children`) par des
  squelettes ; carte marquée `aria-busy`, ni actionnable ni draggable pendant le
  chargement. `children` devient optionnel.

### Modifié

- **Page.Toolbar** : la barre reste sur **une seule ligne** à toutes les
  largeurs. Sous 768px (container `page`), les boutons `collapseLabel` passent
  en icône seule et la recherche se comprime jusqu'à son plancher — les actions
  ne passent plus jamais sur une seconde rangée.
- **Stories Page** : une seule story « Full page (responsive) » pilotée par
  l'addon Viewport (au lieu de cadres device en iframes) ; toolbar alignée sur
  la maquette Figma (recherche « Rechercher », Filtres/⋯ en icône seule
  `square`, primaire `comete` réductible en « + », Exporter masqué sous compact).
- **SideNav** : le _peek_ (survol du Trigger en mode replié) s'affiche désormais
  en **overlay glissant** par-dessus le contenu (translateX + ombre légère) au
  lieu de pousser la mise en page — le contenu principal ne bouge plus. Il reste
  ouvert tant que le pointeur/focus sont sur le Trigger ou la nav.
- **SideNav** : corps interne **scrollable** (header et footer épinglés) ; la
  scrollbar n'apparaît qu'au survol de la nav (gouttière réservée → aucun
  décalage des items) et un indicateur de débordement discret signale le
  contenu masqué.
- **SideNav** : la hauteur du logo dans `SideNav.Header` est bornée (~40px, +
  largeur) quel que soit le ReactNode fourni.

## [1.0.0-alpha.144] - 2026-07-28

### Modifié

- **Button** (icon-only) : un bouton sans label (icône seule) est désormais
  **circulaire** (`--radius-round`) et **parfaitement carré** (largeur = hauteur) à
  toutes les densités — 24×24 (compact), 32×32 (default), 48×48 (touch), `inline`
  couvert aussi. `padding: 0` + `min-width` égal au `min-height` de la densité.

### Ajouté

- **États de données natifs** (chargement / vide / erreur) intégrés directement
  aux composants de collection : `Table` (via `TableBody` : `isLoading`,
  `skeletonRows`, `isEmpty`, `error`, `onRetry`, `columnCount`, slots
  `emptyState`/`errorState`), `List` (mêmes props + `skeletonItems`) et
  `Page.Body` (`isLoading`/`isEmpty`/`error`/`onRetry`). Le consommateur n'a plus
  à composer ces états à la main ; rendu unifié via `InformativeState` +
  illustrations `Empty` / `ConnexionError`.
- **SideNav** : sous-composants `SideNav.Skeleton` (+ `SideNav.ItemSkeleton`) pour
  l'état de chargement et `SideNav.Empty` pour l'état vide de la navigation.
- **BottomNav.Action** : nouveau bouton d'action central (FAB encoché) pour la
  `BottomNav`. La barre réserve automatiquement l'emplacement central lorsqu'une
  `BottomNav.Action` est présente. Règle de composition : exactement 2 items de
  chaque côté (2 + Action + 2). Un avertissement est émis en développement
  au-delà de 5 items de navigation (l'Action ne compte pas).
- **Drawer** : `size="auto"` (dimension ajustée au contenu) et fermeture par
  **glissement du handle** (`swipeable`, tous placements, seuil 40px).

## [1.0.0-alpha.143] - 2026-07-28

### Ajouté

- **BrandProvider** (multi-tenant) : nouveau provider qui applique la **charte
  couleur d'un client** au runtime à partir d'une seule couleur HEX. Il génère toute
  la famille de tokens `brand-*` (rampe OKLCH à luminosité normalisée par rôle, clair
  - sombre) et l'injecte, scopée à `[data-brand="<name>"]` ou à `:root`. Les éléments
    interactifs (`comete-*`) ne sont pas affectés (École A). Exporté depuis
    `@aexae/comete-design-system/providers`.
- Utilitaires de theming exportés : `generateBrandTheme(seed)` et
  `brandThemeToCss(seed, { scope })` (fonctions pures, sans dépendance externe).
- Documentation : ADR `docs/adr/0001-theming-couleur-multi-tenant.md` et page
  Storybook **Foundation/Couleur** (philosophie comète/brand/École A + démo live).

## [1.0.0-alpha.142] - 2026-07-28

### Changements cassants (BREAKING)

- **Couleur — séparation `comete` / `brand`** : la famille de tokens `brand-*`
  (bleu Comète) est renommée **`comete-*`** — couleur fixe, propriété du DS, jamais
  surchargée par le client (elle porte les éléments interactifs et l'identité Comète).
  Le nom **`brand-*`** désigne désormais la **charte couleur du client** (surchargeable
  au runtime, défaut = bleu Comète). Requiert
  `@aexae/comete-design-tokens@^0.13.0` (famille `comete-*` ajoutée, famille `client-*`
  supprimée).
- **Button**, **Tag**, **ProgressBar** : la valeur `brand` de `color` / `appearance`
  devient `comete`.
- **Card** : `color="brand"` (ancien bleu Comète) devient `color="comete"` ; l'ancienne
  `color="client"` devient `color="brand"` (charte client).
- **Page** : suppression de la prop `breadcrumbs` de `Page.Header`. Les breadcrumbs
  ne font plus partie du gabarit de page (alignement avec `Page.Bar`, qui n'en
  proposait déjà pas). Les consommateurs qui affichaient un fil d'Ariane doivent
  désormais le composer eux-mêmes dans le contenu de la page (`Page.Body`) ou en
  amont du `Page.Header`.

### Ajouté

- **Bleed**, **IconTile**, **Text** : nouvelle variante de couleur `brand` (charte
  client), en complément de `comete` (bleu Comète fixe).

### Modifié

- **Calendar** : la sélection (dates, plages, créneaux horaires) utilise désormais la
  couleur fixe `comete-*` au lieu de `client-*` — les éléments interactifs ne suivent
  pas la charte client.
- **BottomNav** : l'état sélectionné d'un `BottomNavItem` ne repose plus sur un
  fond ; seuls la couleur du texte et celle de l'icône changent.

## [1.0.0-alpha.141] - 2026-07-15

### Modifié

- **Accordion** : le trigger et le contenu ont désormais un fond plein subtil
  (`--background-neutral-subtlest-default`) et un padding vertical harmonisé
  (`--space100`). Le feedback hover/pressed du trigger est conservé.
- **Tag** : interlignage resserré (`--line-height-ui-xxs` → `--line-height-ui-xxxs`).

## [1.0.0-alpha.140] - 2026-07-10

### Corrigé

- **Switch** : conformité Figma des états _unchecked_ (off). Le rail est désormais
  neutre (gris) pour **toutes** les apparences en off (fin des teintes
  `success/warning/critical-subtlest`) ; la couleur d'apparence n'apparaît qu'en
  checked / indéterminé. Pour `warning` / `critical` en off, le pouce devient un
  cercle plein coloré (`--background-warning-bold-default` / `--background-critical-bold-default`)
  avec un glyphe contrasté (`--icon-bold` / `--icon-inverted`).

## [1.0.0-alpha.139] - 2026-07-10

### Corrigé

- **Switch** : conformité Figma. Le label est désormais rendu à gauche et
  l'interrupteur à droite (label en `flex: 1`), au lieu de l'ordre inverse.
- **Switch** : les glyphes du pouce sont désormais fidèles au design — coche pour
  `success` (cochée), point d'exclamation nu pour `warning` / `critical` (au lieu
  de l'icône triangle « Warning »). Rendus en SVG inline (le « ! » nu n'existe pas
  dans `@aexae/comete-icons`), colorés via `--icon-success` / `--icon-warning` /
  `--icon-critical`.

## [1.0.0-alpha.138] - 2026-07-10

### Corrigé

- **Table** : le composant composé expose désormais un type nommable `TableComponent`
  (au lieu du type inféré `typeof TableRoot`, non exportable). Corrige l'erreur TS4023
  (« name 'TableRoot' … cannot be named ») qui remontait dans les stories et les apps
  consommatrices dès qu'elles référençaient `typeof Table`.

## [1.0.0-alpha.137] - 2026-07-10

### Changements cassants (BREAKING)

- **Hero** et **Heading** : la couleur `color="inverse"` devient `color="inverted"`,
  pour s'aligner sur la nomenclature de `Text` (`color="inverted"`) et sur le token
  sous-jacent `--text-inverted`.

### Ajouté

- **Hero** et **Heading** : nouvelles props `align` (`start` | `center` | `end`),
  `italic` (booléen) et `maxLines` (troncature multi-lignes avec ellipsis),
  alignées sur l'API de `Text`.

## [1.0.0-alpha.136] - 2026-06-25

### Changements cassants (BREAKING)

- **Badge** : l'apparence `primary` devient `information` et `primary-inverted` devient
  `information-inverted`, pour s'aligner sur les tokens réellement utilisés
  (`--background-information-*`) et sur les autres statuts (`success`, `warning`, `critical`).
- **ProgressIndicator** : l'apparence `primary` devient `neutral`, et son point sélectionné
  utilise désormais le token `--background-neutral-bold-default` (au lieu de la couleur brand).
- **CalendarCell** : `size="sm" | "lg"` devient `size="small" | "large"` pour s'aligner
  sur l'échelle de tailles du reste du design system.

### Ajouté

- **Banner** : nouveaux statuts `success` (vert) et `information` (bleu), en complément de
  `warning` / `critical` / `announcement`.
- Directive `"use client"` injectée dans tous les modules du bundle (compatibilité
  Next.js App Router / React Server Components).

### Corrigé

- **Banner** : l'icône est désormais résolue selon le statut (`warning` → Warning,
  `critical` → Report, `success` → CheckCircle, `information` → Info,
  `announcement` → Campaign) au lieu d'afficher systématiquement l'icône `Warning`.
- **Page** : exemple JSDoc corrigé (`Button` utilise `appearance` + `color`, pas `appearance="primary"`).
- **Calendar** : la largeur des cellules de date est désormais constante dans tous les états
  (default / hover / sélection / plage) — plus de saut de largeur lors de la prévisualisation
  d'une plage au survol.
- `package.json` : `sideEffects` passe de `false` à `["**/*.css"]` pour éviter que les
  bundlers (webpack) n'éliminent les imports CSS des composants.
- Documentation : README (licence AGPL-3.0-only, exemples Button à jour), `SECURITY.md`
  (politique réelle au lieu du template GitHub).

### Supprimé

- Dossiers de composants vides et non implémentés `MonthRangePicker` et `YearRangePicker`.
