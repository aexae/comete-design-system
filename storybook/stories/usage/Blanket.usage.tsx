import { useEffect, useState } from "react";
import { Blanket, Button } from "@aexae/comete-design-system";

/**
 * Fermer au clic sur le voile
 * Le voile couvre la page derrière un calque sur mesure. `onClick` le referme quand l’action est
 * réversible.
 */
export function CloseOnClick() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button appearance="outlined" onPress={() => setIsOpen(true)}>
        Afficher le voile
      </Button>
      {isOpen && <Blanket onClick={() => setIsOpen(false)} />}
    </>
  );
}

/**
 * Bloquer pendant un traitement
 * Sans `onClick`, le voile empêche toute interaction jusqu’à ce que l’application le retire.
 */
export function BlockDuringProcessing() {
  const [isPublishing, setIsPublishing] = useState(false);
  useEffect(() => {
    if (!isPublishing) return;
    const timer = setTimeout(() => setIsPublishing(false), 2000);
    return () => clearTimeout(timer);
  }, [isPublishing]);
  return (
    <>
      <Button appearance="contained" color="comete" onPress={() => setIsPublishing(true)}>
        Publier le planning
      </Button>
      {isPublishing && <Blanket />}
    </>
  );
}
