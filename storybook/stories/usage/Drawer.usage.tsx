import { useState } from "react";
import {
  Button,
  ButtonGroup,
  Checkbox,
  CheckboxGroup,
  Drawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  Stack,
  Text,
} from "@aexae/comete-design-system";

/**
 * Détail d’un élément
 * Le drawer à droite affiche le détail d’une ligne sans quitter la liste. Le titre lui donne son
 * nom, `onClose` ajoute le bouton fermer.
 */
export function AgentDetails() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button appearance="outlined" onPress={() => setIsOpen(true)}>
        Voir la fiche de Julie Martin
      </Button>
      <Drawer isOpen={isOpen} onOpenChange={setIsOpen}>
        <DrawerHeader
          subtitle="Agent de sécurité, site de Lyon Part-Dieu"
          onClose={() => setIsOpen(false)}
        >
          Julie Martin
        </DrawerHeader>
        <DrawerBody>
          <Stack gap="200">
            <Stack gap="050">
              <Text weight="medium">Contrat</Text>
              <Text color="subtle">CDI, 151,67 heures par mois</Text>
            </Stack>
            <Stack gap="050">
              <Text weight="medium">Prochaine vacation</Text>
              <Text color="subtle">Lundi 6 janvier, de 7 h à 19 h</Text>
            </Stack>
            <Stack gap="050">
              <Text weight="medium">Qualifications</Text>
              <Text color="subtle">SSIAP 1, carte professionnelle valide jusqu’en mars 2028</Text>
            </Stack>
          </Stack>
        </DrawerBody>
        <DrawerFooter>
          <ButtonGroup>
            <Button appearance="outlined" onPress={() => setIsOpen(false)}>
              Fermer
            </Button>
            <Button appearance="contained" color="comete" iconBefore="Edit">
              Modifier
            </Button>
          </ButtonGroup>
        </DrawerFooter>
      </Drawer>
    </>
  );
}

/**
 * Panneau de filtres
 * Les filtres s’appliquent au bouton du pied. Le sous-titre annonce le nombre de résultats.
 */
export function Filters() {
  const [isOpen, setIsOpen] = useState(false);
  const [statuses, setStatuses] = useState<string[]>(["published"]);
  return (
    <>
      <Button appearance="outlined" iconBefore="FilterList" onPress={() => setIsOpen(true)}>
        Filtres
      </Button>
      <Drawer isOpen={isOpen} onOpenChange={setIsOpen} size="narrow">
        <DrawerHeader subtitle="42 plannings" onClose={() => setIsOpen(false)}>
          Filtres
        </DrawerHeader>
        <DrawerBody>
          <CheckboxGroup label="Statut du planning" value={statuses} onChange={setStatuses}>
            <Checkbox value="draft" label="Brouillon" />
            <Checkbox value="published" label="Publié" />
            <Checkbox value="archived" label="Archivé" />
          </CheckboxGroup>
        </DrawerBody>
        <DrawerFooter>
          <ButtonGroup>
            <Button appearance="subtle" onPress={() => setStatuses([])}>
              Réinitialiser
            </Button>
            <Button appearance="contained" color="comete" onPress={() => setIsOpen(false)}>
              Appliquer
            </Button>
          </ButtonGroup>
        </DrawerFooter>
      </Drawer>
    </>
  );
}

/**
 * Formulaire à protéger
 * `isDismissable={false}` empêche la fermeture au clic sur le voile, pour ne pas perdre une saisie.
 * La fermeture passe par les boutons.
 */
export function ProtectedForm() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button
        appearance="contained"
        color="comete"
        iconBefore="Add"
        onPress={() => setIsOpen(true)}
      >
        Nouvelle absence
      </Button>
      <Drawer isOpen={isOpen} onOpenChange={setIsOpen} isDismissable={false}>
        <DrawerHeader onClose={() => setIsOpen(false)}>Nouvelle absence</DrawerHeader>
        <DrawerBody>
          <CheckboxGroup label="Motif">
            <Checkbox value="leave" label="Congés payés" />
            <Checkbox value="sick" label="Arrêt maladie" />
            <Checkbox value="training" label="Formation" />
          </CheckboxGroup>
        </DrawerBody>
        <DrawerFooter>
          <ButtonGroup>
            <Button appearance="outlined" onPress={() => setIsOpen(false)}>
              Annuler
            </Button>
            <Button appearance="contained" color="comete" onPress={() => setIsOpen(false)}>
              Enregistrer
            </Button>
          </ButtonGroup>
        </DrawerFooter>
      </Drawer>
    </>
  );
}

/**
 * Feuille du bas
 * Sur mobile, `placement="bottom"` ouvre une feuille que l’on ferme en tirant la poignée
 * (`swipeable`). Les boutons s’empilent, action principale en haut.
 */
export function BottomSheet() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button appearance="outlined" onPress={() => setIsOpen(true)}>
        Actions sur le pointage
      </Button>
      <Drawer isOpen={isOpen} onOpenChange={setIsOpen} placement="bottom" size="auto" swipeable>
        <DrawerHeader subtitle="Julie Martin, lundi 6 janvier">Pointage de 7 h 02</DrawerHeader>
        <DrawerFooter>
          <ButtonGroup layout="column">
            <Button appearance="outlined" onPress={() => setIsOpen(false)}>
              Corriger l’heure
            </Button>
            <Button appearance="contained" color="comete" onPress={() => setIsOpen(false)}>
              Valider le pointage
            </Button>
          </ButtonGroup>
        </DrawerFooter>
      </Drawer>
    </>
  );
}
