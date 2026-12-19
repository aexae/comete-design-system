import { useState } from "react";
import {
  Button,
  Card,
  CardGroup,
  Cluster,
  Heading,
  Stack,
  Tag,
  Text,
} from "@aexae/comete-design-system";

/**
 * Carte statique
 * Elle regroupe un contenu lié et peut contenir des boutons. L’espacement intérieur se pose sur
 * le contenu, ici avec `padding` de Stack.
 */
export function Static() {
  return (
    <Card appearance="outlined">
      <Stack gap="150" padding="200">
        <Cluster justify="between" align="center" gap="200">
          <Heading size="xsmall" as="h3">
            Agence de Lyon Part-Dieu
          </Heading>
          <Button appearance="subtle" iconBefore="MoreVert" aria-label="Plus d’actions" />
        </Cluster>
        <Text size="small" color="subtle">
          24 agents, 3 postes à pourvoir cette semaine.
        </Text>
      </Stack>
    </Card>
  );
}

/**
 * Carte lien
 * Avec `href`, la carte entière mène à une page. Le nom accessible vient de son premier titre.
 */
export function AsLink() {
  return (
    <Card appearance="raised" href="#rapport-mars">
      <Stack gap="075" padding="200">
        <Heading size="xsmall" as="h3">
          Rapport d’activité de mars
        </Heading>
        <Text size="small" color="subtlest">
          Généré le 3 avril
        </Text>
      </Stack>
    </Card>
  );
}

/**
 * Carte bouton
 * Avec `onPress`, la carte entière déclenche une action, comme ouvrir la fiche d’un client.
 */
export function Pressable() {
  const [opened, setOpened] = useState(0);
  return (
    <Card appearance="raised" onPress={() => setOpened((n) => n + 1)}>
      <Stack gap="100" padding="200">
        <Cluster justify="between" align="center" gap="200">
          <Heading size="xsmall" as="h3">
            Résidence Les Tilleuls
          </Heading>
          <Tag label="Actif" color="success" />
        </Cluster>
        <Text size="small" color="subtlest">
          Fiche client ouverte {opened} fois
        </Text>
      </Stack>
    </Card>
  );
}

/**
 * Cartes sélectionnables
 * Dans un CardGroup, chaque carte porte une `value`. En `selectionMode="single"`, elles se
 * comportent comme des boutons radio.
 */
export function Selectable() {
  const [plan, setPlan] = useState("pro");
  return (
    <CardGroup selectionMode="single" aria-label="Formule" value={plan} onChange={setPlan}>
      <Card value="essentiel">
        <Stack gap="075" padding="200">
          <Heading size="xsmall" as="span">
            Essentiel
          </Heading>
          <Text size="small" color="subtlest">
            Planning et pointage
          </Text>
        </Stack>
      </Card>
      <Card value="pro">
        <Stack gap="075" padding="200">
          <Heading size="xsmall" as="span">
            Pro
          </Heading>
          <Text size="small" color="subtlest">
            Facturation incluse
          </Text>
        </Stack>
      </Card>
    </CardGroup>
  );
}

/**
 * Carte en chargement
 * `isLoading` remplace le contenu par des squelettes le temps de charger les données.
 */
export function Loading() {
  return (
    <Card appearance="outlined" isLoading loadingLabel="Chargement de l’agence">
      <Stack padding="200">
        <Text size="small">Agence de Lyon Part-Dieu</Text>
      </Stack>
    </Card>
  );
}
