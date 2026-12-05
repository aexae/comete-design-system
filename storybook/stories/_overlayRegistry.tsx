// Registre des calques flottants du design system.
// Fichier non-story (glob = *.stories.@(ts|tsx)).
//
// Une entrée par composant qui ouvre un calque rendu hors de son bloc : son rendu minimal
// et la façon de l'ouvrir. La matrice du thème de bloc (ThemeOverlays.stories.tsx) joue
// TOUTES les entrées, dans chaque situation et dans trois moteurs.
//
// REASON: `src/tokens/overlayCoverage.test.ts` lit ce fichier et fait échouer la CI si un
// composant du DS utilise une enveloppe de calque (components/Popover, components/_overlay)
// sans figurer ici. Un nouveau calque ne peut donc pas être livré sans couverture : ajouter
// son entrée suffit pour qu'il soit joué partout. Le champ `component` est le nom du
// dossier dans `src/components`, écrit en littéral (le test le lit par motif).
import {
  AvatarGroup,
  Button,
  DatePicker,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerProvider,
  Menu,
  MenuItem,
  MenuPopover,
  MenuTrigger,
  ModalDialog,
  MonthPicker,
  Popover,
  Popup,
  QuickActionsMenu,
  Select,
  Spotlight,
  SubmenuTrigger,
  TimePicker,
  WeekPicker,
  YearPicker,
  type SelectItems,
} from "@aexae/comete-design-system/components";
import { useRef, useState } from "react";
import type { ReactElement } from "react";
import { Dialog, DialogTrigger } from "react-aria-components";
import { userEvent, waitFor, within } from "storybook/test";

export interface OverlayCase {
  /** Dossier du composant dans `src/components`. */
  component: string;
  /** Rendu minimal, autonome (il porte son propre état d'ouverture). */
  render: () => ReactElement;
  /** Ouvre le ou les calques. `scope` est l'élément qui enveloppe le rendu. */
  open: (scope: HTMLElement) => Promise<void>;
  /** Nombre de calques thémés attendus après ouverture. @default 1 */
  overlays?: number;
}

const COUNTRIES: SelectItems = [
  { value: "fr", label: "France" },
  { value: "be", label: "Belgique" },
  { value: "ch", label: "Suisse" },
];

const MEMBERS = [
  { key: "a", name: "Ada Lovelace", initials: "AL" },
  { key: "b", name: "Blaise Pascal", initials: "BP" },
];

const click = (scope: HTMLElement, name: string | RegExp): Promise<void> =>
  userEvent.click(within(scope).getByRole("button", { name }));

/** Clique le n-ième bouton du rendu (déclencheurs sans nom stable : date ou heure du jour). */
const clickNth = async (scope: HTMLElement, index: number): Promise<void> => {
  const button = within(scope).getAllByRole("button")[index];
  if (!button) throw new Error(`Bouton ${index} introuvable`);
  await userEvent.click(button);
};

function ModalDialogCase(): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setIsOpen(true)}>Modale</Button>
      <ModalDialog isOpen={isOpen} onOpenChange={setIsOpen} title="Modale">
        <p style={{ margin: 0 }}>Contenu de la modale</p>
      </ModalDialog>
    </>
  );
}

function DrawerCase(): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <DrawerProvider>
      <Button onPress={() => setIsOpen(true)}>Tiroir</Button>
      <Drawer isOpen={isOpen} onOpenChange={setIsOpen} aria-label="Tiroir">
        <DrawerHeader>Tiroir</DrawerHeader>
        <DrawerBody>
          <p style={{ margin: 0 }}>Contenu du tiroir</p>
        </DrawerBody>
      </Drawer>
    </DrawerProvider>
  );
}

function QuickActionsMenuCase(): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setIsOpen(true)}>Actions rapides</Button>
      <QuickActionsMenu
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        actions={[{ id: "scan", icon: "Scanner", label: "Scanner", onPress: () => undefined }]}
      />
    </>
  );
}

function SpotlightCase(): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const targetRef = useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={targetRef} style={{ display: "inline-block" }}>
        <Button onPress={() => setIsOpen(true)}>Visite guidée</Button>
      </div>
      <Spotlight targetRef={targetRef} isOpen={isOpen} onOpenChange={setIsOpen} title="Visite">
        Contenu de la visite
      </Spotlight>
    </>
  );
}

