import { useState } from "react";
import { Code, Cluster, Stack, Text } from "@aexae/comete-design-system";

/**
 * Fragment dans une phrase
 * Code reprend la taille du texte qui l’entoure.
 */
export function Inline() {
  return (
    <Text size="medium">
      La rubrique <Code>Jours de congé payés</Code> entre dans le calcul de l’indemnité.
    </Text>
  );
}

/**
 * Identifiant technique
 * Pour un nom de variable ou une clé d’export, que l’utilisateur doit recopier tel quel.
 */
export function Identifier() {
  return (
    <Text size="medium">
      Renseignez la clé <Code>CODE_SITE</Code> dans le fichier d’import des agents.
    </Text>
  );
}

/**
 * Rubriques à insérer
 * Avec `onPress`, Code devient un bouton, par exemple pour insérer une rubrique dans une formule.
 * `isSelected` marque la rubrique active.
 */
export function Insertable() {
  const [active, setActive] = useState("Heures de nuit");
  const rubriques = ["Heures de nuit", "Heures du dimanche", "Prime de panier"];
  return (
    <Stack gap="150">
      <Cluster gap="100">
        {rubriques.map((rubrique) => (
          <Code key={rubrique} isSelected={active === rubrique} onPress={() => setActive(rubrique)}>
            {rubrique}
          </Code>
        ))}
      </Cluster>
      <Text size="small" color="subtle">
        Rubrique active : {active}
      </Text>
    </Stack>
  );
}
