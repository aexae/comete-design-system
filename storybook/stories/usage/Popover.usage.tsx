import { useState } from "react";
import { Button, ButtonGroup, Heading, Popover, Stack, Text } from "@aexae/comete-design-system";

/**
 * Aide contextuelle
 * Un bouton icône ouvre une explication courte, ancrée à côté du champ ou de la donnée qu’elle
 * explique. `Popover.Trigger` relie le bouton au popover, qui prend le focus et se ferme avec Échap.
 */
export function ContextualHelp() {
  return (
    <Popover.Trigger>
      <Button appearance="subtle" iconBefore="Help" aria-label="Aide sur le volume horaire" />
      <Popover placement="bottom start" aria-label="Volume horaire">
        <Stack gap="050" padding="200">
          <Text weight="medium">Volume horaire</Text>
          <Text color="subtle">
            Heures planifiées sur le mois, comparées aux heures prévues au contrat de l’agent.
          </Text>
        </Stack>
      </Popover>
    </Popover.Trigger>
  );
}

/**
 * Détail avec actions
 * Le popover peut contenir des boutons, ce qui le distingue d’une infobulle. En état contrôlé
 * (`isOpen`, `onOpenChange`), une action ferme le popover une fois faite.
 */
export function DetailWithActions() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Popover.Trigger isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button appearance="outlined" iconBefore="Clockings">
        Pointage de 7 h 02
      </Button>
      <Popover aria-label="Pointage de 7 h 02">
        <Stack gap="200" padding="200">
          <Stack gap="050">
            <Heading size="xsmall" as="h3">
              Pointage de 7 h 02
            </Heading>
            <Text color="subtle">Julie Martin, site de Lyon Part-Dieu. Retard de 2 minutes.</Text>
          </Stack>
          <ButtonGroup>
            <Button appearance="outlined" onPress={() => setIsOpen(false)}>
              Corriger
            </Button>
            <Button appearance="contained" color="comete" onPress={() => setIsOpen(false)}>
              Valider
            </Button>
          </ButtonGroup>
        </Stack>
      </Popover>
    </Popover.Trigger>
  );
}
