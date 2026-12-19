import { useRef, useState } from "react";
import { Button, ButtonGroup, Heading, Popover, Stack, Text } from "@aexae/comete-design-system";

/**
 * Aide contextuelle
 * Un bouton icône ouvre une explication courte, ancrée à côté du champ ou de la donnée qu’elle
 * explique. `triggerRef` relie le popover à son déclencheur.
 */
export function ContextualHelp() {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button
        ref={triggerRef}
        appearance="subtle"
        iconBefore="Help"
        aria-label="Aide sur le volume horaire"
        aria-expanded={isOpen}
        onPress={() => setIsOpen(true)}
      />
      <Popover
        triggerRef={triggerRef}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement="bottom start"
        aria-label="Volume horaire"
      >
        <Stack gap="050" padding="200">
          <Text weight="medium">Volume horaire</Text>
          <Text color="subtle">
            Heures planifiées sur le mois, comparées aux heures prévues au contrat de l’agent.
          </Text>
        </Stack>
      </Popover>
    </>
  );
}

/**
 * Détail avec actions
 * Le popover peut contenir des boutons, ce qui le distingue d’une infobulle. Il se ferme au clic
 * extérieur et avec Échap.
 */
export function DetailWithActions() {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button
        ref={triggerRef}
        appearance="outlined"
        iconBefore="Clockings"
        aria-expanded={isOpen}
        onPress={() => setIsOpen(true)}
      >
        Pointage de 7 h 02
      </Button>
      <Popover
        triggerRef={triggerRef}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        aria-label="Pointage de 7 h 02"
      >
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
    </>
  );
}
