import { useState } from "react";
import { Avatar, Cluster, Stack, Text } from "@aexae/comete-design-system";

/**
 * Initiales d’un agent
 * Sans photo, l’avatar affiche les initiales. `alt` donne le nom complet aux lecteurs d’écran.
 */
export function WithInitials() {
  return (
    <Cluster gap="150" align="center">
      <Avatar initials="CL" alt="Camille Laurent" />
      <Stack gap="0">
        <Text as="span" size="small" weight="medium">
          Camille Laurent
        </Text>
        <Text as="span" size="xsmall" color="subtle">
          Agent de sécurité, site de Lyon
        </Text>
      </Stack>
    </Cluster>
  );
}

/**
 * Photo de profil
 * La photo couvre l’avatar. Les initiales restent affichées tant qu’elle charge.
 */
export function WithPhoto() {
  return (
    <Avatar src="https://i.pravatar.cc/128?img=5" alt="Julie Moreau" initials="JM" size="large" />
  );
}

/**
 * Couleur par équipe
 * La couleur distingue une équipe ou un fil de discussion, jamais un statut.
 */
export function TeamColors() {
  return (
    <Cluster gap="100">
      <Avatar initials="JN" alt="Équipe de jour" color="comete" />
      <Avatar initials="NU" alt="Équipe de nuit" color="accentPurple" />
      <Avatar initials="WE" alt="Équipe week-end" color="accentTeal" />
      <Avatar icon="Group" alt="Équipe de renfort" color="accentBlueGrey" />
    </Cluster>
  );
}

/**
 * Notifications et présence
 * `notification` affiche un compteur, `presence` une pastille qui signale l’agent connecté.
 */
export function NotificationAndPresence() {
  return (
    <Cluster gap="300">
      <Avatar initials="TR" alt="Thomas Roux, 4 messages non lus" notification={4} />
      <Avatar initials="SB" alt="Sarah Benali, en ligne" presence />
    </Cluster>
  );
}

/**
 * Avatar cliquable
 * Avec `onPress`, l’avatar devient un bouton. `isSelected` marque l’agent choisi.
 */
export function Selectable() {
  const [selected, setSelected] = useState("CL");
  const agents = [
    { initials: "CL", name: "Camille Laurent" },
    { initials: "TR", name: "Thomas Roux" },
    { initials: "SB", name: "Sarah Benali" },
  ];
  return (
    <Stack gap="150">
      <Cluster gap="100">
        {agents.map((agent) => (
          <Avatar
            key={agent.initials}
            initials={agent.initials}
            alt={agent.name}
            isSelected={selected === agent.initials}
            onPress={() => setSelected(agent.initials)}
          />
        ))}
      </Cluster>
      <Text size="small" color="subtle">
        Planning affiché : {agents.find((agent) => agent.initials === selected)?.name}
      </Text>
    </Stack>
  );
}
