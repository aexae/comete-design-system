# TODO

## Icônes : audit du fichier Comète Icons et de ❖ Icon (2026-12-19)

Rapport complet dans la conversation du 2026-12-19. Points à traiter :

- [ ] **Variante d’icône inaccessible depuis ❖ Icon** : l’instance imbriquée n’est pas exposée
      (`isExposedInstance` faux). Après un swap, `variant` et `spacing` ne se règlent qu’en entrant
      dans le calque. L’exposer.
- [ ] **❖ Icon small (16 px) pose `spacing=default`** mis à l’échelle, soit un glyphe d’environ
      13 px. Le dessin 16 px (`spacing=none`) n’est utilisé nulle part sur la page. Même écart dans le
      code : `size={16}` garde `spacing="default"` par défaut.
- [ ] **Taille par défaut** : 16 px dans Figma, 24 px dans le code.
- [ ] **Couleur absente de ❖ Icon** : le code a `color` (≈15 valeurs), Figma passe par une
      surcharge du remplissage du calque `Vector`, perdue sur les icônes à plusieurs calques.
- [ ] **Dessins 16 px non calés sur la grille** : `spacing=none` est le 24 px réduit (traits de
      1,556 px pour Add), pas un dessin pixel-perfect. 567 calques à des positions fractionnaires.
- [ ] **Variantes en double** : sur 421 icônes exportées, 160 ont `filled` identique à `outlined`,
      105 ont les trois variantes de même forme, 129 `duotone` n’ont qu’une couleur.
- [ ] **Couleur duotone figée par icône** (ex. Add en `--icon-success`) : la prop `color` ne
      change que la couleur principale. Envisager une seconde couleur pilotable ou une opacité.
- [ ] **Pipeline couleur par valeur hex** (`DUOTONE_COLOR_TO_TOKEN`) : les variables Figma sont
      perdues à l’export SVG puis retrouvées par la couleur. Fragile si une valeur change ou si deux
      tokens partagent un hex. Lire les variables liées par l’API à la place.
- [ ] **Tags** : 644 tags distincts pour 450 icônes, la plupart utilisés une fois. `&amp;` encodé
      dans « Visibility &amp; access » (17 icônes).
- [ ] **Géométrie** : 70 vecteurs pivotés dans 13 icônes (ChevronRight, KeyboardArrow*…), 5 variantes
      qui débordent de leur cadre (InvoiceStatusCheck, BillPackages, KeyboardDoubleArrowLeft 16 px).
- [ ] **Poids du code** : `iconRegistry` importe les ≈450 icônes et chaque module embarque ses six
      dessins. `<Icon icon="…">` charge toute la bibliothèque (dist 2,2 Mo). À traiter avant une
      consommation réelle (import par icône ou chargement par nom).
- [ ] **Page ❖ Icon** : description au format d’avant le 13/12, sans mots-clés, frame Guidance vide,
      pas de tailles liées à des variables.

## Card : audit du 2026-12-18, suites (alpha.286, tokens 0.100.0)

Incohérences et faiblesses de l'audit traitées en alpha.286 (voir CHANGELOG et DECISIONS). Restes :

- [ ] **`bold brand` survolée et pressée en sombre** : 4,03:1 puis 2,96:1 sous le texte blanc. Les
      fonds restent sur `background.brand.bold.*`, pilotés par le BrandProvider. À corriger dans les
      sémantiques ou dans le BrandProvider (TODO des tokens).
- [ ] **Sémantiques sous 3:1 en clair** : `border.warning.bold`, `border.accent.turquoise.bold`,
      `border.selected.default`. Contournés pour Card, encore utilisés par Tag, Bleed, Button
      outlined, DropIndicator, Menu, Select, Tabs.
- [ ] **Button `contained` en sombre** : même défaut que les cartes `bold` avant correction (fond
      survolé plus clair sous un libellé blanc). Non traité, hors Card.
- [ ] **Texte secondaire sur une carte `subtle` pressée** : sous 4,5:1 pour plusieurs couleurs (16
      paires dans la baseline de contraste des tokens).
- [ ] **Sur une carte `bold`** : seuls les textes, icônes et bordures neutres et les liens `comete`
      sont redirigés. Un texte ou une icône de statut, un Button `outlined`, `subtle` ou `link`
      gardent leur couleur et peuvent manquer de contraste. Règle écrite dans les guidelines, non
      vérifiée par le code. Une vraie portée « sur fond coloré » (comme `Theme`) reste à concevoir.
- [ ] **Texte non sélectionnable à la souris dans une carte actionnable** : le contenu laisse passer
      le pointeur jusqu'au lien ou au bouton. Propre au motif du lien étendu, comme dans le DSFR et
      Primer.
- [ ] **Carte désactivée** : les contrôles internes restent atteignables par Tab (motif
      `aria-disabled`). Leur anneau de focus s'affiche alors sur une carte estompée.
- [ ] **Indicateur de sélection posé sur le contenu** : il occupe le coin haut de la carte sans
      réserver de place. Un contenu qui remplit ce coin (image, Tag) doit le libérer ou passer
      `selectionIndicator="none"`. À revoir avec l'anatomie de la carte (limitations de l'audit).
- [ ] **Bouton radio des cartes** : il reprend les tokens `checkbox.*` en forme ronde avec une coche,
      Radio n'ayant pas encore sa famille de tokens. À réaligner quand Radio sera refondu.
- [ ] **Contour de sélection d'une carte `bold` en clair** : blanc, donc visible seulement sur le
      fond de la carte, pas sur une page blanche. La case du coin porte l'état.
- [ ] **Largeurs du squelette par défaut** (55 % et 80 %) : proportions écrites dans le composant,
      sans token possible.
- [ ] **Carte en chargement sans largeur propre** (signalé par Axel le 2026-12-19, story Loading
      réduite à une bande) : le squelette par défaut se dimensionne en pourcentage, donc une carte
      `isLoading` posée dans un conteneur qui épouse son contenu (flex, inline, centré) se réduit à
      ses marges. La story fixe maintenant une largeur. Le composant reste fragile : lui donner une
      largeur minimale demande un token (`card.skeleton.size.min-width` par exemple), à valider.
- [ ] **`ButtonColor` en kebab-case** (`accent-purple`…) : déprécié, encore accepté. À retirer une
      fois les applications migrées. Les classes CSS de Button gardent l'écriture kebab.
- [ ] **Navigateurs** : rendu vérifié dans Chromium (captures claires et sombres, tests de stories).
      WebKit et Firefox non vérifiés à l'écran pour l'action superposée et `:is()` sur le contenu.
- [ ] **Limitations face au marché** (anatomie, `padding`, densité, `isSelected` seul, carte
      déplaçable et cliquable, props restantes, `ref`, `as`, tailles) : non traitées, prochaine étape.
- [ ] **Figma `❖ Card`, restes après le report du 2026-12-19** (surface de `outlined`, contour de
      `subtle`, contour de sélection sur `bold`, 17 variables créées, 145 variables `card` conformes
      au JSON) :
  - l'indicateur de sélection n'existe que sur l'état `selected` (case cochée). Pas de variante
    « sélectionnable non cochée » ni de bouton radio pour le choix unique.
  - les variables `card/elevation/outlined/hovered` et `pressed` sont dépréciées par leur
    description, sans préfixe `DEPRECATED-` dans leur nom. Plus aucune variante ne les lie.
  - en-tête de la page et frame Guidance non relus après le changement de description.
- [ ] **Indicateur de sélection sur une carte `bold` bleue** (`comete`, `brand`, `information`) :
      la case cochée, bleue, se détache peu du fond, en code comme dans Figma. Le contour de
      sélection reste le signal principal sur ces cartes. À revoir avec la refonte de Radio.

## ❖ Card : stickers refaits dans Figma (2026-12-18)

Six exemples (indicateur, profil, offre tarifaire, vacation, demande à traiter, document) remplacent
les trois cartes génériques de la frame `Stickers` (`5467:21237`). Restes :

- **Aucun bouton lisible sur une carte `bold` dans les deux thèmes** : `❖ Button` `color=inverted`
  (contained comme outlined) suit le thème de la page alors que la carte `bold brand` reste bleue.
  En sombre, le libellé devient sombre sur fond bleu. L'exemple « Offre tarifaire » utilise
  `contained` `default` faute de mieux. À arbitrer : variante de bouton « sur surface sombre », ou
  règle écrite pour les actions posées sur une carte `bold`. À vérifier aussi dans le code.
- **Stories absentes** : les six exemples n'existent que dans Figma. `Card.stories.tsx` garde ses
  exemples génériques, à aligner pour que Storybook et Figma montrent les mêmes cas.
- **`❖ ProgressBar` par pas de 10** : l'exemple « Indicateur » affiche 80 %, une valeur comme 78 %
  n'est pas représentable.
- **`❖ AvatarGroup` au contenu figé** : nombre d'avatars et compteur « +3 » non réglables depuis
  l'instance, l'exemple « Vacation » ne peut pas montrer exactement trois agents.
- **Variantes `media` et `form`** de `_Slot content / Card content (demo)` (lorem ipsum, « Label /
  Placeholder ») : plus utilisées par les stickers, encore valeur par défaut du slot de `❖ Card`.
  À garder comme gabarit neutre ou à supprimer après vérification des usages dans les autres pages.
- **Bibliothèque à republier** pour diffuser les six nouvelles variantes de contenu.
- **Cohérence métier des exemples à relire** (noms fictifs, « SSIAP 1 », « 29 € par agent et par
  mois ») : textes d'illustration, à valider par le produit.
- **Références Mobbin non consultées** : le serveur MCP Mobbin était en erreur 429, les exemples
  s'appuient sur les motifs courants connus, sans capture de référence.

- **Figma, restes après la reliaison des variables Atlassian (2026-12-18)** :
  - `Globals-brand/surface-1` (ombre d'un seul nœud de « Composants à migrer ») est encore liée à
    une bibliothèque externe, à traiter à la migration de la page.
  - Dans ◆ Browser and devices previews, deux instances gardent `color/icon/accent/purple` et
    `color/text/accent/purple` d'Atlassian, sans équivalent validé. `color/icon/default` (sans
    syntaxe de code) reste dans deux instances (« Composants à migrer », 🔒 Internal Parts).
  - Environ 900 icônes instanciées portent `icon/neutral/bold` du fichier des icônes : c'est la
    variable de la bibliothèque Comète Icons, à garder tant que les icônes viennent de ce fichier.
  - Des instances de ❖ Feedback, ❖ Icon, ❖ Card, ❖ Illustration, ❖ InformativeState et ❖ List
    portent des variables d'autres bibliothèques Comète, dont des noms anciens
    (`DEPRECATED-checkbox/color/text/primary`, `Foreground/foreground-*`, `border/critical`,
    `icon/default`, typographie `font-size/heading/xs`…). À auditer bibliothèque par bibliothèque.
- **Figma, variables d’autres bibliothèques (2026-12-19)** :
  - Les variables d’anciennes bibliothèques Comète et les variables supprimées encore liées sont
    remplacées par 23 variables `DEPRECATED-*` de la collection `DEPRECATED-components`. Chacune
    disparaît quand le composant qui l’utilise reçoit ses tokens.
  - Police : tous les textes du fichier sont passés de Poppins à Noto Sans le 2026-12-19, liés à
    `font-family/primary`. Noto Sans est plus large : vérifier les textes qui passent à la ligne ou
    débordent, surtout dans ◆ Variables et les cellules `_Cell / Master`.
  - Le fichier Comète Icons lie encore des icônes à d’anciennes variables : `Foreground/foreground-*`
    (Fax, AlternateEmail, ZoomOutMap, Edit, Error, Warning…), `color/Icon/default` (Email,
    SimulationAdd…), `theme/icon/accent` (Component, Code, Figma…), `theme/border/critical`
    (❖ _Icon, _IconSet). Elles se voient dans le DS sur ❖ Icon et ❖ Card. À relier dans le fichier
    des icônes, en vérifiant l’export SVG (couleurs duotone lues par `optimize-svg.ts`).
  - Le fichier Comète Icons lie encore les marges de ses cadres à `Spacing/space/*` d’Atlassian, et
    garde des variables `DEPRECATED-*` du DS non publiées (couverture, illustrations, page People).
    Ses textes sont passés sur les styles du DS en Noto Sans le 2026-12-19, sauf 18 textes
    d’instances DS de la couverture (❖ Badge, BottomNav/Item), qui suivront la mise à jour de la
    bibliothèque.
  - Une liaison à une bibliothèque externe n’apparaît pas dans les tests du dépôt : aucune garde
    n’empêche une nouvelle liaison. Un contrôle périodique (script `use_figma` d’inventaire des
    variables importées) serait à prévoir.
  - Une surcharge de taille dans une instance ne change pas tant que la liaison du composant n’est
    pas d’abord retirée (`setBoundVariable(champ, null)`), à savoir pour les prochaines reprises.

## Navs et Page : valeurs Figma non liées à une variable (audit du 2026-12-18)

