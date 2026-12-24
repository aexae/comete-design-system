import { useState } from "react";
import { Checkbox, CheckboxGroup, Stack, Text } from "@aexae/comete-design-system";

/**
 * Case seule
 * Le libellé est cliquable avec la case. `description` précise l’option sous le libellé.
 */
export function Basic() {
  return (
    <Checkbox
      label="Envoyer le planning par e-mail"
      description="Chaque agent reçoit son planning de la semaine le vendredi."
      defaultChecked
    />
  );
}

/**
 * Valeur contrôlée
 * `isChecked` et `onChange` gardent l’état dans l’écran, pour afficher ou masquer un bloc lié.
 */
export function Controlled() {
  const [isNight, setIsNight] = useState(false);
  return (
    <Stack gap="150">
      <Checkbox label="Mission de nuit" isChecked={isNight} onChange={setIsNight} />
      <Text size="small" color="subtle">
        {isNight ? "La majoration de nuit s’applique." : "Aucune majoration appliquée."}
      </Text>
    </Stack>
  );
}

/**
 * Groupe d’options
 * CheckboxGroup donne un libellé commun et rend les valeurs cochées sous forme de liste.
 */
export function Group() {
  const [channels, setChannels] = useState<string[]>(["email"]);
  return (
    <CheckboxGroup label="Canaux de notification" value={channels} onChange={setChannels}>
      <Checkbox value="email" label="E-mail" />
      <Checkbox value="sms" label="SMS" />
      <Checkbox value="app" label="Application mobile" />
    </CheckboxGroup>
  );
}

/**
 * Case obligatoire en erreur
 * `isRequired` et `isInvalid` avec `errorMessage` signalent une case à cocher avant de valider.
 */
export function RequiredWithError() {
  return (
    <Checkbox
      label="J’atteste l’exactitude des heures déclarées"
      isRequired
      isInvalid
      errorMessage="Cochez cette case pour envoyer la feuille de temps."
    />
  );
}
