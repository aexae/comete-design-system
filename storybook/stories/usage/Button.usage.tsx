import { useState } from "react";
import { Button, ButtonGroup } from "@aexae/comete-design-system";

/**
 * Action principale et secondaire
 * Une seule action principale par zone, en `contained` `comete`. Les autres actions restent en
 * `outlined` ou `subtle`.
 */
export function PrimaryAndSecondary() {
  return (
    <ButtonGroup>
      <Button appearance="outlined">Annuler</Button>
      <Button appearance="contained" color="comete">
        Enregistrer
      </Button>
    </ButtonGroup>
  );
}

/**
 * Avec une icône
 * L’icône se passe par son nom. Sa couleur suit l’apparence et la couleur du bouton.
 */
export function WithIcon() {
  return (
    <Button appearance="contained" color="comete" iconBefore="Add">
      Nouvel agent
    </Button>
  );
}

/**
 * Icône seule
 * Sans libellé visible, `aria-label` donne son nom au bouton.
 */
export function IconOnly() {
  return <Button appearance="subtle" iconBefore="MoreVert" aria-label="Plus d’actions" />;
}

/**
 * Action en cours
 * `isLoading` affiche un spinner et bloque l’appui le temps du traitement.
 */
export function Loading() {
  const [isSaving, setIsSaving] = useState(false);
  return (
    <Button
      appearance="contained"
      color="comete"
      isLoading={isSaving}
      onPress={() => {
        setIsSaving(true);
        setTimeout(() => setIsSaving(false), 1500);
      }}
    >
      Enregistrer
    </Button>
  );
}

/**
 * Action destructive
 * La couleur `critical` signale une action irréversible.
 */
export function Destructive() {
  return (
    <Button appearance="contained" color="critical" iconBefore="Delete">
      Supprimer
    </Button>
  );
}
