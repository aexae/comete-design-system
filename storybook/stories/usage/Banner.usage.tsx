import { useEffect, useState } from "react";
import { Banner, Button, Stack } from "@aexae/comete-design-system";

/**
 * Information générale
 * Le Banner se place en haut du contenu, pleine largeur. L’icône et le rôle ARIA suivent
 * `appearance`.
 */
export function Information() {
  return (
    <Banner appearance="information">
      Maintenance prévue dimanche de 2h à 4h. Le service restera accessible.
    </Banner>
  );
}

/**
 * Annonce d’une nouveauté
 * `announcement` présente une fonctionnalité nouvelle ou une mise à jour majeure.
 */
export function Announcement() {
  return <Banner appearance="announcement">Nouveau : export PDF des plannings.</Banner>;
}

/**
 * Hors connexion puis retour
 * L’application monte le Banner selon son état et le retire elle-même. Ici, `success` laisse place
 * au vide après quelques secondes.
 */
export function OfflineThenOnline() {
  const [status, setStatus] = useState<"online" | "offline" | "back">("online");
  useEffect(() => {
    if (status !== "back") return;
    const timer = setTimeout(() => setStatus("online"), 3000);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <Stack gap="200">
      {status === "offline" && (
        <Banner appearance="critical">
          Vous êtes hors connexion. Vos modifications ne sont pas enregistrées.
        </Banner>
      )}
      {status === "back" && <Banner appearance="success">De nouveau en ligne.</Banner>}
      <Stack direction="row" gap="100">
        <Button appearance="outlined" onPress={() => setStatus("offline")}>
          Couper la connexion
        </Button>
        <Button
          appearance="outlined"
          isDisabled={status !== "offline"}
          onPress={() => setStatus("back")}
        >
          Rétablir la connexion
        </Button>
      </Stack>
    </Stack>
  );
}
