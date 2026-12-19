import { useRef, useState } from "react";
import { Button, ButtonGroup, Cluster, Spotlight } from "@aexae/comete-design-system";

/**
 * Nouveauté à découvrir
 * Le spotlight éclaire un élément existant de la page, repéré par `targetRef`. Sans actions
 * fournies, un bouton « OK » le referme.
 */
export function NewFeature() {
  const exportRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Cluster gap="200" align="center">
      <Button appearance="contained" color="comete" onPress={() => setIsOpen(true)}>
        Voir la nouveauté
      </Button>
      <Button ref={exportRef} appearance="outlined" iconBefore="Download">
        Exporter la paie
      </Button>
      <Spotlight
        targetRef={exportRef}
        title="Export de la paie"
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement="bottom-start"
        pulse
      >
        Exportez les heures validées du mois vers votre logiciel de paie, en un clic.
      </Spotlight>
    </Cluster>
  );
}

/**
 * Visite guidée
 * `activeStep` et `totalSteps` passent le spotlight en mode visite : indicateur d’étape et boutons
 * Précédent, Suivant, Terminer. La cible change à chaque étape.
 */
export function GuidedTour() {
  const steps = [
    {
      title: "Créer une vacation",
      text: "Ajoutez une vacation au planning d’un agent.",
    },
    {
      title: "Publier le planning",
      text: "Les agents reçoivent leur planning dès sa publication.",
    },
    {
      title: "Imprimer",
      text: "Imprimez le planning du site pour l’afficher au poste de garde.",
    },
  ];
  const addRef = useRef<HTMLButtonElement>(null);
  const publishRef = useRef<HTMLButtonElement>(null);
  const printRef = useRef<HTMLButtonElement>(null);
  const targets = [addRef, publishRef, printRef];
  const [step, setStep] = useState<number | null>(null);
  const current = step === null ? undefined : steps[step];
  const target = step === null ? undefined : targets[step];
  return (
    <Cluster gap="200" align="center">
      <Button appearance="contained" color="comete" onPress={() => setStep(0)}>
        Lancer la visite
      </Button>
      <ButtonGroup>
        <Button ref={addRef} appearance="outlined" iconBefore="Add">
          Vacation
        </Button>
        <Button ref={publishRef} appearance="outlined" iconBefore="PublishSchedule">
          Publier
        </Button>
        <Button ref={printRef} appearance="outlined" iconBefore="PrintSiteSchedule">
          Imprimer
        </Button>
      </ButtonGroup>
      {current && target && step !== null && (
        <Spotlight
          targetRef={target}
          title={current.title}
          isOpen
          onOpenChange={(open) => !open && setStep(null)}
          activeStep={step}
          totalSteps={steps.length}
          onNext={() => setStep(step + 1)}
          onPrev={() => setStep(step - 1)}
          onDone={() => setStep(null)}
          onSkip={() => setStep(null)}
        >
          {current.text}
        </Spotlight>
      )}
    </Cluster>
  );
}