export const OVERLAY_CASES: OverlayCase[] = [
  {
    component: "Popover",
    render: () => (
      <DialogTrigger>
        <Button>Popover</Button>
        <Popover>
          <Dialog aria-label="Popover">
            <p style={{ margin: 0 }}>Contenu du popover</p>
          </Dialog>
        </Popover>
      </DialogTrigger>
    ),
    open: (scope) => click(scope, "Popover"),
  },
  {
    component: "Popup",
    render: () => (
      <Popup trigger={<Button>Popup</Button>}>
        <p style={{ margin: 0 }}>Contenu du popup</p>
      </Popup>
    ),
    open: (scope) => click(scope, "Popup"),
  },
  {
    // Menu et son sous-menu : deux calques, chacun rendu hors du bloc.
    component: "Menu",
    overlays: 2,
    render: () => (
      <MenuTrigger>
        <Button>Menu</Button>
        <MenuPopover>
          <Menu aria-label="Actions">
            <MenuItem id="edit">Modifier</MenuItem>
            <SubmenuTrigger>
              <MenuItem id="more">Plus</MenuItem>
              <MenuPopover>
                <Menu aria-label="Plus">
                  <MenuItem id="archive">Archiver</MenuItem>
                </Menu>
              </MenuPopover>
            </SubmenuTrigger>
          </Menu>
        </MenuPopover>
      </MenuTrigger>
    ),
    open: async (scope) => {
      await click(scope, "Menu");
      const item = await waitFor(() =>
        within(document.body).getByRole("menuitem", { name: "Plus" })
      );
      item.focus();
      await userEvent.keyboard("{ArrowRight}");
    },
  },
  {
    component: "Select",
    render: () => (
      <div style={{ width: 200 }}>
        <Select aria-label="Pays" items={COUNTRIES} placeholder="Pays" />
      </div>
    ),
    open: (scope) => click(scope, /Pays/),
  },
  {
    // Sélecteurs de date et d'heure : le mode navigation ouvre un Popover. En mode
    // éditable le calendrier est rendu sur place, dans le bloc, et en hérite sans aide.
    component: "DatePicker",
    render: () => <DatePicker aria-label="Date" isEditable={false} />,
    // Jour précédent, date (ouvre le calendrier), jour suivant.
    open: (scope) => clickNth(scope, 1),
  },
  {
    component: "TimePicker",
    render: () => <TimePicker aria-label="Heure" isEditable={false} />,
    open: (scope) => click(scope, "Ouvrir le sélecteur d'heure"),
  },
  {
    component: "MonthPicker",
    render: () => <MonthPicker aria-label="Mois" isEditable={false} />,
    // Précédent, valeur (ouvre le calque), suivant.
    open: (scope) => clickNth(scope, 1),
  },
  {
    component: "WeekPicker",
    render: () => <WeekPicker aria-label="Semaine" isEditable={false} />,
    // Précédent, valeur (ouvre le calque), suivant.
    open: (scope) => clickNth(scope, 1),
  },
  {
    component: "YearPicker",
    render: () => <YearPicker aria-label="Année" isEditable={false} />,
    // Précédent, valeur (ouvre le calque), suivant.
    open: (scope) => clickNth(scope, 1),
  },
  {
    component: "ModalDialog",
    render: () => <ModalDialogCase />,
    open: (scope) => click(scope, "Modale"),
  },
  {
    component: "Drawer",
    render: () => <DrawerCase />,
    open: (scope) => click(scope, "Tiroir"),
  },
  {
    component: "QuickActionsMenu",
    render: () => <QuickActionsMenuCase />,
    open: (scope) => click(scope, "Actions rapides"),
  },
  {
    component: "Spotlight",
    render: () => <SpotlightCase />,
    open: (scope) => click(scope, "Visite guidée"),
  },
  {
    // Ne crée pas de calque lui-même : il compose Menu. Inscrit parce que son menu de
    // débordement est un calque que l'utilisateur ouvre depuis le composant.
    component: "AvatarGroup",
    render: () => (
      <AvatarGroup
        aria-label="Équipe"
        items={[{ key: "z", name: "Zoé Martin", initials: "ZM" }]}
        overflowItems={MEMBERS}
      />
    ),
    open: (scope) => click(scope, /\+2/),
  },
];