Audit des composants des pages ❖ SideNav, ❖ BottomNav, ❖ PageBar, ❖ Page et ❖ PageToolbar.
Corrigé dans Figma le 2026-12-18 (décisions d'Axel) : padding 6 du contenu, padding 8 et rayon 8
de la SideNav déployée, gap 8 du pied et des slots admin/manager, gap 2 de l'en-tête, rayons des
logos (SideNav, PageBar), rayon du séparateur à 0, `minWidth` du rail lié à
`side-nav/size/rail-width`, logo d'en-tête 40 × 40 lié sur les deux axes ; BottomNav sans arrondis
ni effet glass sur les conteneurs d'item, bordures liées (`badge/cutout/border-width`,
`border-width/focused`), `maxWidth` 402 retiré ; ButtonGroup de PageBar et PageToolbar sans retour
à la ligne, gap lié à `button-group/spacing/gap` ; recherche de PageToolbar liée en min et max,
variable min à 120. Livré : tokens 0.99.0 et DS 1.0.0-alpha.282 (PR #502), en-tête du rail à 72 px
comme Figma.

Reste ouvert :

- **`bottom-nav/radius/item-selected`** : plus lié nulle part dans Figma, et inutilisé en code.
  Déprécier ?
- **❖ PageToolbar** : `<Search>` reste une maquette locale (padding 4, gap 12, rayon 4, bordure 2 en
  dur, couleurs `DEPRECATED-text-field/*`), ignorée à la demande d'Axel. Bordures à 1 en dur sur
  `<Filters>` et sur une instance `❖ Button`.
- **❖ PageBar** : `<Logo>` `maxHeight` 16 et `maxWidth` 108 à 109 en dur.
- **❖ BottomNav** : `slider` (barre d'accueil iOS) rayon 2,5 en dur, décoratif.
- **Instances de l'ancien `obsoleteLogo`** (composant retiré du canevas) encore présentes dans des
  exemples, à remplacer par la variante par défaut du Header.
- **Statut ✅** : vérifier à nouveau les trois conditions avant de reposer « Ready for dev ».
- **Code** : `max-width: 60%` du logo de l'en-tête SideNav, sans token.

- **pnpm 12 (2026-12-17)** :
  - `Dockerfile.dev` n'a aucun accès au registre `@aexae` (ni `.npmrc` ni jeton copiés) : l'image
    ne peut pas s'installer. Passer le jeton en secret de build (`--mount=type=secret`), jamais en
    `ARG` ni dans une couche.
  - Pair non satisfait : `eslint-plugin-jsx-a11y` 6.10.2 et `eslint-plugin-react` 7.37.5 déclarent
    eslint ≤ 9, le dépôt est en eslint 10 (fonctionne, à suivre aux prochaines versions).
  - Node local 25.8.1 hors des plages `engines` de jsdom, tsup et vitest (`^22.22.2 || ^24.15.0 ||
    > =26`) : la CI est en Node 22, utiliser une LTS en local.
  - `glob@13.0.7` (forcé par l'override `typed-css-modules>glob`) est marqué déprécié.
- **Calendar, recommandations restantes** : calendrier double inutilisable sous `tablet` (deux mois
  côte à côte demandent environ 600 px), pas de saisie au clavier de la date dans le calendrier
  seul, libellés « Précédent », « Suivant », « Semaine » en français quelle que soit la `locale`,
  DatePicker en feuille du bas ou sélecteur natif sur mobile.
- **Illustration** : page ❖ Illustration créée le 2026-12-17 (sans ✅). Les illustrations statiques
  du fichier Icons Set sont liées à des primitives (`blue-grey/*`, `blue/*`…) et à d'anciennes
  variables, pas aux tokens `illustration.*` (lus seulement par l'illustration animée
  `NfcBadgeScan`) : elles ne suivent pas le thème sombre. À relier dans Icons Set, puis
  regénérer `comete-illustrations`. JSDoc encore au format LEGACY.
- ~~**Figma, statut « Ready for dev » à poser à la main**~~ FAIT par Axel le 2026-12-17 (audit du 2026-12-16, l'API ne permet pas
  de le changer). Retirer le statut de la frame `Components` des pages sans tokens dédiés :
  Breadcrumbs, ButtonGroup, Calendar, Checkbox, Code (tokens depuis 0.96.0), DatePicker, DateRangePicker,
  DateTimePicker, FocusRing, InformativeState, Logo, Menu, MonthPicker, MonthRangePicker, Popup,
  Radio, SectionMessage, Tabs, TimePicker, ToggleButtonGroup, WeekPicker, YearRangePicker, ainsi
  que AutosaveIndicator (pas de composant React). Le poser sur Banner, BottomNav, Button, Card,
  PageBar et Spotlight (pages en ✅). Règle : `docs/figma-mcp-rules.md` §3.
- **Pieds d'actions hors ButtonGroup** : ModalDialog (`.footer`, `--space100`) et Spotlight posent
  encore leur propre écart entre boutons. À passer sur `ButtonGroup` avec leurs tokens dédiés.
- **Figma ❖ Drawer et ❖ ButtonGroup** : passer leur frame `Components` en Ready for dev (✅ posés
  le 2026-12-17, ButtonGroup a désormais son token).
- **Pages à tokens dédiés pas encore en ✅** : Page et PageToolbar (recherche imbriquée sur `DEPRECATED-text-field/*`, écarts du 2026-11-20).
  AutosaveIndicator : composant React à créer, puis migrer ses `DEPRECATED-tag/*`.

- **Banner warning en thème sombre, bouton `link` clair sur fond jaune** (en attente de décision,
  2026-12-15) : le fond du Banner est fixe, mais `--button-color-link-neutral-text-default` passe
  en clair (#f7f8f8) en thème sombre. Approche proposée : le Banner (et le Snackbar) fixe le thème
  de son contenu selon le fond, clair pour warning, sombre pour les autres, via `Theme` et un mode
  de variable par variante dans Figma. Limite : un calque ouvert depuis le Banner en hérite.
  Contournement sans changement du DS : `<Theme mode="light">` autour du bouton.

## Code : refonte (2026-12-18, tokens 0.96.0, alpha.281)

Traité : famille de tokens `code` (Figma lie `code/*`, plus de `DEPRECATED-code/*` sur le
composant), rayon lié au bon token (il l'était au retrait), retrait de 3,6 px en dur remplacé par
`code/spacing/padding-x`, variante `size` s, m, l, états cliquables, frame Guidance, Lorem ipsum
des exemples remplacé, description selon la règle du 2026-12-13.

Reste ouvert :

- **Contraste pendant le clic** : texte `text.selected` sur `background.selected.subtle.pressed`
  à 4,42:1 en clair (état bref, 4,5:1 au repos et au survol).
- **Kbd** : livré le 2026-12-18 (tokens 0.98.0, alpha.285). Page ❖ Kbd à publier dans la
  bibliothèque, puis ✅ et « Ready for dev » à poser à la main (les trois conditions sont remplies).
  La taille ne suit pas le texte voisin toute seule : le rapport « un cran plus petit » n'a pas de
  token, d'où la prop `size` à choisir d'après le texte (s pour 12 px, m pour 14, l pour 16).
- **Pièces de documentation partagées** : l'en-tête de page (badge BETA, `DEPRECATED-tag/*`) et les
  cellules d'en-tête de table (`_DEPRECATED-sizes/size-32`) lient encore des variables dépréciées,
  sur toutes les pages.
- **Statut Figma** : la page ❖ Code remplit les conditions du ✅ et de « Ready for dev » une fois
  cette version publiée. Le statut Dev Mode se pose à la main.

## Checkbox : audit code et Figma (2026-12-18)

Traité par la refonte (tokens 0.95.0, DS alpha.277) : contraste du contour et du halo en sombre,
famille de tokens `checkbox` (Figma lie `checkbox/*`, plus de `DEPRECATED-*`), couleur cochée et
invalide alignées Figma ↔ code, halo rond, variantes focus et disabled Figma refaites (opacité,
`isDisabled` retiré), typo alignée sur Field, description et erreur hors du nom accessible,
astérisque masqué, CheckboxGroup complet (légende, description, erreur, orientation, densité,
tests, JSDoc), guidelines corrigées, `label` en `ReactNode`, densités, rendu lecture seule, une seule
case partagée avec le Menu, plus de SVG inline ni de rayon en dur.

Correction de l'audit : CheckboxGroup était déjà un composant dans Figma (5477:30465), pas une
frame.

Reste ouvert :

- **Rouge plein sur calque sombre** : `critical/bold` (#e12121) fait 2,75:1 sur
  `--surface-overlay-default` en sombre. Choix d'Axel (bold plutôt que boldest), à revoir si une
  case invalide apparaît dans un Popover ou une ModalDialog sombre.
- **Radio** : ses indicateurs sont encore en `information-bold`. À aligner sur la famille `selected`
  (tokens `radio` à créer, avec accord).
- **Field Figma** : le libellé est en Body/S/Medium (12 px) dans Figma, 14 px dans le code
  (`--font-size-ui-xs`). La légende de CheckboxGroup suit le code.
- **Card en groupe** : la Card sélectionnable embarque une Checkbox React Aria sans indicateur
  visible. À vérifier si elle doit montrer `CheckboxIndicator`.
- **Statut Figma** : la page ❖ Checkbox remplit les conditions du ✅ et de « Ready for dev » une
  fois cette version publiée. Le statut Dev Mode se pose à la main.

## Drawer : page décalée à l'ouverture (2026-12-15, alpha.267)

- **Éléments fixés de la page** : pendant qu'un drawer modal est ouvert, `<html>` reçoit un
  `padding-right` de la largeur de la barre de défilement. Le contenu ne bouge plus, mais un élément
  de la page en `position: fixed; right: 0` (barre d'outils collée, bouton flottant) se décale de
  cette largeur. Aucun cas dans le DS aujourd'hui, à surveiller dans les applications.
- **ModalDialog et Popup à vérifier** : ils gardent le couloir réservé par React Aria, donc pas de
  décalage, mais probablement la bande non voilée à droite que le Drawer corrigeait. Les passer
  par le même verrou de page que le Drawer s'ils la montrent.
- **Mesure faite au premier drawer ouvert** : un drawer ouvert alors qu'une autre modale (ModalDialog)
  tient déjà la page ne mesure pas la barre (React Aria a déjà posé le couloir, la mesure reste
  juste) mais suppose qu'aucun autre code n'a changé `padding-right` entre-temps.

## Icon Explorer : copie du PNG (2026-12-15)

- **Fond noir dans Figma, rien dans Omnis (Windows)** : le navigateur ne peut écrire que
  `image/png` dans le presse-papiers. Sous Windows, Chrome y ajoute une image bitmap sans
  transparence exploitable : Figma colle alors un fond noir, Omnis ne colle rien. Le PNG lui-même
  est correct (RGBA, fond transparent). Pistes : pour Figma, « Copier le SVG » (collé en vecteur) ;
  pour Omnis, télécharger le PNG puis le charger avec `pictconvfrom('PNG', binaire)` (méthode
  `import_png` de Comète), ou passer par le script Omnis. Une copie sur fond blanc opaque
  passerait partout mais perdrait la transparence. Non vérifié sous Windows.
- **171 icônes sans forme pleine** : leur variante `filled` est identique à `outlined` (flèches,
  chevrons, Delete, Search…). Choisir filled ne change donc rien pour elles. Delete a une forme
  pleine dans Material : à vérifier dans Figma.

## Icon Explorer : volet aligné sur Figma (2026-12-15)

- **Logo Omnis en PNG dans le Storybook** (`storybook/stories/assets/omnis-logo.png`, fourni par
  Axel) : image matricielle de 1600 × 308 affichée à 16 px de haut, hors de `@aexae/comete-logos`.
  Un SVG serait plus net et plus léger. Marque d'un tiers : ne pas la reprendre dans le paquet de
  logos ni dans le DS publié sans accord sur son usage.

## Icon Explorer : bouton « Script Omnis » (2026-12-14)

- [ ] **Prochain ID libre calculé sur le classeur, pas sur Omnis** : `nextFreeOmnisId()` (comete-icons) lit l'instantané `data/omnis-icons.csv`. Deux personnes qui génèrent un script avant la mise à jour du classeur obtiennent le même ID, et `$import_icon` écrase alors l'icône déjà posée. Renseigner le classeur juste après l'import, ou faire chercher l'ID libre par le script lui-même.
- [ ] **Script lié à oIcons page et slot** (`oicons_page_slot_154`) : sans lui, le script s'arrête sans rien importer (trace log). Risques d'exécution listés dans le TODO de comete-icons (section « Génération du script d'import Omnis »).
- [ ] **Rendu PNG différent de `pnpm omnis:script`** : canvas du navigateur ici, resvg en ligne de commande. Même format de fichier (PNG RGBA 8 bits), l'anticrénelage peut différer d'un pixel.
- [x] `_iconFigmaNodes.ts` complété depuis Figma (451 sets, alpha.264). À relancer avec `pnpm figma:icon-nodes` après chaque ajout d'icône, FIGMA_TOKEN expiré à renouveler.
- [ ] **CI sans `timeout-minutes`** : le 14/12 l'installation de WebKit et Firefox est restée bloquée 14 min (30 s d'habitude) sur la PR #469. Sans limite, un run bloqué occupe le runner jusqu'à 6 h. Poser `timeout-minutes` sur les jobs et les étapes Playwright.

## Marque client (BrandProvider) : audit avant la story Foundation/Marque (2026-12-09)

- [ ] **Rampe générée ≠ tokens publiés** : avec la couleur Comète en entrée (`#2467d1`), les 112
      valeurs générées (56 tokens × 2 thèmes) diffèrent toutes des valeurs `brand-*` publiées
      (ex. bold clair `#0951ba` au lieu de `#2467d1`, bold sombre qui change alors que le publié
      est identique dans les deux thèmes). Le test ne compare que les noms. Brancher le
      BrandProvider change donc le rendu même pour Comète. Caler `STOP_L` et les tables sur la
      rampe `comete.blue` réelle, et tester les valeurs, pas seulement les noms.
- [ ] **Fidélité de la couleur client** : L imposée par palier, donc la couleur exacte du client
      n’apparaît nulle part. Jaune `#ffd400` → bold `#6b5700` (kaki), noir `#000000` → `#595959`
      (gris), marine `#0b1f3a` → `#445a7a`. Prévoir un palier « ancre » qui garde la couleur
      saisie quand son contraste le permet (logique Material 3 / Fluent), et un traitement des
      teintes achromatiques et très sombres.
- [ ] **Contraste en sombre** : texte encre sombre (`--text-inverted-boldest-default`, `#252a2c`) sur
      `brand bold` sombre entre 2,7 et 3,2:1 sur 10 couleurs types. Blanc sur ce fond : 4,55 à
      5,46:1. Choisir le texte posé sur `bold` par calcul de contraste, pas par thème.
- [ ] **Entrée limitée au HEX, échec silencieux** : pas de `rgb()`, `hsl()`, `oklch()`, ni de retour
      d’erreur (repli Comète muet). Exposer un `parseColor` + validation et un rapport de
      contraste pour l’écran d’admin.
- [ ] **`name` non validé** : interpolé tel quel dans le sélecteur et dans le `<style>`. Une valeur
      venant des données tenant (`"] … [x="`) permet une injection CSS. Restreindre à
      `^[a-z0-9-]+$` (ou utiliser un identifiant interne).
- [ ] **Flash Comète → marque au rechargement** : la couleur arrive après identification de la
      société. Mettre en cache la dernière marque (stockage local ou rendu serveur) dans Link.
- [ ] **École A contredite par l’usage** : `Button` et `ButtonGroup` proposent `brand` sur le CTA,
      alors que l’ADR 0001 réserve les éléments interactifs à `comete`. Le besoin Link (« la marque
      remplace Comète dans les composants ») demande un ADR 0003 qui tranche le périmètre.
- [ ] **Extraction depuis une URL** : à faire côté serveur ou outil d’admin (CORS, SSRF, temps de
      réponse), jamais dans le DS ni au runtime du navigateur. Proposition à valider par un humain.
- [ ] Démo `Couleur.stories.tsx` (`MarqueClient`) : `maxWidth: 720` écrit en dur.
- [ ] **Maquettes Figma des deux écoles (2026-12-17)**, page « ◆ Exemples de pages avec des couleurs
      client » : BSL `#402768`, Torann `#CD1417`, Seris `#4463AB`, Fiducial `#00673E`. Constats :
      en École B, le CTA rouge de Torann se lit comme une action destructive, et en École A comme
      en B la zone `brand subtlest` rouge entoure des badges `critical` et la verte de Fiducial des
      badges `success` (statut et marque se confondent). Le `subtlest` de Fiducial (`#AFFFD0`) est
      criard : la chroma du client n’est pas plafonnée sur les paliers clairs.
- [ ] Collection Figma `_exploration/marque-client` (masquée de la publication, 5 modes, rampes
      `rampe/50…950`) créée pour ces maquettes : à supprimer ou à transformer une fois l’école choisie.
- [ ] `❖ BrowserPreview` : l’URL est en SF Pro, police non modifiable sans licence Apple acceptée
      dans Figma (l’URL des maquettes affiche encore `/pro-securite`).
- [ ] **École A, cadre de marque (modèle Slack, 2026-12-20)**, même page, cadre « École A · cadre de
      marque » : la SideNav (desktop) et la PageBar (mobile) prennent `rampe/800` avec le thème
      sombre posé dessus, le reste reste Comète. Constats et besoins :
  - l’élément actif de la SideNav (bleu Comète sombre) se lit mal sur un fond de marque : prévoir
    une pastille neutre translucide ;
  - pour l’apparence « marque » de SideNav et PageBar (fond, texte, icône, actif, survol,
    séparateur), il faut des tokens `--side-nav-*` / `--page-bar-*`, à valider avant création ;
  - un fond de marque clair (jaune) demande de choisir le thème clair par calcul de contraste ;
  - dans les maquettes, la PageBar et la SideNav ont un fond surchargé à la main (`rampe/800`) et
    les cartes sont des cadres liés aux tokens, pas des `❖ Card` (le slot `{children}` exige un
    composant par contenu) : à refaire proprement si l’école A est retenue ;
  - les fonds `cycle/day` (jour) et `warning` (indisponibilité) sont tous deux jaunes et se
    confondent dans un planning : l’indisponibilité est passée en `accent/purple` dans la maquette,
    à arbitrer pour Link.

## Icon Explorer : icônes absentes du fichier Figma (2026-12-09)

- [ ] 28 icônes du paquet (comete-icons 0.15.0) n’ont pas de `Icon/<Nom>` dans le cadre 1:965 du
      fichier Comète icons : AwardStar, CalendarProfile, CollapseAll, CollapseContent, DarkMode,
      DeployedCode, Event, EventNote, ExpandLess, ExpandMore, Inbox, Label, License, LightMode,
      LocationChip, MyLocation, NoteAdd, NotificationsOff, QuickReference, RestoreFromTrash,
      RocketLaunch, SearchOff, Share, Shield, TaskAlt, Timelapse, UnfoldLess, UnfoldMore. Leur
      bouton Figma ouvre la page des icônes. À recréer dans Figma ou à retirer du paquet.
- [ ] Inversement, `Icon/Empty`, `Icon/Privacy` et `Icon/Unused` sont visibles dans Figma mais
      absentes du paquet : lancer la synchro de comete-icons si elles sont validées.
- [ ] `_iconFigmaNodes.ts` se périme quand des icônes sont ajoutées ou déplacées dans Figma :
      relancer `pnpm figma:icon-nodes` avec chaque bump de comete-icons.

## Popover terminé (2026-12-09, alpha.258, suites en alpha.262)

- FAIT : surface, double contour, rayon, élévation, largeur minimale sur `--popover-*` (alpha.255),
  sélecteurs et Spotlight sur la même surface, mouvement d'entrée et de sortie sur
  `--duration-*` et `--easing-*` avec `prefers-reduced-motion` (alpha.258), panneaux sur place des
  sélecteurs couverts par une story de test de thème.
- FAIT dans Figma : les 106 instances de ❖ Popover n'ont plus de padding sur le cadre (4 px venus
  des `<Popover>` de ❖ TextField, 8 px sur deux exemples de ◆ Variables). Le padding est passé
  dans le `wrapper`, sous le filet intérieur : les deux contours sont de nouveau concentriques.
  Deux exemples de pages remplissaient le Popover avec `surface/overlay`, reliés à
  `popover/color/surface`.
- FAIT (alpha.262, tokens 0.86.0) : les trois suites du Popover.
  - **Spotlight** : tokens `spotlight.*` (largeur de la carte, pulsation : couleur, épaisseur,
    période), animation morte retirée au profit du mouvement d'entrée du Popover, joué une fois
    la carte placée, pulsation arrêtée sous `prefers-reduced-motion`. Page ❖ Spotlight créée dans
    Figma (❖ Spotlight simple et tour, partie `Code parts / Spotlight / <Content>`, exemples clair
    et sombre), stories liées.
  - **Spotlight, étape courante invisible** : l'avancement du tour était en apparence `inverted`
    (point courant en `--icon-inverted`), blanc sur la carte claire. Passé en `default`.
  - **Décalages en nombres** : `SPACE_PX` et `RADIUS_PX` (`src/tokens/pixels.ts`, interne),
    vérifiés contre les tokens par `pixels.test.ts`, pour le Popover et le Spotlight.
  - **Composants « orphelins » de Figma** : ce sont des composants déjà supprimés du canevas, que
    Figma garde en interne (aucune page, impossible à supprimer). Seul un `❖ _TopNavigation`
    supprimé restait utilisé, dans un sticker masqué de la page ❖ Page : remplacé par
    `❖ PageBar` compact menu.

## Surfaces sombres revues dans Figma (2026-12-09, alpha.252, tokens 0.82.0)

- ~~**Card plus claire que les calques en sombre**~~ : FAIT en alpha.254 (tokens 0.83.0, Figma corrigé). Note d’origine : `surface.raise.default` (#303134) est plus clair
  que `surface.overlay.default` (#26272a). Une Card sur la page ressort davantage qu’un Popover, un
  Menu ou un Drawer, et un Drawer ouvert au-dessus de cartes paraît en retrait. À arbitrer dans
  Figma (TODO des tokens).
- ~~**Ombre de défilement invisible sur la page sombre**~~ : FAIT en alpha.255 (tokens 0.84.0). Note d’origine : `background.scroll-shadow.default` sombre
  égale désormais `surface.default` sombre (ScrollArea, Table, zones défilantes posées sur la page).
- **À vérifier visuellement en sombre** : InputContainer et champs (`background.field.default`
  #252a2c, désormais plus clair que la page), SideNav, PageBar, Table, Card, Drawer.

## ~~Figma : Drawer, exemples manquants (2026-12-09)~~ FAIT le 2026-12-17

- ~~Le mode inline (filet côté contenu seul, sans ombre, ni coins, ni marge) et la pile de drawers
  (recul de 10 px et voile de 25 % par niveau) ne sont pas représentés sur la page ❖ Drawer.~~ Exemples inline et pile ajoutés en clair et en sombre.

## Storybook : play functions visibles (2026-12-07)

- FAIT : play functions qui manipulent la story passées dans des stories de test masquées
  (`["!dev", "!autodocs"]`), voir DECISIONS. QuickActionsMenu a une story visible
  « Menu ouvert » (bac à sable ouvert dès l'arrivée).
- **Card sans état sélectionné** : la palette du Token Explorer pose la bordure à la main. Un
  `isSelected` sur Card (tokens `--card-*-selected` déjà prêts) la remplacerait.
- FAIT : test du « Voir le détail » dans la story de test du Token Explorer.

## ❖ ButtonGroup : audit Figma et code (2026-12-07, alpha.253 le 2026-12-09)

- FAIT dans Figma : les quatre propriétés d'échange proposent `❖ Button` (elles pointaient un set
  disparu), `count=4` recâblé (le principal à droite suit `primary`).
- FAIT (alpha.253) : règle élargie à 2 à 4 boutons. Hiérarchie : principal `contained` `brand`,
  secondaire `outlined` neutre, tertiaire (et quatrième) `subtle` neutre, dans le code, les stories
  et les valeurs par défaut Figma.
- FAIT (alpha.253) : prop `layout` `inline` ou `column` (boutons empilés pleine largeur), variante
  `layout` dans Figma (8 variantes). L'application choisit `column` sous `tablet`, le composant ne
  bascule pas seul.
- FAIT : l'ancien `❖ PageHeader` d'un sticker masqué de la page ❖ Page est remplacé par
  `❖ PageBar` compact menu. Les masters orphelins `❖ PageHeader` (deux sets), `❖ Page header/tablet`
  et `❖ PageLayout` n'ont plus aucune instance sur une page. Suppression possible avec l'accord
  d'Axel.
- FAIT (alpha.257) : sous `BrandProvider`, le texte du Button contained
  brand est choisi par contraste sur le fond de marque généré (texte clair s'il atteint 4,5:1 sur
  les trois états, sinon le plus lisible), et l'icône suit le texte. Décision d'Axel du 2026-12-09.
- Le choix tombe toujours sur le texte clair aujourd'hui : le générateur fixe la luminosité de
  chaque palier (ADR 0001), donc le fond `bold` a presque la même luminance quelle que soit la
  couleur du client (blanc de 6,6 à 8:1 au repos). Le calcul ne changerait le résultat que si le
  fond reprenait la couleur exacte du client. À trancher avec Axel.
- Contraste insuffisant en sombre au survol et à l'appui : fond `bold` en paliers 600 et 500, texte
  blanc de 3,2 à 4,0:1 sur la marque générée, et 4,0:1 puis 3,0:1 sur les bleus Comète 600 et 500
  des tokens (Button contained comete et brand). Il n'existe qu'un token de texte par couleur de bouton, pas
  un par état : il faudrait soit des paliers plus sombres, soit des tokens de texte par état
  (création à valider).
- Les luminosités du générateur (`STOP_L`) ne reprennent pas celles des primitives `comete-blue` :
  un seed `#2467d1` donne un palier 700 plus sombre que `comete-blue-700` (blanc à 7,25:1 au lieu
  d'environ 5,3:1). Une marque générée ne rend donc pas tout à fait comme le bleu Comète.
- Icônes des Button contained comete, success, information et accents : couleur `inverted`, gris
  foncé (`#374043`) en sombre, alors que leur texte reste blanc. Seuls critical (`on-dark-surface`),
  warning (`on-light-surface`) et désormais brand ont une icône assortie au texte.
- En `column`, l'action principale (dernière dans le DOM) est en bas. Inverser visuellement l'ordre
  casserait l'ordre de lecture et de focus (WCAG 1.3.2, 2.4.3).
- Rien ne limite le nombre d'enfants ni n'impose une seule action principale : la règle
  n'est portée que par la documentation.

## Figma : en-têtes de page (2026-12-09)

- FAIT : la description du `Frame header` de 66 pages composants reprend la description du
  composant (règle des 240 caractères). Titres corrigés : SectionMessage (était « Alert »), Tooltip
  (était « Titre »), Table (espace final), ButtonSquare (deprecated). Breadcrumbs, Browser and OS
  previews et Slot renseignés à la main. `❖ _Template` garde ses textes d'exemple.
- FAIT : apostrophe encodée en `&amp;amp;amp;#39;` dans la description du `❖ PageBar`, réécrite en ’.
- **Descriptions, règle du 2026-12-13** : 10 composants passés (voir DECISIONS). Restent les 56
  composants de `LEGACY` (`src/components/descriptions.test.ts`), leurs ❖ et leurs en-têtes, après
  relecture du premier lot par Axel. Les descriptions Figma s'écrivent avec `descriptionMarkdown`
  (le setter `description` encode `&` en `&amp;`).
- **Lien Documentation des ❖** : à remplir quand un Storybook sera publié en ligne.
- Les en-têtes ne suivent pas les descriptions : toute nouvelle description de composant doit être
  recopiée dans l'en-tête de sa page (pas de lien automatique dans Figma).
- ~~`_❖ ButtonSquare` renommé avec un `_`~~ : sans conséquence, Link ne consomme pas le DS, qui
  reste un outil pour les designers (Axel, 2026-12-09).
- FAIT : descriptions de `❖ Logo / Mono`, `❖ Logo / AppIcon` et `❖ Logo / Events` réécrites selon la
  règle (usage et contre-usage, sans tiret ni point-virgule).
- FAIT (2026-12-10) : description Figma de `❖ Logo / AppIcon` corrigée (elle parlait d'une tuile
  arrondie, la tuile est carrée). `❖ Logo / AppIcon` et `❖ Logo / Events` reprennent le texte du
  JSDoc d'`AppIcon` et d'`EventLogo`. En-têtes de page à recopier à la main.
- **`❖ Logo / Events` dark, contour lié à `border/inverted`** : gris foncé en thème sombre, alors
  que le code le met en blanc (`--white-100`). Relier le contour Figma à `white/100`.
- **Logo Explorer** : n'affiche pas encore les apparences `black` et `white` (il faudrait un fond
  par apparence). La story `Mono` les montre.
- La date « Dernière modification » des en-têtes n'est tenue à jour qu'à la main.

## Figma : composants propres à Link (2026-12-05)

- [x] Usages dans le front Link (`comete_webapp`, vérifié le 2026-12-07). `❖ ButtonSquare` correspond à `MActionButton` (`src/components/@material-extend/MActionBar/`, icône, libellé, pastille, coins en squircle), utilisé dans la fiche agent (`ResourceSheetActions`), `CompanyActions` et `ConnectionsToolbar`. `❖ Feedback` (une ModalDialog dans Figma) n’a aucun équivalent dans le front Link : il existe en double dans Comète SQL (Omnis), sans réutilisation (Axel, 2026-12-07).
- [ ] Le `FIGMA_TOKEN` renouvelé n’a pas la portée `library_analytics:read` : l’usage des composants dans les autres fichiers Figma ne se lit pas par l’API (plan Enterprise).
- [ ] **IconTile (2026-12-19, alpha.294)** : publier la bibliothèque Figma, puis poser ✅ et
      « Ready for dev » sur ❖ IconTile (les trois conditions sont remplies). La frame Parts, masquée et
      vide, a été supprimée. Les apparences `accent-*` et `critical` restent entre 3,5 et 4,4:1 en
      clair, au-dessus du 3:1 exigé pour une icône.
- [ ] `❖ ButtonSquare` déprécié : prévoir le remplacement de `MActionButton` (Button, IconTile) dans Link lors de la refonte.
- [x] Bibliothèque Figma publiée avec les descriptions (Axel, 2026-12-07).

## Drawer : suites de la refonte (2026-12-05, alpha.247)

- ~~**Figma**~~ : fait le 2026-12-05. 27 variables `drawer/*`, `Figma parts / Drawer` en en-tête
  (retour, titre, sous-titre, actions, fermer, propriété `header`), corps et pied, ❖ Drawer en
  `placement × size` (18 variantes), Guidance remplie, `top` retiré. Les Drawer de navigation de
  ❖ Page et ❖ PageLayout passent en `placement=left, size=auto`. Reste : republier la
  bibliothèque.
- **Revue visuelle** : glissement `right` et `bottom` et plein écran sous tablet à vérifier à l'œil
  dans Storybook. Repli inline et empilement mesurés image par image le 2026-12-06 (alpha.250),
  sans sursaut.
- **Inline en pourcentage** : avec `extended`, `full` ou une largeur en %, le contenu suit la
  largeur pendant l'animation (le pourcentage se calculerait sur le panneau) et peut se réécrire.
  Mesurer la largeur finale en JS si le cas se présente.
- **Inline sans hauteur de conteneur** : le panneau prend la hauteur de son conteneur
  (`contain: size`). Seul dans un conteneur sans hauteur, il serait plat. À documenter si un
  usage le montre.
- ~~**Figma, rayons**~~ : fait le 2026-12-07. Left et right sans coins (`drawer/radius/side`
  supprimée), bottom lié à `drawer/radius/bottom` (16 px), lignes alpha.250 et alpha.251 au
  changelog. Reste : republier la bibliothèque.
- **Confirmation de fermeture** : le DS fournit les interrupteurs (`isDismissable`,
  `isKeyboardDismissDisabled`), pas le dialogue « Quitter sans enregistrer ? ». Un pattern partagé
  avec ModalDialog serait utile.
- **`placement="top"`** : à retirer à la prochaine version cassante si aucun usage n'apparaît.
- **Footer collant à fort zoom** : Fluent le décolle à 400 %. Le pied du Drawer reste fixe, il peut
  manger la zone défilante sur un petit écran zoomé.

## Badge : audit et migration vers les tokens de composant (2026-12-05, alpha.246, tokens 0.78.0)

Audit du `❖ Badge` (Figma `341:2448`, 84 variantes, 2 734 instances) contre `src/components/Badge`.
Code et tokens réglés en alpha.244 et 0.78.0 (DECISIONS). Reste :

- ~~**Reconstruire le `❖ Badge` Figma**~~ : FAIT le 2026-12-05. Variantes renommées sur place
  (instances conservées), 4 accents ajoutés (132 variantes), tout lié aux variables `badge/*`,
  disabled en opacité, anneau `badge/cutout/*`. Détail dans DECISIONS. Reste :
  - ~~**Ordre des options**~~ : FAIT par Axel dans le panneau des propriétés.
  - ~~**Badges de l'`❖ Avatar`**~~ : FAIT en alpha.248. Code et Figma réduisaient les badges des
    avatars xsmall et small (libellé de 6 px, pastille de 4 px). Échelle minimale 1 désormais, dans
    le CSS (garde dans `Avatar.test.tsx`) et dans les 180 variantes xsmall et small de l'Avatar
    Figma. Les pastilles de 6 px venaient des anciens masters orphelins `2790:*`.
  - ~~**Proportion sur l'avatar xsmall**~~ : FAIT en alpha.249, notification en pastille low en haut
    à droite (code et Figma).
  - **Nombre de notifications non restitué** : le compteur est un simple texte (« 3 ») sans contexte
    pour un lecteur d'écran, et la pastille xsmall n'en dit rien. Ajouter un libellé accessible à
    l'Avatar (« 3 notifications ») ou laisser l'application le poser.
  - **`cutoutBorder` et `isDisabled`** restent des variantes (x4 sur le nombre de variantes). Les
    passer en booléens demanderait un anneau et une opacité pilotés par propriété, ce que Figma ne
    sait pas faire sans calque dédié.
  - ~~**Calque `test✏️ {label}`**~~ : FAIT, renommé `✏️ {label}`.
- **Masters Figma orphelins** : 1 366 instances portées par des masters sans page (ancien Avatar
  `2790:*`, copie `❖ Avatar` `21435:49113`, `Button/IconButton` `11:283` et `747:3845`,
  `List/ListItem` `468:5812`, TopNavigation `4379:15794`, BottomNavItem `14:1031`, slot
  ListItemTrailing `20911:1573`). À supprimer avant de retirer `-DEPRECATED-badge/*`.
- **Tag bold** : même défaut que le Badge avant alpha.246. Texte en `--text-inverted-boldest-default`
  sur les fonds bold (information, success, accents, en sombre 2,2 à 3,2:1) et sur turquoise bold
  (2,5:1 en clair, la paire est désormais l'encre fixe). À régler avec la migration du Tag sur ses
  tokens de composant.
- **information-inverted** : fond `background.field`, identique à `surface.default` en clair. Hors
  d'un fond coloré, la pilule ne se voit pas (le texte reste lisible). Usage limité au ToggleButton
  sélectionné, à documenter dans la story.
- **Fonds subtlest sombres en 950** : presque confondus avec la surface sombre (1,00 à 1,29). Une
  pilule medium ne se détache que par son libellé, à vérifier dans Figma (Tag, SectionMessage).
- **Interligne** : le Badge garde `line-height: 1` avec une hauteur fixe, Figma pose Body/S (16).
  Rendu identique, écart de modèle seulement.
- **Descriptions Figma** : `pnpm figma:descriptions check` (tokens) non rejoué après la création des
  variables `badge/*` (descriptions posées depuis le JSON, en principe identiques).

## Figma : ❖ Logo et instances supprimées (2026-12-05)

Les composants sont propres (aucune instance d'un composant supprimé, plus de mode de thème
forcé). Restes à trancher au cas par cas :

- **Pages de doc** : ❖ Logo (7 `_Figma parts / Logo guides`, 6 logos `inverted`, apparence
  disparue), ◆ Marque (6 logos `inverted` dans les planches v6, 1 ❖ Logo / Dark avec un mode
  forcé), ❖ Menu, ❖ SideNav, ❖ Page, ❖ ModalDialog, ❖ DatePicker, ❖ Radio, ❖ ProgressIndicator
  (stickers), 🖼️ Cover (vignette), ◆ Variables (73 `Color/Default`).
- **`_Figma parts / Favicon`** : logos `club` et `mycomete` supprimés. `club` existe dans
  ❖ Logo / Events, `mycomete` n'a pas d'équivalent.
- **Ancienne page « Components »** (Charts, OnTime) : 42 `Tab/Default`, 3
  `Button/ContainedPrimary`, `Charrts/Caption`, `Icon/Badge` supprimés. Archivage plutôt que
  migration ?
- **Tagline, orca et placeholder** restent des vecteurs dans les sets ❖ Logo, sans part (accepté
  par Axel, à reprendre si une part est créée).
- **Changelog Figma** : tenu à la main, rien ne le relie au `CHANGELOG.md` du code ni à la section
  « Dernières versions » de la Welcome, qui lit l'historique git. Les changements faits seulement
  dans Figma n'apparaissent pas dans Storybook.

## Combinaisons sans usage (2026-12-05)

- **Button `contained` `subtle` et `subtlest`**, **`neutral` × `comete`** : nées du croisement des
  propriétés, sans cas d’usage connu (Axel). `contained subtlest` reste sous le seuil en sombre
  (2,32:1). Sort à décider : voir la réponse du 2026-12-05 (retrait, restriction de l’API ou
  documentation d’un usage).
- **`icon.comete.secondary`** sur ses fonds subtle (1,61:1) : jaune de marque décoratif, non
  foncé en 0.77.0, à arbitrer.

## Styles de texte et variables Figma (2026-12-04, alpha.234 et alpha.235)

Audit du 4 décembre : styles de texte du fichier DS et variables Figma (hors
`DEPRECATED-components`) comparés aux tokens. Traité en alpha.235 et tokens 0.69.0 : interlignes
Body, Body/M uniformisé dans Figma, brand, critical et cycle sombres, `easing/emphasized` dans
Figma. Reste :

- **Surfaces** (arbitrage Axel) : les valeurs Figma de `surface/default`, `sunken`, `raise` en
  sombre et `surface/inverted` en clair font passer 23 paires de contraste sous le seuil en
  sombre. Restées en 0.68.0. Détail dans le `TODO.md` des tokens. Tant que ce n'est pas tranché,
  Card raised, BottomNav, SideNav et PageBar diffèrent de Figma en sombre.
- **Structure des surfaces** : Figma a `surface/overlay` et `surface/sunken` sans états, le code
  `surface.overlay.default` et `surface.sunken.{default,hovered,pressed}` (hovered consommé par
  InputContainer). À ajouter dans Figma quand les valeurs seront arbitrées.
- **Body/M/Regular Italic** : pas de variable de graisse liée dans Figma (style Italic).
- **Libellés à 14/20 hors Text** : Button, Tab, Option posent eux-mêmes `font-size-ui-xs` et
  `line-height-ui-s`. Ils pourraient réutiliser `text-medium-*` maintenant identique.
- **Interligne par rang** : la description des tokens `line-height.ui.*` dit « à associer à la
  taille de même rang », ce que Body/L (s/m), Body/M (xs/s) et Body/XS (xxxs/xxs) ne font plus.
  Description à revoir dans les tokens, ou tokens d'interligne par style.
- **Code/Operator et Code/Label** : styles de documentation Figma (vignettes « + » de la page
  ❖ Code, libellés de variantes des planches Drawer et TextArea, partie interne Label). Pas
  d'équivalent en code, normal. Pourraient être masqués de la publication de la bibliothèque.
- `easing/emphasized` est créé après `easing/linear` dans Figma (l'API ne permet pas de le
  replacer avant).
- Absentes de Figma, normal : `quick-actions-menu/item/elevation` (style d'effet). Absente du code :
  `page-bar/color/subtitle` (travail en cours sur `feat/page-bar-subtitle`).

## Largeur maximale du contenu de page (2026-12-03, alpha.229)

- ~~**Pas de notion de largeur max dans `Page`**~~ : FAIT, `Page contentWidth` (tokens 0.68.0).
- **Figma, ordre des variables** : `page/size/content-max-width/*` a été créé après
  `page/spacing/*`, donc affiché après dans le panneau, alors que le JSON trie `size` avant
  `spacing`. À recréer dans l'ordre si l'écart gêne.
- **Figma, variantes `contentWidth`** : desktop seulement, gouttière minimale non représentée
  (sections à `paddingLeft/Right` = `space0`, centrées). `Bleed isFull` n'a pas d'équivalent
  dans le composant.
- **Scrollbar classique (Windows)** : le Body défile, sa barre réduit sa largeur utile alors que
  `100cqi` mesure la Page. Le bord gauche reste aligné, le bord droit du Body est décalé de la
  largeur de la barre par rapport à la Bar. À vérifier sur Windows.
- **Navigateurs sans `@property`** (avant Safari 16.4 / Firefox 128) : `--page-gutter` n'est
  pas figée, `100cqi` se recalcule contre le conteneur le plus proche. Sans effet tant qu'aucun
  conteneur de requête n'est imbriqué dans le Body.
- **La story Welcome** : valeurs en dur restantes (`min-height: 440px`, `320px`, glow `240px`,
  filets `1px`, `@media (max-width: 599px)` au lieu d'un `@container page`). Le cosmos (alpha.230)
  ajoute des durées de cycle en dur (240 s, 160 s, 110 s, 9 s) : les tokens `--duration-*` ne couvrent que des transitions courtes. Pas de
  token à créer pour un décor propre à la Welcome, à revoir si une autre page anime un fond.

- **Cosmos de la Welcome** : trois couches animées en `transform` (compositeur, coût faible), mais
  elles tournent tant que l'onglet est ouvert. Si la Welcome sert un jour de page d'accueil d'une
  application, envisager de suspendre l'animation hors écran (`IntersectionObserver` ou
  `animation-timeline: view()`).

## Familles de primitives codées en dur dans l'explorateur (2026-12-03, alpha.228)

- `PRIMITIVE_FAMILIES` (Tokens.stories.tsx) liste les familles et leur préfixe CSS à la main. Un
  nouveau groupe de tokens (comme `border-width` en 0.67.0) apparaît sous son premier segment,
  avec un libellé brut, tant qu'il n'y est pas ajouté. Piste : dériver familles et libellés des
  groupes DTCG de l'export plat (`flat.groups`, tier `base`), qui portent déjà une description.

## Explorateur en onglets (2026-12-03, alpha.225)

- **Historique des changements** : liste les tokens introduits par version d'après `since`. Les
  dépréciations, renommages et changements de valeur n'y figurent pas, faute de CHANGELOG dans
  comete-design-tokens. Un CHANGELOG des tokens (ou un champ `deprecatedSince`) le compléterait.
- **Sous-catégories** : visibles sous la famille ouverte seulement, et absentes du Select des
  familles en largeur étroite (sous `laptop`).
- **Rayons** : `radius.round` n'a pas la description commune de l'échelle, donc la famille Rayons
  n'affiche aucune doctrine. Un groupe DTCG `radius` décrit dans les tokens la ferait apparaître.
- **Typographie** : les descriptions de `font-size.ui.*` et `font-size.hero.*` sont identiques d'un
  cran à l'autre ; au modèle d'Atlassian, chaque cran gagnerait un usage propre (titre de page,
  corps, légende…).
- **Onglets non reflétés dans l'URL** : un lien vers l'onglet Omnis ou Historique n'existe pas.

## Token picker et explorateur (2026-12-03, alpha.224)

- **Picker limité aux couleurs sémantiques et aux élévations** : il ne mène ni aux tokens de
  composant ni aux dimensions (espacements, rayons). À étendre si le besoin se confirme.
- **Libellés des réponses** : traduits par un dictionnaire dans la story. Un nouveau segment de
  chemin s'affiche brut tant qu'il n'y est pas ajouté.
- **Recherche filtrée par niveau** : avec « Composants » par défaut, une recherche ne montre que
  les tokens de composant. Basculer sur « Tous » pour chercher partout. À surveiller à l'usage.
- **Switch en 14 px** : la hauteur du libellé passe de 20 à 18 px. Vérifier les écrans qui alignent
  un Switch sur d'autres contrôles.
- **Chemins des espacements et tailles** : l'export plat les nomme `Space0`, `Size100` (majuscule),
  incohérent avec les autres familles. À corriger dans comete-design-tokens.

## Explorateur de tokens, détail et signalement Teams (2026-12-02, alpha.221 et 222)

- **Canal Teams réservé à l'équipe** : seuls les membres de l'équipe propriétaire du canal peuvent l'ouvrir. Une personne extérieure (prestataire, client) ou sans Teams n'a pas de repli.
- **Copie de la référence** : l'API Clipboard demande HTTPS (GitHub Pages l'est). Si elle échoue, la référence s'affiche sous le bouton pour une copie manuelle.
- **Libellé de la primitive** : retrouvée par valeur (le CSS sémantique est résolu). Deux primitives de même valeur, l'alias clair est privilégié, sinon la première de la palette. Un alias sombre dans l'export plat (`aliasDark`) lèverait l'ambiguïté.
- **Version d'introduction** : un renommage compte comme une introduction (480 tokens de texte en 0.52.0), et tout ce qui précède 0.14.0 affiche 0.14.0.
- **Maquette** : la colonne sombre est titrée « Thème clair » dans Figma (nœud 21627:4358), corrigée en « Thème sombre » dans le code.

## Tokens 0.63.0, comete.primary et comete.secondary (2026-12-02)

- **Changement de teinte à vérifier** : Button contained comete, Card bold comete et action de la BottomNav passent de `comete-blue-600` à `comete-blue-700`. À contrôler dans Storybook, thème sombre compris (les états survolé et pressé s'y éclaircissent et repassent sous 4,5:1 avec du texte blanc).
- **Prop `color="comete"`** : inchangée alors que les tokens parlent de `comete.primary`. Pas de valeur `comete-secondary` sur Tag, IconTile, Card ou Button. À arbitrer.
- **Story Welcome** : accent du titre en `comete-yellow-500` (Or) au lieu de l'orange warning. Rendu à valider par Axel.
- **Token Explorer et page Couleur** : les nouvelles familles `comete.secondary` et `cycle` n'ont pas de section dédiée dans la story Couleur.

## Hauteurs minimales et box-sizing (2026-12-02)

- **Pas de reset `box-sizing` global** : le DS n'impose pas `border-box`. Une `min-height` issue d'un
  token Figma (qui compte padding et contour) donne alors une hauteur plus grande en code. Constaté
  sur Page.Bar compacte (73 px au lieu de 56, corrigé en alpha.217). À auditer, `min-height` sans
  `border-box` : Calendar, TimeCalendar, ToggleButtonGroup, TextField, QuickActionsMenu, Stepper,
  Button, Select. Piste : `box-sizing: border-box` sur la racine de chaque composant, plutôt qu'un
  reset global qui toucherait les applications.

## Épaisseurs de bordure en dur (2026-12-03)

- Tokens 0.67.0 : `--border-width-default`, `--border-width-selected`, `--border-width-focused`. 26 déclarations `1px solid` / `2px solid` (bordures, outlines de focus) restent en dur dans `src/**/*.css`, ModalDialog compris (Drawer fait en alpha.247, Popover, sélecteurs et Spotlight en alpha.255). À migrer, puis durcir la garde de `cssTokens.test.ts` pour refuser une épaisseur en px.

## Card : audit comparatif et refonte (2026-12-02)

Audit des Card d'Atlassian, Material 3, Carbon, Polaris, Spectrum 2, Fluent 2, Primer, SLDS 2, Ant, DSFR et Radix. FAIT : tokens `card.*` (0.59.1), refonte du composant en alpha.214 (#406) et composant Figma ❖ Card refait (201 variantes appearance × color × state, poignée en neutre, variables `card/*`, rayon de 8 px). Restes :

- **Figma, bibliothèque à republier** pour diffuser le nouveau ❖ Card.
- **Figma, variables `DEPRECATED-card/*`** : plus liées au composant ❖ Card (paddings et écarts reliés à leurs cibles `space*`). À supprimer après vérification qu'aucun autre calque ne les utilise.
- **Figma, slot de contenu** : le texte d'exemple ne suit pas la couleur de texte des cartes `bold` (blanc fixe, foncé sur warning). Le designer doit appliquer `card/bold/<couleur>/color/text` dans le contenu.
- **Figma, DropIndicator** : ses 2 instances de `drag=top, state=dragged` passent de 160 × 70 à 240 × 88 (la carte glissée garde sa taille, comme dans le code). À vérifier dans la page.
- **Bordures internes d'une carte `bold`** : l'ancienne surcharge `--border-neutral-subtle` → `--border-inverted` est retirée. Un `Divider` dans une carte bold reprend la bordure neutre. Token `card.bold.<couleur>.color.border` à créer si besoin (demander).

Constats d'origine :

- **Doctrine** : une carte neutre au repos est une surface (`surface.raise` ou `surface.default`), une carte colorée est un `background`. À trancher : une surface peut-elle porter des états d'interaction quand la carte entière est la cible ? C'est le modèle d'Atlassian, Polaris, Fluent et Carbon, déjà amorcé par `surface.raise.hovered` et `surface.raise.pressed` (tokens 0.55.0).
- **Survol** : un seul signal par apparence, la couleur ou l'élévation. Le code cumule aujourd'hui l'ombre et le fond sur `subtle` et `bold`, ce qu'Atlassian interdit.
- **`subtle neutral` incohérent** : la carte `subtle neutral` utilise `background.neutral.subtle`, alors que toutes les autres couleurs en `subtle` utilisent `subtlest`.
- **Accessibilité de la carte actionnable** :
  - `role="button"` est posé sur une `div`, avec un clavier codé à la main au lieu de React Aria.
  - Rien n'empêche de placer un élément interactif dans une carte actionnable.
  - Il n'existe pas de carte-lien (`href`, lien étendu comme `fr-enlarge-link` du DSFR).
  - Le drag n'a pas d'alternative au clavier.
- **Sélection** : `isSelected` réutilise l'anneau de focus. Il n'y a ni sémantique case ou radio, ni bordure de sélection distincte du focus.
- **Valeurs en dur** :
  - transition 150 ms `ease-in-out` ;
  - opacité de drag 0.6 ;
  - aperçu de drag 160 × 70 px, opacité 0.96 ;
  - `FocusRing borderRadius={4}` ;
  - `min-width: 200px` du chargement.
- **Figma ↔ code** :
  - **Variantes** : Figma propose `neutral`/`outlined`, alors que le code propose `outlined`/`subtle`/`bold` × `color`.
  - **Variables** : les variables `DEPRECATED-card/*` pointent vers `surface/sunken` (avec états) et `surface/raise`.
  - **Rayons** : 16 et 12 px dans Figma, contre 4 px (`radius050`) dans le code.
  - **Élévation** : le survol et le drag sont en elevation-3 dans Figma, alors que le code met l'ombre `small` au survol et une opacité de 0.6 en drag.
  - **Tokens de composant** : aucun token de composant `card` dans `comete-design-tokens`.
- **InputContainer, mélange de familles** : le fond est `background.field.default` au repos et `surface.sunken.default` au survol (`surface.sunken.hovered` retiré en tokens 0.71.0). C'est le seul consommateur des états de `surface.sunken`, et `surface.sunken.pressed` n'a aucun consommateur. Il faut un `background.field.hovered`, ou garder le fond fixe et ne changer que la bordure (à arbitrer).
- **Card bold `comete` / `brand` en `background.*.bold` (non navy)** : le texte blanc est à 4,03:1 au repos dans les deux thèmes, sous AA pour du texte courant. En sombre, `text.inverted` est à 3,60:1 et `icon.inverted` à 2,64:1. ASSUMÉ par Axel le 2026-12-02, comme pour le Button contained comete : rampe inchangée pour le moment.
- **Doc fautive** : la JSDoc de `Bleed` donne l'exemple `<Card color="sunken">`, une couleur qui n'existe pas.

## Suites de la migration sur les tokens 0.52.0 (2026-12-02)

- **`@aexae/comete-icons` lit des tokens dépréciés** : `--icon-default`, `--icon-subtle`, `--icon-subtlest` (17), `--icon-bold`, `--icon-comete-default`, `--icon-brand-default`, les `boldest`, `--icon-day`, `--icon-night` et `--background-cycle-day-bold-default` (8). À migrer dans le dépôt comete-icons (`IconColor`, duotone), puis bump. `IconColor` (`default`, `subtle`, `subtlest`…) devra suivre les niveaux `neutral`.
- ~~**`tools/powerbi-kit/config/theme-tokens.json`** : environ 70 anciens noms. Renommage pris en charge par la session du kit après le merge.~~ Sans objet : kit supprimé (alpha.213).
- ~~**Page Welcome de Storybook**~~ : FAIT en tokens 0.53.0, `--border-on-dark-surface` est de nouveau un token canonique (avec `--border-on-light-surface` et les variantes par couleur).
- **Contraste du texte des boutons contained** (tokens 0.53.0, texte blanc comme dans Figma) : encore sous AA au repos pour comete (4,0), brand sombre (4,0), success et teal sombres (3,6), turquoise (2,5). À arbitrer côté tokens.
- ~~**Branche `breakpoints-navigation`**~~ : FAIT, main fusionné et tokens renommés (alpha.209). La PR #11 des tokens (breakpoints) devra prendre le numéro 0.54.0.

## BottomNavItem sans pastille (2026-11-30)

- **Tokens orphelins** : `--bottom-nav-color-item-background-selected` et `--bottom-nav-radius-item-selected` ne sont plus consommés par le DS. À retirer de `comete-design-tokens` (cassant) ou à garder si la pastille peut revenir. Dans Figma le fond est seulement masqué, pas supprimé, et le rayon reste lié.
- ~~**Figma, découpe du badge**~~ : FAIT le 2026-12-05, anneaux liés à `bottom-nav/color/background`. Dans les variantes `isSelected` et `isOpen`, le contour du `<Badge>` est encore lié à `bottom-nav/color/item/background/selected`. Sans pastille il devrait être lié à `bottom-nav/color/background`, comme dans le code.
- **Figma, description du composant** : elle décrit encore la pastille, cite l'ancien nom `background/selected/subtlest/default` et un disabled en `text/disabled` (le code est en opacité seule).
- **Lisibilité de l'état sélectionné** : sans fond, l'état ne tient plus qu'à la couleur, à la graisse (regular contre medium, écart faible en 10 px) et à l'icône pleine. À vérifier sur appareil, en plein soleil et pour les daltoniens. `aria-current="page"` couvre les lecteurs d'écran.
- **Largeur du libellé** : le medium est un peu plus large que le regular, un libellé à la limite peut se tronquer seulement quand il est sélectionné.
- **Token de graisse** : le libellé lit des primitives (`--font-weight-regular`, `--font-weight-medium`). Un token de composant `bottom-nav.font-weight.item.label.{default,selected}` serait plus conforme à la règle de priorité, à créer avec accord.

## Évaluation React Aria → MUI (2026-12-01)

- **Arbitrage en attente** : évaluation rendue le 01/12, recommandation de ne pas migrer (voir l'échange). Aucune décision prise par Axel à ce stade.
- **`@internationalized/date` en `devDependencies` seulement** : 15 fichiers de `src/` l'importent (hors tests) et `dist/` le référence en import externe (`TimePicker.js`, `TimeCalendar.js`, `MonthCalendar.js`). Une application sous pnpm strict ne le résout que par chance, via `react-aria-components`. À déclarer en `dependencies` (ou `peerDependencies`).
- **API publique calquée sur React Aria** : `isDisabled` (53 déclarations), `onPress` (22), `isOpen`, `isSelected`, `selectedKeys`. Le DS expose les conventions de sa librairie sous-jacente, ce qui rend tout changement de socle cassant pour les applications. À assumer explicitement ou à documenter avant la première consommation réelle.
- **Tests couplés au socle** : 16 fichiers de tests assertent sur les data-attributes React Aria (`data-pressed`, `data-hovered`, `data-selected`…). Ils vérifient le comportement de la librairie autant que celui du DS.
- **`comete_webapp`, licence MUI X à vérifier** : `@mui/x-date-pickers-pro` en `^7.29.4` avec `@mui/x-license-pro` en `^6.10.2`. En v7 le paquet de licence est `@mui/x-license`. Vérifier que la clé est bien posée avec le bon paquet (sinon filigrane et avertissement console) et que la licence couvre la v7.
- **`comete_webapp`, `@mui/lab` sur une préversion datée** (`6.0.0-dev.20240529`) : à remplacer par une version stable.
- **Pas de pont tokens → thème MUI** : `comete_webapp` (MUI 6.5) ne peut pas consommer les tokens Comète autrement qu'à la main. Piste : un `createTheme` généré depuis `@aexae/comete-design-tokens` (thème MUI en variables CSS), livrable indépendant du DS.

## Renommage `subtler` → `subtle`, tokens 0.50.0 (2026-11-27)

- **Applications consommatrices** : toute application qui lit `--background-*-subtler-*`, `--background-selected-subtlest-*` ou qui passe `background="subtler"` à `Bleed` casse en silence (variable CSS non définie, pas d'erreur de build côté CSS). À chercher dans chaque application avant de monter en alpha.206.
- **Storybook de dev et tokens périmés** : un Storybook lancé avant un bump de tokens continue de servir l'ancienne version (constaté : 0.41.0 servi deux jours après, badge au texte hérité). Rien ne le signale. Piste : afficher la version des tokens chargée dans la barre d'outils, ou un garde au démarrage.
- **Variable CSS non définie** : `color: var(--token-absent)` retombe sur la couleur héritée sans erreur. Le garde `cssTokens.test.ts` couvre le code du DS, pas un environnement de dev périmé ni les applications.
- **Branche `docs/figma-mcp-rules`** (autre session, trois commits breakpoints non fusionnés) : elle porte les anciens noms et la version alpha.205. À rebaser sur main, conflits attendus sur les CSS renommés et sur la version.
- ~~**Kit Power BI** : régénéré avec les tokens 0.50.0, sortie non comparée à la version livrée au consultant. À valider avant relivraison (s'ajoute à l'entrée existante sur les écarts de sortie).~~ Sans objet : kit supprimé (alpha.213).
- **Texte sur `bold` en sombre** : toujours sous AA (encre sur palier 600), arbitrage en attente côté tokens.

## QuickActionsMenu, BottomNav et bump tokens 0.47.0 (2026-11-26)

- **Fond de l'item, `surface` ou `background`** : `--quick-actions-menu-item-color-background-default` pointe vers `surface.default`, et les états survolé et pressé vers `background.neutral.subtlest.*`. On attend l'arbitrage d'Axel sur la doctrine (une surface n'est pas cliquable). Le point est aussi signalé dans la table de renommage des tokens.

- **Épaisseur des anneaux de focus en dur** : `FocusRing` (`2px` dans `box-shadow`) et `Button` (`outline: 2px`) n'ont pas de token d'épaisseur. Créer un `border-width.focus` (accord d'Axel requis) et le lier aussi dans Figma, où les variantes `focused` sont sur `size025`.
- **Figma, pastille de `<QuickActionsItem>`** : cadre local `tile` lié aux fonds `*/subtlest`, pas une instance d'`IconTile` comme dans le code. Instancier `❖ IconTile` (`medium`, `circle`), refait le 2026-12-19, une fois la bibliothèque publiée.
- ~~**Badge**~~ : FAIT le 2026-12-05 (`❖ Badge` sur `badge/*`). Le `<Badge>` de la BottomNav (Figma) restait sur `-DEPRECATED-badge/*` (padding, rayon, largeur minimale). Le Badge n'a pas encore de tokens de composant.
- **Texte sur `bold` sombre** (tokens 0.45.0) : sous AA pour plusieurs familles, Button contained compris. Arbitrage d'Axel en attente côté tokens. Le DS embarque ces valeurs depuis alpha.203.
- **Card bold comete et brand en sombre** : passées en texte inversé (encre 950 sur palier 200). Rendu à vérifier dans Storybook en thème sombre.
- **Apparition des items de QuickActionsMenu** : `translateY(var(--space200))` utilise un espacement pour une distance d'animation. Acceptable, mais pas de token de mouvement dédié.

## Button inverted (2026-11-25)

- ~~**Anneau de focus sur surface inversée**~~ : FAIT, `button.color.focus.border-inverted` (tokens 0.43.0, alpha.202, Figma compris).
- **État selected** d'un Button inverted : garde la pastille bleu clair standard (`button.color.selected.*`). À valider visuellement sur surface inversée.
- ~~**Figma, liaisons du ❖ Button**~~ : FAIT (audit du 25/11 sur les 3150 variantes). Libellés iconOnly (888) et link subtle/subtlest pressed (6) reliés à leur token, icônes alignées sur la règle du code (contained critical en `on-dark-surface`, inverted), fonds selected des link brand et accents sur `button/color/selected/background/default`. Fond, bordure, focus, opacité disabled, tailles, marges, rayons et spinner : conformes.
- **Figma, audit reproductible** : les icônes masquées d'une variante n'exposent leurs calques qu'une fois affichées. Un script d'audit doit les afficher le temps de la lecture (environ 1 s par variante).

## Audit des usages de tokens dans le code (2026-11-25)

Aucun `var(--…)` vers un token inexistant ni déprécié dans `src/` et `storybook/` (hors gabarits
dynamiques `--space${n}` et fixtures de test). Écarts restants :

- ~~**Card bold `comete` / `brand` actionnable**~~ : TRANCHÉ le 2026-12-02, le navy cliquable est permis (voir DECISIONS). Fond navy (`*-boldest-*`, survol et pressé
  compris) alors que la décision du 19/11 dit « navy jamais sur une surface interactive ». À
  arbitrer : garder l'exception ou passer en `*-bold-*` quand la carte est actionnable.
- ~~**Warning : code et Figma divergent**~~ FAIT alpha.200 (tokens 0.41.0) : toute la famille
  warning est en `orange` comme dans Figma.
- **Primitives en direct** (remplacées composant par composant, pas de chantier global) : `Skeleton` (`--black-8` / `--white-8` avec bascule de thème
  manuelle, à remplacer par un token sémantique), `ScrollArea` (`--grey-solid-500`, écart
  documenté en attendant la rampe de remplissage).
- **Couleurs brutes** (idem, composant par composant) : ~~`Drawer`~~ (fait, alpha.247, `--drawer-stack-*`), `TimeDrumPicker`
  (`rgba(0, 0, 0, …)` dans un masque, acceptable si c'est de l'alpha de masque seulement).
- **Dimensions en dur** dans les composants (à traiter plus tard, décision d'Axel du 25/11) : `ModalDialog` (largeurs max 320 à 968 px,
  `min-height: 48px`), `Menu` (320, 56, 36 px), `Calendar` (280, 240 px), `Card` (200 px),
  épaisseurs de bordure et de focus en 1 ou 2 px partout (aucun token `border-width`
  sémantique), points de rupture 600 / 768 / 1200 px en dur dans les `@media` (pas de token
  utilisable en media query CSS).

## Figma : écarts relevés en construisant « ◆ Exemples de pages » (2026-11-24)

Page créée : écrans surface default (formulaire), sunken (tableau de bord), raise (panneau de
détail) et overlay (modale), en instances du DS. Écarts des composants Figma rencontrés :

- **Card** : variantes `neutral` / `outlined` alors que le code a `outlined` / `subtle` / `bold`
  et `color`. `neutral` est liée à `DEPRECATED-card/color/background/neutral` → `surface/sunken`,
  donc invisible sur une page sunken. Aucune élévation sur la variante par défaut. Le slot de
  contenu est à hauteur fixe (72 px) : il faut le passer en hug à chaque instance.
- **ModalDialog** : ~~le booléen `isBlanketHidden` est inversé~~ (corrigé par Axel dans Figma le 2026-12-04). À `true` (valeur par défaut), le
  voile est affiché, à `false` il est masqué. Renommer la propriété (`showBlanket`) ou inverser
  sa liaison. Pas d'étirement de la boîte au redimensionnement (largeur fixe, vérifié le
  2026-11-24).
- **Field** : le slot `{children}` accepte un TextField mais ignore un Select (swap sans effet
  ni erreur). Le TextField imbriqué ne remplit pas la largeur du Field.
- **Menu** : sans fond propre (la surface est portée par Popover), contenu d'exemple
  (« Option », « Heading item ») à remplacer. À documenter ou à corriger.
- **TextField** : l'état `filled` affiche une bordure bleue de focus. L'état rempli au repos est
  `rest`, nom peu parlant à côté de `filled`.

## Audit des stories : tokens et composants hors DS (2026-11-24)

Corrigé dans la PR « welcome boldest » : tokens inexistants (Icon `--border-focus`,
`--border-success`, Divider/Grid `--font-size-ui-sm`, GuidelinesAnatomieListe `--radius-100`,
Couleur `--text-brand`), bloc d'aide Welcome passé sur `Card bold comete`, pastilles Personas sur
`IconTile`, tuile d'appIcon maison retirée, opacités du hero tokenisées. Reste :

- ~~**Token `--border-on-dark-surface`**~~ : FAIT (tokens 0.39.0), filets du hero Welcome dessus.
  Manquent encore `--border-on-light-surface` et toute la famille `background` en
  `on-*-surface`. Variable Figma `border/on-dark-surface` : FAITE (collection semantics).
- ~~**Bouton « Écrire sur Teams »**~~ : FAIT, `color="comete"` (choix d'Axel).
- ~~**Avatars du bloc d'aide**~~ : FAIT, `color="neutral"`.
- **`.heroAccent`** (Welcome) : un token de fond (`--background-warning-bold-default`) sert de
  couleur de texte.
- **Typography.stories** : valeurs de line-height recopiées à la main et fausses (H1 36 au lieu de
  40, H3 28 au lieu de 32, Body M 20 au lieu de 18). Lire la valeur calculée. La page n'utilise
  aucun composant DS (onglets, encart, titres) et ~130 px en dur.
- **Explorateurs ~~Tokens~~, Logo, Illustration, Icon** : `<input type="search">`, `<button>` et
  onglets maison au lieu de `SearchField`, `Button`, `Tabs`, `ToggleButtonGroup`. ~~~135 px en dur
  dans Tokens.stories~~ (FAIT : explorateur de tokens refondu sur les composants du DS, 100 %
  tokens). Reste Logo, Illustration, Icon. ~~`--text-disabled` (déprécié) affiché sans mention~~ (remplacé par l'exemple `opacity-disabled`, alpha.210).
- **Breadcrumbs.stories:170** : bouton custom `outline: none` sans FocusRing (pas de focus
  clavier visible).
- ~~**CalendarCell.stories** : recopie les styles du composant~~ (FAIT alpha.270, rend le vrai
  `CalendarCell`).
- **Divers** : Statut (Stack bordé → Card outlined), Table (h3 stylé, point d'état en token de
  texte), Tag (points 8 px en dur), Stepper (`<button>` natif), `_guidelines` CodeChip → `Code`,
  PageTemplates.module.css (`rgba(255,0,76,…)`), `_rechercheGlobale` (repli `#fff3b0` inutile),
  démos sur fond sombre en px (Badge, Heading, Hero, Spinner, Text), échafaudages
  `div style={{display:"flex", gap: 12}}` au lieu de Stack/Cluster dans une quinzaine de stories,
  `<Icon size>` surchargé (~25 occurrences).
- **`customTheme.ts`** (manager Storybook) : 4 hex absents des tokens (#22427c, #39558a, #7488ab,
  #e9effa), le navy des tokens est #1e3661.
- **`--page-gutter`** : custom property interne de Page utilisée dans 7 stories, API non
  documentée.
- **Composants src** : ~~tokens `--*-disabled` dépréciés~~ (FAIT alpha.210, opacité). CalendarCell.module.css:133 pose `--border-comete-bold`
  en fond.
- ~~**ADR 0001**~~ : FAIT, addendum `boldest` et `on-dark-surface`.

## Navs, Banner, Button link (2026-11-20)

- ~~**Easing de la pastille glissante**~~ : FAIT, `easing.emphasized` (tokens 0.37.0, alpha.197).
- ~~**BottomNav, item ouvert (`isOpen`)**~~ : validé par Axel. La BottomNav n'a plus de pastille glissante (réduction / agrandissement par item, alpha.197).
- ~~**Snackbar `discovery`**~~ : FAIT, `announcement` (alpha.197, Figma compris).
- ~~**`--text-link-default`**~~ : FAIT, `Text color="link"` retiré (alpha.197).
- **Tokens `text.link.*`** : plus lus par aucun composant du DS. À déprécier puis retirer dans comete-design-tokens et dans Figma (vérifier d'abord les apps consommatrices).
- **Figma, variables `DEPRECATED-snackbar/color/discovery/*`** et `DEPRECATED-section-message/color/discovery/*` : plus liées à la Snackbar. Les autres variantes de la Snackbar restent liées à `DEPRECATED-snackbar/*` : à rebasculer vers les tokens de thème ou une couche `snackbar` propre.
- **Storybook, neutralisation des liens** : `preview.tsx` annule tout clic sur un lien `href="/…"` dans le document Storybook. Une future story qui voudrait tester une vraie navigation devra intercepter elle-même.
- **SideNav `:has()`** : les fonds survolé et appuyé de l'item sélectionné passent par `:has()` sur la pastille. Navigateurs sans `:has()` (avant 2023) : fond par défaut au survol, sans casse.

## Icon : couleur `on-comete` et liste du control (2026-11-20)

- ~~**comete-icons** : `IconColor` n'a pas de valeur `on-comete`~~ : FAIT, `on-dark-surface` en
  comete-icons 0.13.0. Card garde l'override `--icon-default` pour couvrir toutes les icônes enfants.
- ~~**Storybook Icon** : la constante `COLORS` est recopiée à la main~~ : FAIT, `ICON_COLORS`
  exporté par comete-icons 0.14.0 et consommé par la story.

## Surface vs background : reliquats (2026-11-20)

- ~~**`--background-default-*`** : nom trompeur depuis la doctrine~~ : FAIT, `--background-field-default` et `--surface-inverted` (tokens 0.36.0, alpha.196).
- **Autres contrôles à auditer** : tout `--surface-*` consommé par un composant qui n'est pas un
  contenant (InputContainer en hovered utilise `--surface-sunken-hovered` : champ ou surface ?).

## Tokens de composant Banner, Page, SideNav, BottomNav (2026-11-20)

- **Écarts Figma / code à trancher** : détail dans `comete-design-tokens/TODO.md` (fond et
  bordure du SideNav, ligne de description, titre de section, logo, fond de la barre
  compacte de PageBar). Reste en dur : la transition `100ms ease` du SideNav.
- **Surcharge de couleur d'icône par classe interne** : Banner et BottomNav colorent l'icône
  via `:global(.comete-icon--*)` ou `:global(svg)`, comme l'Avatar. Fragile si comete-icons
  renomme ses classes.
- **Fonds bold qui suivent le thème** (success, information, discovery, announcement) : texte
  en `text.inverted`, encre foncée en sombre. Lisibilité à vérifier fond par fond, comme
  pour critical.
- ~~**Icon `color="disabled"`**~~ : FAIT alpha.210, l'Icon garde sa couleur dans un champ désactivé, InputContainer estompe le champ. `IconColor` garde la valeur `disabled` (comete-icons), à retirer quand plus personne ne la passe.

## Fiabilité / qualité

- **Polices : chargement à la charge des applications** (2026-11-19)
  Les tokens 0.29.0 ne gardent que Noto Sans (`--font-family-primary`) et Noto Sans
  Mono (`--font-family-code`), sans famille générique de repli. Le DS ne charge
  aucune police : Storybook les charge depuis Google Fonts (avant, il chargeait
  Poppins alors que le token pointait sur Noto Sans, donc le rendu dépendait des
  polices installées sur le poste). Chaque application doit charger les deux
  familles, sinon le navigateur retombe sur sa police par défaut. `Code` ajoute
  `monospace` en repli. Pistes : documenter le chargement dans le README, ou
  embarquer les polices (`@fontsource`) dans le paquet. Google Fonts envoie l'IP
  du visiteur à Google (point RGPD à valider pour les applications).

- ~~**comete-icons : couleurs `brand` et `comete` cassées** (2026-11-19)~~ corrigé dans
  comete-icons 0.12.0 (`--icon-brand-default`, `--icon-comete-default`, ajout de
  `brandBoldest` et `cometeBoldest`), consommé par le DS depuis alpha.190.

- **Couleurs de marque après tokens 0.26.0 (2026-11-19)**
  - ~~`BottomNav.Action` sur `brand-bold`~~ fait (alpha.186) :
    `--background-comete-bold-default`. Reste : le FAB n'a pas d'état hovered /
    pressed en CSS (fond fixe), à ajouter avec `--background-comete-bold-hovered/pressed`.
  - ~~Figma ≠ repo sur les valeurs `comete`~~ fait (tokens 0.27.0) : Figma réaligné sur
    le code, `border/brand` sans suffixe déprécié dans Figma.
  - **Or (`comete.yellow`)** : la page Welcome consomme des primitives brutes
    (`--comete-yellow-300/400/700/950`) faute de rôle sémantique d'accent. À migrer
    quand le rôle existera (lot C).
  - **Surfaces** : hiérarchie `background.surface.*` incohérente (voir TODO tokens).

- **Button et Avatar : tokens restructurés, Figma rebuild et migrations faits (2026-11-19).**
  Restes :
  - ~~**Disabled en opacité pour les 24 autres composants**~~ : FAIT alpha.210 (25 composants, garde générale des tokens dépréciés). Restes : opacité imbriquée possible quand un composant désactivé en contient un autre désactivé par sa propre prop (Checkbox dans un item de Menu ou de List désactivé, Card désactivée contenant un Button désactivé). Le Button désactivé par un champ (InputContext) ne s'estompe pas deux fois. Vérification visuelle light et dark de chaque composant à faire dans Storybook. Dans Figma, Checkbox, TextField, Tabs (au moins) rendent encore le disabled avec les variables `DEPRECATED-*` grises : à repasser en opacité pour que Figma et le code rendent pareil.
  - **Anneau de l'AvatarGroup** : défaut code `--background-surface-default` (suit le
    thème), Figma en #FFFFFF brut (faux en thème sombre, à surcharger par instance).
  - **Variables obsolètes restantes** dans le ❖ Avatar : `DEPRECATED-badge/*` (badges)
    et `DEPRECATED-focus-ring/*` (focus ring).
  - **Guidance ❖ Avatar** : le tableau mentionne encore les apparences round / square.
  - **Table Figma** : les avatars de la colonne User sont des avatars small redimensionnés
    à 14 px (surcharge héritée de l'ancien set).
  - **Rendus changés pour les consommateurs** : icône d'avatar colorée, une lettre en
    small, link-subtle neutral plus foncé au repos, selected sans anneau (sauf sur photo).
- **AutosaveIndicator absent du DS.** Le composant existe dans Figma (default / success /
  critical, desktop et mobile) et ses tokens `--autosave-indicator-*` existent, mais pas
  de composant React. À créer si les produits en ont besoin (un `Switch` documente déjà
  un usage d'enregistrement automatique).

- ~~**Button touch : padding-x hors de `control/padding-x/touch`**~~ fait (2026-11-18) :
  `control/padding-x/touch` à 16 px pour tous les contrôles, Button aliasé (tokens 0.22.0).
  Effet de bord : les champs touch gagnent 4 px de padding horizontal, à valider à l'œil.

- ~~**Spinner : pas de composant `Spinner` dans le code**~~ fait (2026-11-18), non livré.
  Restes :
  - **Livraison en deux temps** : tokens 0.23.0 à publier avant le DS. En local, le CSS
    des tokens est copié à la main dans `node_modules` (écrasé par tout `pnpm install`).
  - ~~**`DEPRECATED-spinner/*`** encore présentes dans Figma~~ supprimées (2026-11-18),
    aucun usage dans le fichier.
  - **`--spinner-color-default`** n'est consommé que par Figma : en code, `inherit` prend
    `currentColor`. À garder tant que Figma en a besoin (pas de `currentColor` en Figma).
  - **Comète : poids et fil principal.** Tracé animé d'environ 29 Ko par instance
    dans le DOM : à surveiller dans une liste. Animation SMIL sur le fil principal :
    peut saccader si la page est très chargée. Figma aligné le 2026-11-18 (4 poses
    clés, variantes `appearance=comete`).
  - **Apparence `comete` (jaune) : contraste insuffisant sur fond clair.**
    `#f8bf01` sur blanc ≈ 1,7:1, sous le seuil de 3:1 des composants graphiques
    (WCAG 1.4.11). À réserver aux fonds foncés ou aux usages où un libellé annonce
    déjà le chargement. Tokens `--spinner-color-comete-{light,dark}` et variables
    Figma `spinner/color/comete/*` créés (approuvés le 2026-11-18).
  - **Le ❖ Spinner Figma n'a pas de taille 32 px** : l'instance du Button touch est
    redimensionnée par variable.
  - **Champs `TextField` / `Select`** : spinner fixe à 16 px quelle que soit la densité.
    À aligner sur `--control-icon-*` si voulu.

- **Button : contrôles visuels à faire** (2026-11-18)
  Icônes à 24 px en default et 32 px en touch, labels Body/S et Body/L : vérifier les
  icon-only (icône 24 dans 32, 32 dans 48) et le compact en Body/S (12 px, lisibilité).
  Les styles `Body/M/Medium Underline` (lh 18) et `Body/M/Medium` (lh 20) divergent :
  les nouveaux styles S et L suivent le Medium de leur taille.

- ~~**Figma ❖ Button rebuild : variantes manquantes vs le code**~~ fait (2026-11-16, reporté le
  05/12/2026 depuis `journal-2026-11-15`) : symétrie complète (2940 variants), les 4 instances
  repliées sont repointées, ancien set `213:725` supprimé. Restes, tous traités depuis :
  - ~~Tokens `--control-icon-*` 20 / 24 / 24~~ fait (2026-11-18) : tokens 0.21.0 à 16 / 20 / 24.
  - ~~Correctif `.icon`~~ livré en alpha.177 (PR #356).
  - ~~Spinner `loading` non tokenisé~~ fait (2026-11-18) : composant Spinner et tokens spinner.
  - ~~Padding horizontal touch 16 vs 12~~ fait (2026-11-18) : retour dans l'échelle `control`.
  - ~~Chromatic « UI Tests » en attente de quota~~ : Chromatic retiré le 25/11/2026.

- ~~**Figma ❖ Button rebuild : link focus à souligner**~~ fait côté Axel (2026-11-15)
  `appearance=link, state=focus` (iconOnly=false) est maintenant `Body/M/Medium
Underline`, aligné sur le code (underline en hover/pressed/focus).
  ~~Reste mineur : `link, state=default, iconOnly=true` encore en style `Underline`~~
  fait (2026-11-15) : tous les labels icon-only (masqués) uniformisés en
  `Body/M/Medium`, y compris `link` / `link-subtle` et les clones compact/touch.
  Tous reliés à la propriété `✏️ label` (les clones l'avaient perdue).

- ~~**Page : gouttières code désynchronisées de Figma**~~ fait (2026-11-10)
  Gouttière unifiée côté code : `--page-gutter` responsive (12 px par défaut,
  24 px en `min-width: 1200px`) appliquée à `.bar`, `.toolbar` et `.body`,
  `--page-header-gutter` supprimé. Description du ❖ Page dans Figma réalignée
  sur la géométrie réelle (12/12/24). Build + 1353 tests + lint verts.

- **Rebuild Button Figma : styles de label par variant (2026-11-10, en cours)**
  Bug Figma : le style de texte se propageait entre variants partageant la propriété
  liée `characters`. Fix appliqué sur `19940:889` : **détacher** `characters` des 910
  labels puis assigner les styles par variant (link `Underline`, link-subtle
  `Underline Subtle`, reste + selected `Body/M/Medium`). Coexistence OK, tokens de
  couleur préservés. **Reste** : Axel vérifie, puis **recréer la propriété `label`
  (TEXT) et la réassigner** aux 910 labels (actuellement le texte n'est plus éditable
  via propriété). La migration des ~1150 instances cible toujours `19940:889`.

- **Stories Storybook : libellés de variantes (2026-11-09)**
  Helper `Labeled` / `LabeledRow` / `Legend` (`stories/_labeled.tsx`) généralisé et
  légendes homogénéisées (12 px, `--text-subtle`, sous l'instance). Restes :
  - **Valeurs non brutes** : `Tag` AllColors (« Purple », « Blue Grey » pour
    `accentPurple`, `accentBlueGrey`), `Select` AllStates, `Heading`/`Hero` Align et
    `CalendarCell` (libellés français) : jugés auto-descriptifs, pas relabellisés.
  - **`Banner` AllAppearances** en layout `fullscreen` : le libellé est collé au bord
    gauche du viewport, pas de gouttière.
  - **Fonds sombres des variantes `inverted`** : `Icon` garde
    `--background-brand-bold-default`, `Logo` garde `--background-default-inverted`,
    `Badge` cutout utilise `--background-neutral-bold-default`. Trois tokens pour un même
    rôle « tuile sombre de démo » : unifier si l'on veut une homogénéité stricte.
  - **`Tag` FullMatrix** : l'en-tête de shape a perdu sa hiérarchie (même style que
    l'en-tête d'appearance).
  - **`clip-path` en attribut JSX** : corrigé dans les sources de `comete-icons`
    (générateur + 20 icônes) et `comete-illustrations` (générateur + 2 illustrations),
    non commité ni publié. Reste : livrer les deux paquets (tag → CI) puis bumper le DS
    et le Storybook. Côté icônes, le dossier local `svg/` contient des SVG bruts non
    optimisés : `pnpm generate` seul produit des couleurs hardcodées, toujours passer par
    `pnpm pipeline` (sync → optimize → generate → build).
  - **Fragilités hors périmètre** : `ScrollArea.stories.tsx` utilise `React.ReactNode`
    sans import de `React` ; `ProgressIndicator` WithNavigationButtons appelle
    `useState` dans un `render` anonyme (règle des hooks respectée par chance).
  - **`comete-illustrations` : `pnpm lint` (biome) échoue** sur le formatage de
    `.claude/settings.local.json` (préexistant, hors de la correction clip-path).

- **`Button` link / link-subtle en texte pur + couleur link (2026-11-09)**
  Faiblesses relevées après le passage de `link` à `--text-link-*` et le retrait
  des fonds hover/press sur `link` / `link-subtle` :
  - **Accessibilité** : `link` par défaut (#0076d8) sous le seuil AA sur les fonds
    `comete-subtlest` / `information-subtlest` (3,9:1), cf. la note « Lien sur fond
    comete-subtlest » plus bas. Un bouton `link` posé sur ces surfaces est concerné.
  - **Couleur d'icône de `link` par défaut** : `resolveIconColor` renvoie encore
    `default` (icône sombre) alors que le texte est maintenant bleu link. Pas de
    régression interne (aucun bouton `link` interne n'a d'icône), mais mismatch
    possible côté consommateur. Correctif propre = couleur d'icône `link` dédiée
    dans `@aexae/comete-icons` (repo séparé, création de token à approuver), ou
    mapper `link`+`default` sur `information` en attendant (approximation).
  - **Feedback des liens sémantiques** : hover/press sans fond, feedback via
    épaississement du soulignement uniquement (pas de token de texte survolé par
    couleur sémantique). À valider visuellement en Storybook.
  - **État `selected` de `link-subtle`** : conserve volontairement une puce de fond
    (`background-selected-subtlest-*`), car la consigne ne visait que hover/press.
    À rouvrir si un texte pur est voulu aussi en `selected`.
  - **Contraste des couleurs `subtle` / `subtlest` sans fond** : depuis le retrait
    du fond au repos (apparence `contained`), le texte `--text-subtlest` repose
    sur le fond de page. À vérifier sur fonds clairs et sombres (seuil AA 4,5:1) ;
    `subtlest` est volontairement peu contrasté et peut passer sous le seuil hors
    contexte bouton-icône. Usage à cadrer dans les guidelines (réservé IconButton).
  - ~~**Pilote tokens Figma `Button-test`** : variables `button/link/*/background/*`
    à retirer, `button/link/default/text/*` à pointer vers `text/link/*`~~ fait
    (2026-11-09) : 4 variables de fond `link` supprimées, `link/default/text/{default,
hovered}` repointées vers `text/link/{default,hovered}`, ajout de
    `button/link/default/text/pressed` -> `text/link/pressed`, spécimens
    comete/critical hover+press vidés de leur fond. Validé en capture (clair/sombre).

- **Storybook GitHub Pages : chunks supprimés à chaque déploiement** (2026-10-23)
  `deploy-pages` remplace tout l'artefact à chaque push sur `main` : les anciens assets
  hashés disparaissent. Un onglet ouvert (ou un `iframe.html` en cache, max-age=600)
  échoue avec "Failed to fetch dynamically imported module". Palliatif ajouté :
  rechargement auto sur `vite:preloadError` (`storybook/.storybook/preview-head.html`).
  Limites : pendant les 10 min de cache HTTP, le rechargement peut resservir l'ancien
  `iframe.html` (la garde de 30 s évite la boucle, l'erreur peut alors rester affichée).
  Pistes : conserver les assets du déploiement précédent (déploiement via branche
  `gh-pages` sans nettoyage, ou fusion de l'ancien `assets/` dans l'artefact) ;
  déployer moins souvent (sur tag de release plutôt qu'à chaque push).

- **Fallbacks des tokens `--control-*` codés en dur dans les CSS Modules** (2026-10-21)
  `Button.module.css` et `InputContainer.module.css` écrivent
  `var(--control-height-touch, var(--size600))` (idem radius, icon, padding).
  Le fallback recopie la valeur actuelle du token de `comete-design-tokens`.
  Si le token change de valeur, le fallback diverge sans bruit.
  ~~Piste : test d'existence des tokens consommés~~ fait (`src/tokens/cssTokens.test.ts`).
  Reste : retirer les fallbacks devenus inutiles (la garde détecte un token disparu).

- **Noms de tokens construits dynamiquement non vérifiés** (2026-10-21)
  `Stack`, `Cluster`, `Grid`, `Bleed` composent `var(--space${gap})` dans le TSX. La garde
  d'existence ne peut pas les vérifier statiquement. Piste : test qui itère sur les valeurs
  du type `Space` et vérifie que chaque `--space<valeur>` existe dans les tokens.

- ~~**`--radius125` : correctif Avatar en attente de publication**~~ fait, tokens 0.19.0 (2026-10-21)

## Environnement

- ~~**`NPM_AUTH_TOKEN` du shell sans accès à `@aexae/comete-logos`**~~ fait (2026-10-21) :
  `~/.zshrc` exporte `$(gh auth token)`, ancien PAT retiré des `.env` et de `~/.npmrc`,
  puis révoqué sur GitHub (2026-10-23).

- **`node_modules` désynchronisé du lockfile** (2026-10-21)
  Tokens 0.13.2 installés alors que le lockfile demandait 0.17.0. Les tests tournaient
  contre une vieille version des tokens. Piste : `pnpm install --frozen-lockfile` en
  pré-test local, ou un check de version dans `test.setup.ts`.

- **Storybook 11 : à évaluer à la sortie stable** (2026-11-19)
  La page « What's new » annonce Storybook 11 en bêta, sortie stable prévue en décembre 2026.
  Intérêts pour ce dépôt : skills officiels pour agents (`component-docs`, `write-stories`,
  `test-stories`, `ui-review`) utilisables sans Storybook lancé, CLI `storybook tools`,
  docgen React via `react-component-meta`, stories typées en CSF 4 (codemod, CSF 3 conservé).
  Ne pas passer à la bêta : version majeure avec changements cassants, alors que la 10.6.7
  vient d'être stabilisée. À la sortie stable, vérifier la compatibilité de
  `@storybook/addon-designs` et des tests de stories.

- **CI : `playwright install --with-deps` dépend des miroirs Ubuntu** (2026-11-19)
  Le job « Lint, Test & Build » a échoué deux fois de suite sur la PR #360 (miroirs
  `azure.archive.ubuntu.com` et `security.ubuntu.com` en 503 ou injoignables) avant de
  passer au troisième essai. Pistes : exécuter le job dans l'image Docker officielle de
  Playwright (navigateurs et dépendances système préinstallés), ou mettre en cache
  `~/.cache/ms-playwright` et n'installer les dépendances système qu'en cas d'échec.

- **`storybook/.claude/settings.local.json` : `bypassPermissions` + `Bash(*)`** (2026-11-19)
  Dans le dossier `storybook/`, Claude Code exécute toute commande sans confirmation
  (`git push`, `git tag`, `rm -rf`…). Seuls `pnpm publish` et `npm publish` restent en
  `ask`. Pistes : repasser en mode par défaut avec une liste `allow` ciblée, ou ajouter en
  `ask` / `deny` les commandes à risque (`git push*`, `git tag*`, `rm -rf*`,
  `gh pr merge*`). Fichier local ignoré par git (`**/.claude/`), donc propre à ce poste.

- **ESLint 10 bloqué par `eslint-plugin-react`** (2026-11-19)
  Essai fait : avec `eslint` 10.15.0, le lint plante (`contextOrFilename.getFilename is
not a function` dans `eslint-plugin-react` 7.37.5, sa dernière version).
  `eslint-plugin-jsx-a11y` 6.10.2 ne déclare pas non plus ESLint 10. On reste en 9.39,
  signalée « no longer supported » à l'installation. À retenter quand les deux plugins
  publient une version compatible, ou en remplaçant `eslint-plugin-react` par
  `@eslint-react/eslint-plugin`.

- **Peer `@aexae/comete-design-tokens` trop étroit dans icons et logos** (2026-11-19)
  `comete-icons@0.11.1` et `comete-logos@0.15.0` déclarent `^0.17.0`, qui en 0.x ne
  couvre que 0.17.x. D'où l'avertissement `pnpm peers check` avec les tokens 0.23.0.
  Le correctif est dans ces deux dépôts (peer en `>=0.17.0`) et demande une publication
  de chacun. Rien à faire côté DS.

- ~~**`tools/powerbi-kit` figé sur logos 0.12.4 et tokens ^0.13.0** (2026-11-19)~~ Sans objet : kit supprimé du dépôt le 2026-12-02 (alpha.213, demande d'Axel). Historique conservé ci-dessous.
  Complément (2026-12-02) : tokens 0.52.0 renomme textes, icônes et bordures, anciens
  noms en alias dépréciés. Le mapping du kit (`config/theme-tokens.json`, ~70 entrées)
  devra migrer vers les nouveaux noms au dégel, en une passe avec la migration logos
  ci-dessous. Accord inter-sessions : le kit reste hors de la branche de migration DS,
  la passe se fera ensuite ici. FAIT (2026-12-02) : passe 0.52 du kit faite sur la branche
  `powerbi-kit-tokens-052` (poussée, PR à ouvrir : création refusée par le classifieur de
  permissions). Reste de l'entrée toujours valable pour le dégel LOGOS (0.12.4). NOUVEAU point :
  le disabled du bouton Power BI repose sur --text-disabled et --background-disabled-default,
  dépréciés en 0.52 au profit d'une opacité par composant sans équivalent Power BI : arbitrage
  design Axel nécessaire (hex figés, dépréciés tolérés, ou token plat à demander).
  Essai de passage en `latest` annulé : logos 0.15.0 a renommé l'apparence `inverse` en
  `inverted`, `tsc` échoue dans `src/logos.ts`. Le kit lit aussi les classes CSS internes
  des logos et les noms de tokens : une migration demande de revérifier les sorties
  (`pnpm verify`, PNG, thème). Tant qu'il reste figé, le second avertissement de peers
  (tokens 0.13.2) persiste.
  Complément (2026-12-02, tokens 0.54.0) : le kit (épinglé 0.53.0) n'est pas impacté par
  la suppression de la palette `--yellow-*` (il utilise `--comete-yellow-*`, conservée)
  ni par le passage de blanket en token de composant (non utilisé, noms inchangés).
  En revanche les nouvelles valeurs `--dark-grey-solid-50/100/200` assombrissent les
  surfaces du thème SOMBRE généré (le mapping du kit référence surface-default et
  surface-sunken-default) : le bump 0.54 du kit changera la sortie dark, go d'Axel requis
  (le livrable actuel est le thème clair).
  Complément (2026-12-02, tokens 0.55.0) : sans effet sur le kit, même après bump. Les
  tokens modifiés (surface-raise-*, surface-overlay-default sombre, Banner, Avatar)
  n'apparaissent pas dans le mapping.

- **`src/vitest-jest-dom.d.ts` : rustine de typage à retirer** (2026-11-19)
  `@testing-library/jest-dom` (6.9 comme 7.0) n'est pas typé pour Vitest 5. Le fichier
  rebranche les matchers DOM sur `Matchers<R, T>`. À supprimer dès que jest-dom suit.

- **Node local 25 hors plage supportée par Vitest 5** (2026-11-19)
  Vitest 5 annonce `^22.12 || ^24 || >=26`. Tout tourne en 25.8.1 et la CI est en 22,
  mais le poste local est sur une version impaire non LTS. Piste : passer en Node 24.

- **TypeScript 7 bloqué, on s'arrête en 6.0** (2026-11-19)
  `typescript-eslint` 8.73 exige `<6.1.0`. TypeScript 7 (réécriture native) demande
  aussi de vérifier `tsup` (bundle des `.d.ts`) et `typed-css-modules`. À retenter
  quand `typescript-eslint` l'annonce.

- **Dist produit par Vite 8 (Rolldown) : écarts à surveiller** (2026-11-19)
  CSS et exports publics identiques à ceux de Vite 7 (comparaison fichier à fichier),
  `publint` vert. Trois écarts : les chunks de locals s'appellent `X.module.js` (avant
  `X.module.css.js`), le JS pèse environ 13 % de plus (commentaires JSDoc conservés,
  `minify: false`), et les 4 barrels d'entrée n'ont plus de sourcemap. Non testé dans
  une application consommatrice : à valider sur une alpha avant diffusion large.
  Piste poids : retirer les commentaires à la sortie (`output.comments` de Rolldown).

- **Node local 25 hors plage de `tsup` 9 et `jsdom` 31** (2026-11-19)
  Comme Vitest 5, ils annoncent `^22 || ^24 || >=26`. Tout tourne en 25.8.1, la CI est
  en 22. Raison de plus pour passer le poste en Node 24.

- **`@testing-library/jest-dom` 8 disponible** (2026-11-19)
  Installé en 7.0.1 (la 8.0.0 est trop récente pour `minimumReleaseAge`). À essayer :
  elle pourrait rendre `src/vitest-jest-dom.d.ts` inutile.

- **`toHaveStyle` peu fiable sous jsdom 31 pour les tokens** (2026-11-19)
  `getComputedStyle` résout désormais les `var()` (token absent en test = `0px`) et
  convertit les `rem`. Quatre assertions (FocusRing, ScrollArea) lisent maintenant le
  style inline. Règle pour les prochains tests : `element.style.x` pour une valeur
  posée en inline, jamais `toHaveStyle` avec un `var()`.

- **Chromatic retiré du dépôt (25/11/2026) : nettoyage restant hors dépôt**
  Workflow, addon, dépendance, configuration et secret GitHub `CHROMATIC_PROJECT_TOKEN`
  sont supprimés (voir `DECISIONS.md`). Reste à faire côté chromatic.com, par un admin :
  - supprimer les deux projets (`aexae`, appId `685bae95…`, et l'ancien projet du compte
    personnel, appId `69bb5bbd…`). Un token de projet a été commité en clair dans
    `storybook/chromatic.config.json` à partir du 19/03/2026 et reste dans l'historique
    git : seule la suppression du projet (ou la régénération du token) l'invalide.
  - retirer la ligne `CHROMATIC_PROJECT_TOKEN` des `.env` locaux.
  - conséquence assumée : plus aucune détection de régression purement visuelle. Les 615
    play functions en Chromium ne couvrent que le comportement et quelques mesures. Piste
    si le besoin revient : captures Playwright (`toHaveScreenshot`) sur un jeu réduit de
    stories, sans service tiers ni quota.

## Emails (relevé sur le modèle « RFE point d'étape », 2026-10-21)

Motifs utilisés dans les emails clients sans équivalent dans le DS. Le modèle
de référence est dans SharePoint › 7-Communication › `_Marque & Charte Comète/Emails/`.

- **Liste à puces éditoriale**
  `List` est une liste d'interface (`ListItem`, `ListItemIcon`, `ListItemText`) et n'affiche
  pas de puces. Les emails, la documentation et la Comète Académie ont besoin d'une liste
  de texte simple (puces, numéros), stylée sur `Text`. Piste : variante `List kind="bullet"`
  ou composant `TextList`.

- **Pied de page et structure d'email**
  Aucun composant pour le gabarit d'email : fond de page, carte de 600 px, bandeau,
  pied de page (logo société inverse, adresse, liens), mention de réception. `Page`
  correspond à une page d'application. Piste : documenter un gabarit d'email (HTML en
  tableaux, styles en ligne) plutôt qu'un composant React.

- **Lien sur fond `comete-subtlest` sous le seuil AA**
  `text-link-default` (#0076d8) sur `background-comete-subtlest-default` (#dceefd) fait
  3,9:1, sous 4,5:1. Même problème sur `background-information-subtlest-default` (#ddf1ff,
  3,95:1), donc dans `SectionMessage information` et `Card subtle comete`. Dans l'email,
  contournement par `Text` default souligné. Piste : couleur de lien dédiée aux fonds
  subtlest, ou règle d'usage dans les guidelines de `Card` et `SectionMessage`.

- **Storybook dev : faux « Unable to index files … Could not parse import/exports with acorn »**
  Vu le 24/11/2026 sur `SideNav`, `Snackbar`, `Statut` et `Text` (les quatre stories
  modifiées par #382) après une mise à jour de `main` pendant que Storybook tournait.
  Cause : course dans l'indexeur de Storybook 10.6.7 (`updateExtracted`). Un fichier
  invalidé par le watcher entre la passe stories et la passe docs est relu par le
  parseur MDX, qui échoue sur du TSX. Les fichiers sont sains (`storybook index` et
  `tsc --noEmit` passent). Contournement : redémarrer Storybook. Piste : arrêter le
  serveur de dev avant un `git pull` ou un changement de branche, surveiller un
  correctif en amont lors du prochain bump de Storybook.

- **Outillage : suites de la montée Storybook 10.6.8 et ESLint 10 (24/11/2026)**
  - `eslint-plugin-react` 7.37.5 et `eslint-plugin-jsx-a11y` 6.10.2 ne déclarent pas ESLint 10
    (peer non satisfait, `pnpm peers check`). Ils tournent grâce à `fixupPluginRules`
    (`@eslint/compat`) dans les deux `eslint.config.mjs`. À retirer dès qu'une version
    compatible sort. Si `eslint-plugin-react` reste sans support, évaluer
    `@eslint-react/eslint-plugin`.
  - `typed-css-modules` 0.9.1 (dernière version, projet peu actif) épingle `glob` ^10,
    déprécié avec failles publiées. Contourné par un `overrides` dans `pnpm-workspace.yaml`
    (`glob` ^13). Outil de build uniquement, pas d'exposition à l'exécution. Piste : remplacer
    `tcm` par un outil maintenu, ou retirer l'override quand `tcm` suit.
  - Storybook 10.6.8 ne corrige pas la course de l'indexeur décrite ci-dessus (ses notes de
    version ne couvrent que `preview-stats.json` et le préchargement des stories). Le
    contournement reste le redémarrage.
  - `typescript` 7 reste bloqué : `typescript-eslint` 8.74 exige `<6.1.0` (TypeScript 7 est
    le portage natif, sans l'API JavaScript dont dépendent aussi `tsup`, `typed-css-modules`
    et le docgen de Storybook). À reprendre quand `typescript-eslint` l'annoncera.
  - Renovate est configuré mais les retards s'accumulaient (rattrapage manuel du 25/11/2026) :
    vérifier que l'application tourne bien sur le dépôt.
  - `.github/workflows/ci.yml` épingle `ubuntu-24.04` avec un commentaire qui cite
    Playwright 1.60. Avec Playwright 1.65.1, réévaluer `ubuntu-latest` et corriger le
    commentaire.
  - Chromium 159 (Playwright 1.65) sérialise `flex-start` en `flow-start` dans
    `getComputedStyle`. Les play functions ne doivent plus asserter sur ces mots-clés
    (cas corrigé : `Table to list`, assertion géométrique).

- ~~**Kit Power BI : écarts de sortie après migration tokens 0.40 et logos 0.15 (25/11/2026)**~~ Sans objet : kit supprimé (alpha.213).
  Le kit généré (`tools/powerbi-kit/dist`, non versionné) n'est plus identique à celui
  livré au consultant. À valider avant toute nouvelle livraison :
  - Thème clair : sélection du segment (`--background-brand-bold-default`) passe de
    `#1E3661` à `#2467D1`, texte désactivé de `#DDDEE1` à `#9D9D9D`, fond désactivé de
    `#F8F8F8` à `#E6E6E7`. Thème sombre : 19 valeurs changent.
  - Les tokens `disabled` sont désormais en `rgba()`, que Power BI refuse. Le kit les
    aplatit sur `--surface-default` (`flattenAlpha`), d'où des gris plus soutenus qu'avant.
    Le contrôle « couleur hors tokens » les signale en avertissement, à juste titre.
  - `colors.csv` : `brand` et `comete` deviennent `brand-default` et `comete-default`,
    `on-warning` disparaît, `brand-boldest`, `comete-boldest`, `on-dark-surface` et
    `on-light-surface` apparaissent. Une mesure DAX qui cherche `brand` par nom casse.
  - Logos : les fichiers `comete-*` deviennent `comete-software-*` (logo et icône) et
    `comete-company-logo-column-*` (avec signature), `*-inverse` devient `*-inverted`.
    Les références d'images des rapports existants sont à mettre à jour.

## Règles d'intégration Figma / MCP (2026-11-27)

- ~~**`CLAUDE.md` en partie périmé**~~ : FAIT (Vite + `tsup --dts-only`, arborescence `src/`
  complète, exports, MCP par défaut, priorité composant > sémantique > primitive).
- ~~**`AGENTS.md` dérive de `CLAUDE.md`**~~ : FAIT, réduit à un renvoi vers `CLAUDE.md`.
- ~~**Aucun mapping Code Connect** (`*.figma.tsx`)~~ : ABANDONNÉ le 2026-12-18, plan Figma sans
  Code Connect (voir `DECISIONS.md`). Ancienne note : le MCP ne peut pas relier les
  instances `❖` aux composants du code. Piste : `/figma-code-connect` sur les composants
  les plus utilisés (Button, Text, Stack, Icon, Card).
- ~~**Breakpoints : noms et valeurs des tokens**~~ : FAIT (PR aexae/comete-design-tokens#10,
  0.49.0 : `--breakpoint-watch/mobile/tablet/laptop/desktop/tv`). Reste, une fois la 0.49.0
  publiée : monter la dépendance du DS et ajouter dans `breakpoints.test.ts` une garde
  `--breakpoint-*` == `BREAKPOINTS`.
- ~~**Seuil hors échelle à 767 px**~~ : FAIT (alpha.205), `Page` et `Button collapseLabel`
  basculent sous `tablet` (`max-width: 599px`), la navigation de l'application aussi ; toutes
  les largeurs (CSS, JS, docs) passent par `BREAKPOINTS` ou `breakpointUp/Down`, garde CI sur
  tout le CSS. Commentaire périmé de `Page.stories.tsx` corrigé.
- ~~**`vite.lib.config.ts`** : commentaire `libInjectCss` dupliqué~~ : FAIT (l'en-tête
  citait aussi un `tsconfig.build.json` inexistant, corrigé).
- **Clone local `../comete-icons` en 0.11.1** alors que le DS dépend de 0.14.0 : le
  dépôt local semble en retard (pull à faire avant toute synchro d'icônes).
- **`git pull` avec autostash** : le 27/11 un pull a laissé `DECISIONS.md` en conflit
  (`Updated upstream` / `Stashed changes`) et un `.git/REBASE_HEAD` du 15/11 traîne.
  Vérifier qu'aucun rebase n'est en suspens (`git status`), puis le supprimer.

## Figma : breakpoints alignés sur `BREAKPOINTS` (2026-11-27)

Fichier DS `YO9cW75K8aLcM5BbojZAqB`. La mise à jour Figma (collection `base/breakpoints`,
tableau « Breakpoints » de la page Variables, descriptions du ❖ Page et des gouttières) est
faite par la session principale, sur l'échelle `watch` 0 · `mobile` 280 · `tablet` 600 ·
`laptop` 1200 · `desktop` 1536 · `tv` 1920.

- **◆ Browser and devices previews** : variantes `breakpoint = mobile (480–767px)`,
  `tablet (744–1133px)`, `desktop (1768–2159px)`. Ce sont des tailles de maquettes
  d'appareils, pas des seuils, mais la propriété s'appelle `breakpoint` : la renommer
  (`device`) éviterait la confusion.
- **Applications** : remplacer leurs seuils de navigation en dur (768/769) par
  `matchMedia(breakpointUp("tablet"))` (application) et `breakpointUp("laptop")` (web), et
  migrer `hideBelow` / `Grid desktop` (voir CHANGELOG alpha.205).

## Navigation : icône LeftPanelOpen / LeftPanelClose (2026-11-27)

- **Figma** : dessiner l'état « nav dans un Drawer » avec le bouton `LeftPanelClose` dans
  l'en-tête (`SideNav.Header onClose` en code) ; aucun exemple ne le montre aujourd'hui.
- **Applications** : remplacer l'icône `Menu` du bouton d'ouverture de la nav par
  `LeftPanelOpen`, et `showToggle={false}` par `onClose` dans le Drawer.

## Animations, stories de page, Grid (2026-11-30)

- **Garde tokens ↔ DS** : une fois les tokens 0.52.0 publiés (PR tokens #11), monter le peer et
  ajouter dans `breakpoints.test.ts` la vérification `--breakpoint-*` == `BREAKPOINTS`.
- **PageToolbar compacte** : pas de variante compacte en code (Figma : `size=compact`, actions
  secondaires en icône seule). Seuls les boutons `collapseLabel` se réduisent. À décider : variante
  ou réduction automatique des boutons de la toolbar (exige un `aria-label` sur chacun).
- ~~**`--page-gutter`** suit l'écran~~ : FAIT (alpha.211), la gouttière suit la largeur de la Page
  (container query). À vérifier dans Figma : les modèles de page laptop avec SideNav dépliée
  (Page < 1200 px) doivent utiliser `page/spacing/gutter/mobile`.
- **Reflow 320 px** : avec recherche, filtres et trois actions, la recherche descend à 112 px
  (plancher 160). À traiter avec la variante compacte.
- **PageBar** : Figma a une propriété `logo`, le code non (le logo passe par `title`).
- **PageBar, sous-titre** : le test `cssTokens` échoue tant que `@aexae/comete-design-tokens` n'est pas publié avec `--page-bar-color-subtitle` (branche `feat/page-bar-subtitle` du dépôt tokens). Publier les tokens, monter la dépendance, puis relancer `pnpm test`. Valider la hauteur compacte de 60 px avec sous-titre (test de la story Compact fixé à 56).
- **SideNav** : `shortTitle` et le contenu `rail` des sections changent de texte sans morph ;
  l'indicateur de sélection peut avoir une image de retard (ResizeObserver).
- **Drawer** (repris dans « Drawer : suites de la refonte ») : glissement vérifié dans le navigateur pour `left` seulement ; `right`, `top`,
  `bottom` reposent sur la même règle. Revue visuelle humaine à faire.
- **Grid** : pas de gouttière par breakpoint ni de préréglage « grille de mise en page »
  4 / 8 / 12 colonnes (gouttières 16 / 24 / 32, Figma) ; la story force `column-gap` en CSS.
  Proposition : `columnGap` responsive et un préréglage `layout`.
- **Figma, styles de grille** : relier colonnes et gouttières à des variables locales (liens vers
  des collections absentes « Tokens », « Measurements »), corriger le nombre de colonnes
  `desktop` lié à `size150`, renommer `desktop` en `laptop`.
- **Figma, Page.Bar** : icône réglages présente dans Figma, absente des actions globales des
  stories.

## Cadres de présentation : voile plus foncé dans Figma (2026-11-30)

- Les cadres Figma (21140:1176, 21140:1244, 21140:1786) utilisent le même voile que le code
  (`surface/mask/default`, `grey/alpha/500A`, 49 %), mais leur élévation `elevation-5` a
  « Show behind transparent areas » coché : l'ombre se dessine aussi sous le voile translucide
  et l'assombrit. En CSS, `box-shadow` n'est jamais peint sous l'élément : Storybook montre le
  voile seul. À trancher : décocher l'option dans Figma (Figma = code, recommandé), ou foncer le
  cadre des stories avec un token dédié.

## Contrastes restants (tokens 0.57.0, 2026-12-02)

- **Icône du bouton d'action de la BottomNav en sombre** : `icon.inverted` (cool-grey.900, #374043) sur `background.comete.bold` (#2c7ee4) à 2,64:1, sous le 3:1 exigé pour un élément graphique (WCAG 1.4.11). 3,79:1 en clair. Piste : `bottom-nav.color.action.icon` sur `icon.on-dark-surface` (blanc fixe, environ 4:1 sur #2c7ee4), comme le texte des boutons contained. Arbitrage Axel.
- **Icônes de l'Avatar en clair** : turquoise 2,25:1 et magenta 2,86:1, sous 3:1. purple 3,27, teal 3,02, selected 3,39 : limites. Textes de l'Avatar : tous au-dessus de 4,5:1 depuis le passage en `boldest` (0.55.0).

## Explorateur de tokens (refonte du 2026-12-02)

- **Pas de lien profond** : le token sélectionné, la recherche et les filtres ne sont pas dans l'URL.
  Un lien partagé ne rouvre pas le même token (Atlassian et Polaris le font).
- **Rendu par pages de 120** : au-delà, bouton « Afficher plus ». Une virtualisation rendrait la
  liste complète fluide, sans dépendance ajoutée aujourd'hui.
- **Aperçus des tokens de composant** en valeurs résolues depuis le CSS : un `BrandProvider` qui
  surcharge `brand-*` au runtime n'y est pas reflété.
- **Descriptions** : les références de tokens y sont écrites en notation pointée
  (`text.default.boldest.default`), parfois sans état (`surface.mask`). L'explorateur retombe sur
  `-default`. Une référence ambiguë ou périmée n'est pas cliquable et n'est pas signalée : un test
  qui vérifie que chaque référence citée existe éviterait la dérive.
- **`--avatar-group-spacing-overlap-*`** : valeurs négatives en px brutes (pas d'alias vers
  l'échelle `size`), et `--page-toolbar-size-search-*`, `--side-nav-size-*` en px bruts.
- **Pas de filtre « dépréciés seulement »** : on les isole en cherchant « deprecated » une fois
  l'interrupteur activé.
- **Captures de contrôle** : vérifiées en 375 et 1440 px, clair et sombre, avec Playwright headless
  (le Chrome de l'agent n'atteint pas le serveur Storybook du bac à sable).

## 2026-12-04 : thème posé sur un bloc (alpha.240)

- [x] `BrandProvider` avec `name` : élément portant `data-brand` et `data-theme="light"` dans un ancêtre sombre. Corrigé en alpha.242 (le thème se lit sur l'élément de marque).
- [x] Marque dans un bloc thémé : jouée en navigateur depuis alpha.242 (story « Marque et thème de bloc »).
- [x] Pas d'API pour thémer un bloc : composant `Theme` (alpha.242).
- [x] Calques flottants rendus hors du bloc : ils reprennent le thème du bloc par contexte (alpha.242).

## 2026-12-05 : thème de bloc robuste, suites du rapport (alpha.242)

Rapport : « Thème posé sur un bloc : pratiques du marché et recommandations ». Les sept actions sont livrées. Restes et limites :

- [x] **`data-theme` écrit à la main** : règle ESLint (design system, Storybook, configuration partagée `@aexae/comete-design-system/eslint`) et avertissement en développement à l'ouverture d'un Popover (alpha.244).
- [x] **Pouce de ScrollArea** : un cran plus foncé en thème clair, confirmé par Axel le 05/12.
- [x] **Matrice en navigateur** : les 14 calques du registre sont joués dans 4 situations et 3 moteurs (alpha.244).
- [x] **Contrôle iOS** : thème de bloc contrôlé dans Safari par Axel le 05/12, fonctionne.
- [ ] **Autres stories en Chromium seulement** : seules les stories de `Theme` sont rejouées dans WebKit et Firefox.
- [x] **Durée de CI** : moteurs Playwright mis en cache (alpha.244).
- [x] **Nouveau calque en portail** : enveloppes uniques (`components/Popover`, `components/_overlay`), règle ESLint et test de complétude du registre (alpha.244).
- [ ] **`color` posée par `Theme` et par les calques thémés** : un calque qui comptait sur une couleur de texte héritée de la page la perd quand il est ouvert depuis un bloc thémé. Comportement voulu, à surveiller.
- [ ] **DatePicker éditable** : son calendrier est rendu sur place (pas en portail), il hérite du bloc sans aide. Il peut en revanche être rogné par un bloc à débordement masqué.
- [ ] **Explorateur de tokens** : il lit encore le CSS pour l'ordre d'affichage et les alias `var()`, mais plus aucun sélecteur. Le fichier plat ne décrit pas les valeurs composées (élévations).
- [ ] **Variables Figma** : `background/skeleton/default`, `background/scrollbar/default`, `background/scrollbar/hovered` et `background/scroll-shadow/default` sont créées dans la collection `semantics` (05/12). Bibliothèque à publier par Axel. Le `TODO.md` des tokens les donne encore « à créer ».
- [ ] **`comete_webapp`** : son thème MUI lit des valeurs résolues, il ne suit pas un thème de bloc (PUIX-92).

## 2026-12-05 : couverture complète des calques (alpha.244)

Demande d'Axel : couverture complète, et protection contre une modification ou un ajout sans couverture.

- [ ] **Vérification de CI non obligatoire** : rien n'empêche de fusionner sur `main` avec une CI rouge. Réglage GitHub (protection de branche, vérification « Lint, Test & Build » requise), à faire par Axel ou avec son accord.
- [ ] **Avertissement limité aux Popover** : les calques modaux (ModalDialog, Drawer, QuickActionsMenu, Spotlight) n'ont pas de déclencheur connu, ils ne signalent pas un `data-theme` écrit à la main. Le lint reste la barrière.
- [ ] **Test de complétude par analyse du texte** : il repère les imports des enveloppes par motif. Un import détourné (alias, réexport) lui échapperait, le lint le rattrape. Le champ `component` du registre doit rester un littéral.
- [ ] **Usages indirects** : un composant qui compose `Menu`, `Select` ou `Popup` sans importer d'enveloppe n'est pas exigé au registre (seul `AvatarGroup` y est inscrit à la main). Le calque qu'il ouvre est celui du composant composé, déjà couvert.
- [x] **Sélecteurs en mode éditable** : leur panneau (`PopoverPanel`) est rendu sur place. Story de test dédiée « Sélecteurs éditables, panneau rendu sur place » (surface du bloc, `color-scheme`), jouée dans les trois moteurs (alpha.258).
- [ ] **WebView Android** : absente de la matrice. Chromium en est proche, sans être identique.
- [ ] **Règles ESLint côté applications** : `comete_webapp` doit importer `@aexae/comete-design-system/eslint` pour en bénéficier. `no-restricted-syntax` et `no-restricted-imports` écrasent une configuration du même nom déjà présente dans l'application : à fusionner à la main dans ce cas.
- [ ] **Calque d'une bibliothèque tierce** dans une application : hors de portée du design system.
- [ ] **Clé du cache Playwright** : empreinte du lockfile entier, donc invalidée par toute mise à jour de dépendance.

## Tokens en `latest` (04/12/2026)

- **`latest` ne met rien à jour tout seul** : le lockfile fige la version, et la CI installe en
  `--frozen-lockfile`. Il faut toujours lancer `pnpm update -r @aexae/comete-design-tokens`, ou
  automatiser : workflow planifié (et à la main) qui compare la version installée à
  `pnpm view @aexae/comete-design-tokens version`, met à jour, passe lint, tests et build, puis
  ouvre une PR. Une PR ouverte avec `GITHUB_TOKEN` ne relance pas la CI, d'où les vérifications
  dans le workflow. Proposé le 04/12, en attente d'accord.
- **Renovate configuré mais inactif** : `renovate.json` groupe déjà les tokens, mais aucune PR
  Renovate n'existe. L'app n'est sans doute pas installée, ou ne lit pas GitHub Packages.
- **Pas de borne haute sur la peer** : un renommage cassant dans les tokens ne sera plus signalé
  à l'installation chez les consommateurs.
- **Builds non reproductibles hors lockfile** : un `pnpm install` sans lockfile prend la dernière
  version publiée, y compris un changement cassant des tokens.

## Placeholders des sélecteurs (09/12/2026, alpha.256)

- [ ] **Test de placeholder limité à MonthPicker et YearPicker** : `expectPlaceholdersToFit`
      (`storybook/stories/_placeholderFit.ts`) ne mesure que les `input[placeholder]`. Les segments
      React Aria de DatePicker, TimePicker et WeekPicker ne sont pas mesurés. À étendre si un
      segment coupé apparaît.
- [ ] **Largeurs en `ch` à proscrire pour un texte non numérique** : aucune garde ne l'interdit.
      Une règle dans `src/tokens/` pourrait refuser `width: …ch` sur un champ à placeholder.
- [ ] **Plage de MonthPicker** : les champs « Mois AAAA » reposent sur `field-sizing: content`,
      absent de Firefox, où ils se partagent la largeur par `flex`. Le test passe dans les trois
      moteurs, le rendu diffère légèrement.

## Card rognée et panneaux en couche supérieure (09/12/2026, alpha.259)

- [ ] **Moteurs sans API Popover** (Safari et WebView iOS avant 17, Chrome avant 114, Firefox
      avant 125) : le panneau d'un sélecteur en mode saisie reste positionné en CSS, donc rogné
      par une `Card`. À arbitrer selon les versions minimales visées par `comete_webapp`.
- [ ] **Suivi de position limité** : le panneau suit le défilement et le redimensionnement, pas un
      changement de mise en page survenu pendant qu'il est ouvert (contenu qui se déplie au-dessus).
- [ ] **Bascule sommaire** : le panneau s'ouvre vers le haut si la place manque dessous. Sans place
      ni dessus ni dessous, il est coupé par la fenêtre et ne peut plus être atteint par
      défilement (avant, il allongeait la page). L'animation d'entrée ne s'inverse pas.
- [ ] **Test du coin rogné dans WebKit** : contrôle par style calculé seulement, le pointage de
      WebKit ignore l'arrondi. Rendu vérifié une fois par capture, pas par un test durable.
- [ ] **Autres conteneurs arrondis** (Accordion hors carte, panneaux, listes) : pas de règle
      commune de rognage, seule `Card` est traitée.

## Card, couche de contenu rognée (13/12/2026, alpha.263)

- [ ] **`padding` posé sur la carte** : la couche rognée est décalée d'autant, et un contenu collé
      au coin de cette zone voit son angle arrondi. Aucune garde ne l'interdit. La règle
      (« l'espacement se pose sur le contenu ») n'est écrite que dans la JSDoc et le CHANGELOG.
- [ ] **Mise en page en grille sur la carte** : la couche de contenu reprend les propriétés flex
      de la carte, pas `grid-template-*`. Un `display: grid` posé sur la carte ne structure plus
      ses enfants.
- [ ] **Anneau de focus extérieur d'un enfant collé au bord** : toujours coupé par la couche
      rognée. Pratique à suivre : anneau intérieur pour les éléments pleine largeur (cas de
      l'Accordion).
- [ ] **`decoration` dans une carte actionnable** : la règle « aucun élément interactif dans une
      carte actionnable » vaut aussi pour la décoration, sans garde.
- [ ] **Composant Figma `Card`** : la prop `decoration` n'a pas d'équivalent dans Figma.

- **Calendar, date du jour choisie en thème sombre (alpha.274)** : le numéro
  (`--calendar-cell-color-text-selected`, sombre en thème sombre) sur la pastille
  `--calendar-today-color-indicator-selected` (`background.comete.primary.bold.default`, même bleu
  dans les deux thèmes) n’atteint que 2,7:1, sous le 4,5:1 du WCAG AA. Piste : un alias qui
  s’éclaircit en sombre, comme `background.selected.bold.hovered`, à valider avec Axel.
- **Calendar, numéro de semaine** : Figma le met en gras et en `text/default` dans `<Week>`, le
  code en graisse normale, plus petit et en `muted`. Écart antérieur, à trancher.

## Outillage du développeur : tokens et styles de texte (2026-12-18)

- **Styles de texte sans token composite** : un style Figma (« Body/M/Medium ») n'existe en code
  que comme classe de `src/styles/typography.module.css`, non exportée. Une application ne peut
  l'obtenir qu'au travers de `Text`, `Heading` ou `Hero`, et un composant doit recomposer
  taille, interligne et graisse à la main (Button, Tab, Option). Piste : tokens composites de
  typographie dans `comete-design-tokens` ou export public des classes.
- **Tokens de composant pour 21 composants sur ~60** : pour les autres, le développeur choisit
  lui-même un sémantique dans `TOKENS.md`, avec un risque d'écart avec Figma. Pas de tableau
  « composant → tokens lus » généré depuis les CSS Modules.

## Code syntax WEB des variables Figma (audit du 2026-12-18, tokens 0.93.0)

Audit en lecture seule (empreintes par famille). Les 1 988 variables actives portent une code syntax
`var(--…)` bien formée, et chaque token actif a sa variable, sauf deux effets d'élévation, ce qui est
normal (`popover-elevation`, `quick-actions-menu-item-elevation`, styles d'effet dans Figma). Reste :

- **13 variables `DEPRECATED-*` dans la collection `semantics`** (`background/disabled/default`,
  `border/disabled`, `text/disabled`, `icon/disabled`, `text/link/default`, 8 `surface/overlay/<statut
ou accent>`) : leur code syntax renvoie vers des tokens dépréciés. À supprimer de Figma quand plus
  aucun composant ne les lie. 4 autres (`icon/accent`, `text/accent-inverted`, `border/brand`,
  `skeleton/subtle`) n'ont plus de code syntax.
- ~~**Pas de contrôle automatique**~~ : FAIT le 2026-12-18, `pnpm figma:descriptions report` dans
  `comete-design-tokens` (commit 9a519e0).
- Collections `DEPRECATED-components` (392) et `_exploration/marque-client` (11) : sans code syntax,
  attendu.

## BottomNav : barres de Link au-delà de 5 entrées (2026-12-19)

- Avec tous les accès, la barre mobile de Link compte 7 entrées pour le manager (5 destinations, MCE, Admin) et 6 pour l'agent et le client (5 destinations, Plus). Le DS recommande 5 au plus (`MAX_ITEMS`, avertissement en console). À arbitrer avec l'équipe webapp : regrouper MCE et Admin derrière « Plus » pour le manager, et réduire les destinations à 4 + « Plus » ailleurs.

## List : audit de conception face aux DS du marché (2026-12-19)

Traité le 2026-12-19 (alpha.292 à 295, tokens 0.105.0) : liens (`href`), `ListSection`, annonce de
chargement unique, `ListView` (sélection, flèches), famille `list.*`, Figma aligné (variables
`list/*`, densité `isDense`, `isBordered` et `hasDividers` sur ❖ List, focus à 40 px, opacité
désactivée sur la ligne, textes vide et erreur du code, ❖ ListView, descriptions, Guidance).

- [ ] **Statut de la page ❖ List** : les trois conditions de la règle du 2026-12-16 sont réunies.
      À Axel de poser le `✅` et « Ready for dev » à la main (`devStatus` en lecture seule pour le MCP).
- [ ] **Styles de texte Figma** : aucun style ne couvre le texte principal (16/20) ni le secondaire
      (14/18) des lignes, liés variable par variable. Créer `Text/M+/Regular` et `Text/S+/Regular` ?
- [ ] **Ligne Figma** : une seule `<ListItem>` porte les états survolé, pressé et focus, que seul
      `ListItemButton` (ou une ligne de ListView) a dans le code. Documenté dans la description, pas séparé.
- [ ] **Page « Plus » (BottomNav, stories)** : passer ses lignes en `ListItemButton href` et
      `ListSection`, maintenant disponibles.
- [ ] **ListView** : pas encore de glisser-déposer (`dragAndDropHooks` de la GridList), ni de
      `isUnread`, ni de densité tactile.
