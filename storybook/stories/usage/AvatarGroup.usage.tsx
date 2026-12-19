import { useState } from "react";
import { AvatarGroup, Stack, Text } from "@aexae/comete-design-system";

/**
 * Agents d’une équipe
 * Pile d’avatars en lecture seule. `aria-label` dit ce que le groupe représente.
 */
export function Display() {
  return (
    <AvatarGroup
      aria-label="Équipe de nuit"
      items={[
        { key: "cl", initials: "CL", alt: "Camille Laurent" },
        { key: "tr", initials: "TR", alt: "Thomas Roux" },
        { key: "sb", initials: "SB", alt: "Sarah Benali" },
      ]}
    />
  );
}

/**
 * Avec débordement
 * Au-delà de quelques avatars, `overflowItems` regroupe les autres derrière un compteur +N qui
 * ouvre la liste des noms.
 */
export function WithOverflow() {
  return (
    <AvatarGroup
      aria-label="Agents affectés au site de Lyon"
      items={[
        { key: "cl", initials: "CL", alt: "Camille Laurent", name: "Camille Laurent" },
        { key: "tr", initials: "TR", alt: "Thomas Roux", name: "Thomas Roux" },
        { key: "sb", initials: "SB", alt: "Sarah Benali", name: "Sarah Benali" },
      ]}
      overflowItems={[
        { key: "jm", initials: "JM", name: "Julie Moreau" },
        { key: "kd", initials: "KD", name: "Karim Diallo" },
      ]}
    />
  );
}

/**
 * Ouvrir un profil
 * En mode `navigate`, chaque avatar est un bouton et `onItemPress` reçoit la personne choisie.
 */
export function Navigate() {
  const [opened, setOpened] = useState<string>();
  return (
    <Stack gap="150">
      <AvatarGroup
        aria-label="Participants à la réunion"
        mode="navigate"
        items={[
          { key: "cl", initials: "CL", alt: "Camille Laurent", name: "Camille Laurent" },
          { key: "tr", initials: "TR", alt: "Thomas Roux", name: "Thomas Roux" },
        ]}
        overflowItems={[{ key: "sb", initials: "SB", name: "Sarah Benali" }]}
        onItemPress={(item) => setOpened(item.name)}
      />
      <Text size="small" color="subtle">
        {opened ? `Profil ouvert : ${opened}` : "Aucun profil ouvert"}
      </Text>
    </Stack>
  );
}

/**
 * Filtrer par agent
 * En mode `select`, les avatars se cochent et se décochent. La sélection est contrôlée par
 * `selectedKeys` et `onSelectionChange`.
 */
export function Select() {
  const [selected, setSelected] = useState<string[]>(["cl"]);
  return (
    <Stack gap="150">
      <AvatarGroup
        aria-label="Filtrer le planning par agent"
        mode="select"
        items={[
          { key: "cl", initials: "CL", alt: "Camille Laurent", name: "Camille Laurent" },
          { key: "tr", initials: "TR", alt: "Thomas Roux", name: "Thomas Roux" },
          { key: "sb", initials: "SB", alt: "Sarah Benali", name: "Sarah Benali" },
        ]}
        overflowItems={[
          { key: "jm", initials: "JM", name: "Julie Moreau" },
          { key: "kd", initials: "KD", name: "Karim Diallo" },
        ]}
        selectedKeys={selected}
        onSelectionChange={setSelected}
      />
      <Text size="small" color="subtle">
        {selected.length} agent(s) affiché(s) dans le planning
      </Text>
    </Stack>
  );
}
