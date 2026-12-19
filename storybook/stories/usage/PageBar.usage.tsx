import { Avatar, Button, Page } from "@aexae/comete-design-system";

/**
 * Page racine
 * Le titre et le sous-titre suffisent. Les actions globales se déclarent une seule fois sur
 * `Page`, qui les injecte dans chaque barre.
 */
export function RootPage() {
  return (
    <Page
      globalActions={
        <>
          <Button appearance="subtle" iconBefore="Notifications" aria-label="Notifications" />
          <Avatar size="medium" initials="JM" />
        </>
      }
    >
      <Page.Bar title="Agents" subtitle="Site de Lyon Part-Dieu" />
    </Page>
  );
}

/**
 * Page de détail
 * Un bouton retour dans `leading` ramène à la liste. C’est la seule affordance de navigation de
 * la barre.
 */
export function DetailPage() {
  return (
    <Page globalActions={null}>
      <Page.Bar
        title="Julie Martin"
        subtitle="Agent de sécurité"
        leading={
          <Button appearance="subtle" iconBefore="ArrowBack" aria-label="Retour aux agents" />
        }
      />
    </Page>
  );
}

/**
 * Navigation dans un Drawer
 * Sur le web sous `laptop`, la navigation s’ouvre dans un Drawer. Son déclencheur est le bouton
 * `Menu` posé dans `leading`.
 */
export function WithMenuButton() {
  return (
    <Page globalActions={null}>
      <Page.Bar
        title="Plannings"
        leading={<Button appearance="subtle" iconBefore="Menu" aria-label="Ouvrir la navigation" />}
      />
    </Page>
  );
}

/**
 * Action propre à la page
 * `trailing` ajoute une action réservée à cette page, avant les actions globales.
 */
export function WithPageAction() {
  return (
    <Page globalActions={null}>
      <Page.Bar
        title="Pointages"
        subtitle="Semaine du 6 janvier"
        trailing={
          <Button appearance="outlined" iconBefore="Download">
            Exporter
          </Button>
        }
      />
    </Page>
  );
}
