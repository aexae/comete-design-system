import { Kbd, Stack, Text } from "@aexae/comete-design-system";

/**
 * Raccourci dans une phrase
 * Une `Kbd` par touche, reliées par « + ».
 */
export function Shortcut() {
  return (
    <Text size="medium">
      Appuyez sur <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd> pour enregistrer le planning.
    </Text>
  );
}

/**
 * Taille du texte voisin
 * `size` suit le texte qui entoure la touche : `s` dans un petit texte, `l` dans un grand.
 */
export function Sizes() {
  return (
    <Stack gap="150">
      <Text size="small">
        <Kbd size="s">Échap</Kbd> ferme la fiche de l’agent.
      </Text>
      <Text size="large">
        <Kbd size="l">Ctrl</Kbd> + <Kbd size="l">K</Kbd> ouvre la recherche.
      </Text>
    </Stack>
  );
}

/**
 * Liste de raccourcis
 * Une aide aux raccourcis aligne chaque action et ses touches.
 */
export function ShortcutList() {
  return (
    <Stack gap="100">
      <Text size="medium">
        <Kbd>N</Kbd> Nouvelle intervention
      </Text>
      <Text size="medium">
        <Kbd>Ctrl</Kbd> + <Kbd>F</Kbd> Rechercher un client
      </Text>
      <Text size="medium">
        <Kbd>←</Kbd> <Kbd>→</Kbd> Semaine précédente ou suivante
      </Text>
    </Stack>
  );
}
