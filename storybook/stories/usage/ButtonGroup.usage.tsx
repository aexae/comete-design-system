import { Button, ButtonGroup } from "@aexae/comete-design-system";

/**
 * Pied de formulaire
 * L’action principale s’écrit en dernier, en `contained`. Les actions secondaires restent en
 * `outlined` ou `subtle`.
 */
export function FormFooter() {
  return (
    <ButtonGroup aria-label="Actions du planning">
      <Button appearance="subtle">Annuler</Button>
      <Button appearance="outlined">Enregistrer en brouillon</Button>
      <Button appearance="contained" color="brand">
        Publier le planning
      </Button>
    </ButtonGroup>
  );
}

/**
 * Confirmation destructive
 * Pour une suppression, l’action principale prend la couleur `critical`.
 */
export function DestructiveConfirmation() {
  return (
    <ButtonGroup aria-label="Confirmer la suppression">
      <Button appearance="outlined">Conserver</Button>
      <Button appearance="contained" color="critical" iconBefore="Delete">
        Supprimer l’agent
      </Button>
    </ButtonGroup>
  );
}

/**
 * Empilé sur écran étroit
 * `layout="column"` empile les boutons sur toute la largeur, sous `tablet` ou dans un panneau.
 * L’ordre d’écriture ne change pas, l’action principale passe en haut.
 */
export function Column() {
  return (
    <ButtonGroup layout="column" aria-label="Actions de la demande">
      <Button appearance="outlined">Refuser</Button>
      <Button appearance="contained" color="brand">
        Valider la demande de congé
      </Button>
    </ButtonGroup>
  );
}
