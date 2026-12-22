import { useState } from "react";
import { Button, Spinner, Stack } from "@aexae/comete-design-system";

/**
 * Zone en chargement
 * Le spinner occupe la place du contenu attendu. `aria-label` dit ce qui charge, il est annoncé
 * aux lecteurs d’écran.
 */
export function LoadingArea() {
  return (
    <Stack align="center" padding="400">
      <Spinner size="large" aria-label="Chargement des plannings" />
    </Stack>
  );
}

/**
 * Avec un texte visible
 * Pour une attente qui dure quelques secondes, `label` affiche un texte court qui dit ce qui est en
 * cours. Il est lu une seule fois, comme le statut : ne pas poser de `Text` à côté du spinner.
 */
export function WithText() {
  return <Spinner size="small" label="Synchronisation des pointages…" />;
}

/**
 * Dans un bouton
 * Ne pas poser de spinner à la main dans un bouton : `isLoading` l’affiche et bloque l’appui.
 */
export function InButton() {
  const [isExporting, setIsExporting] = useState(false);
  return (
    <Button
      appearance="outlined"
      iconBefore="Download"
      isLoading={isExporting}
      onPress={() => {
        setIsExporting(true);
        setTimeout(() => setIsExporting(false), 1500);
      }}
    >
      Exporter les heures
    </Button>
  );
}

/**
 * Démarrage de l’application
 * `appearance="comete"` reprend le dégradé du logo, pour un chargement plein écran au lancement.
 */
export function AppStart() {
  return (
    <Stack align="center" padding="400">
      <Spinner size="xlarge" appearance="comete" label="Ouverture de votre espace…" />
    </Stack>
  );
}
