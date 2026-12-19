import { Badge, Cluster, Text } from "@aexae/comete-design-system";

/**
 * Compteur de notifications
 * En importance `high`, le badge porte un nombre à côté d’un libellé ou d’une icône.
 */
export function Counter() {
  return (
    <Cluster gap="100" align="center">
      <Text size="small">Demandes de congés</Text>
      <Badge appearance="critical" label="3" />
    </Cluster>
  );
}

/**
 * Mention discrète
 * L’importance `medium` adoucit le fond, pour une mention qui ne doit pas attirer l’œil en premier.
 */
export function Subtle() {
  return (
    <Cluster gap="100" align="center">
      <Text size="small">Export des plannings</Text>
      <Badge appearance="information" importance="medium" label="Bêta" />
    </Cluster>
  );
}

/**
 * Pastille de statut
 * En importance `low`, le badge devient une pastille sans texte. Le libellé voisin dit ce qu’elle
 * signifie.
 */
export function Dot() {
  return (
    <Cluster gap="300" align="center">
      <Cluster gap="075" align="center">
        <Badge appearance="success" importance="low" />
        <Text size="small">En service</Text>
      </Cluster>
      <Cluster gap="075" align="center">
        <Badge appearance="warning" importance="low" />
        <Text size="small">En pause</Text>
      </Cluster>
      <Cluster gap="075" align="center">
        <Badge appearance="neutral" importance="low" />
        <Text size="small">Hors service</Text>
      </Cluster>
    </Cluster>
  );
}
