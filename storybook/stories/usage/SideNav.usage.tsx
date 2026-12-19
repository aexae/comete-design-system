import { useState } from "react";
import { Button, Drawer, Logo, Page, SideNav, Stack, Text } from "@aexae/comete-design-system";

/**
 * Navigation persistante
 * Sur le web dès `laptop`, la navigation reste à gauche de la page. `SideNav.Provider` porte son
 * mode, que le bouton de l’en-tête bascule entre déployé et rail.
 */
export function Persistent() {
  const [current, setCurrent] = useState("/agents");
  return (
    <SideNav.Provider>
      <Stack direction="row" style={{ height: "var(--size6400)" }}>
        <SideNav>
          <SideNav.Header
            logo={<Logo entity="link" format="icon" />}
            companyName="Pro Sécurité"
            description="Espace manager"
          />
          <SideNav.Section>
            <SideNav.Item
              label="Accueil"
              iconBefore="Home"
              href="/"
              isSelected={current === "/"}
              onClick={() => setCurrent("/")}
            />
            <SideNav.Item
              label="Agents"
              iconBefore="Group"
              href="/agents"
              isSelected={current === "/agents"}
              onClick={() => setCurrent("/agents")}
            />
            <SideNav.Item
              label="Plannings"
              iconBefore="Schedule"
              href="/plannings"
              isSelected={current === "/plannings"}
              onClick={() => setCurrent("/plannings")}
            />
          </SideNav.Section>
        </SideNav>
        <Page globalActions={null}>
          <Page.Bar title="Agents" />
          <Page.Body>
            <Text color="subtle">42 agents actifs sur le site de Lyon Part-Dieu.</Text>
          </Page.Body>
        </Page>
      </Stack>
    </SideNav.Provider>
  );
}

/**
 * Sections et pied
 * Les sections regroupent les rubriques sous un intitulé. `shortTitle` l’abrège en rail. Le pied
 * porte le logo du produit.
 */
export function SectionsAndFooter() {
  return (
    <SideNav.Provider>
      <Stack direction="row" style={{ height: "var(--size6400)" }}>
        <SideNav>
          <SideNav.Header
            logo={<Logo entity="link" format="icon" />}
            companyName="Pro Sécurité"
            description="Espace manager"
          />
          <SideNav.Section title="Exploitation">
            <SideNav.Item label="Plannings" iconBefore="Schedule" href="/plannings" isSelected />
            <SideNav.Item label="Pointages" iconBefore="Clockings" href="/pointages" />
            <SideNav.Item label="Sites" iconBefore="Site" href="/sites" />
          </SideNav.Section>
          <SideNav.Divider />
          <SideNav.Section title="Administration" shortTitle="Admin">
            <SideNav.Item label="Factures" iconBefore="Invoices" href="/factures" />
            <SideNav.Item label="Réglages" iconBefore="Settings" href="/reglages" />
          </SideNav.Section>
          <SideNav.Footer>
            <SideNav.FooterBrand rail={<Logo entity="link" appearance="neutral" format="icon" />}>
              <Logo entity="link" appearance="neutral" format="logo" />
            </SideNav.FooterBrand>
          </SideNav.Footer>
        </SideNav>
      </Stack>
    </SideNav.Provider>
  );
}

/**
 * En rail
 * Le rail garde les icônes et un libellé court. `defaultMode="rail"` l’ouvre ainsi, l’app
 * retient ensuite le choix de l’utilisateur avec `mode` et `onModeChange`.
 */
export function Rail() {
  return (
    <SideNav.Provider defaultMode="rail">
      <Stack direction="row" style={{ height: "var(--size6400)" }}>
        <SideNav>
          <SideNav.Header logo={<Logo entity="link" format="icon" />} companyName="Pro Sécurité" />
          <SideNav.Section>
            <SideNav.Item label="Accueil" iconBefore="Home" href="/" isSelected />
            <SideNav.Item label="Agents" iconBefore="Group" href="/agents" />
            <SideNav.Item label="Plannings" iconBefore="Schedule" href="/plannings" />
            <SideNav.Item label="Pointages" iconBefore="Clockings" href="/pointages" />
          </SideNav.Section>
        </SideNav>
      </Stack>
    </SideNav.Provider>
  );
}

/**
 * Dans un Drawer sous laptop
 * Sur le web sous `laptop`, la navigation passe dans un Drawer à gauche, ouvert par le bouton
 * `Menu` de la barre de page. L’en-tête n’a pas de bouton de bascule (`showToggle={false}`), le
 * choix d’une rubrique referme le Drawer.
 */
export function InDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [current, setCurrent] = useState("/");
  const go = (href: string) => {
    setCurrent(href);
    setIsOpen(false);
  };
  return (
    <Page globalActions={null}>
      <Page.Bar
        title="Accueil"
        leading={
          <Button
            appearance="subtle"
            iconBefore="Menu"
            aria-label="Ouvrir la navigation"
            aria-expanded={isOpen}
            onPress={() => setIsOpen(true)}
          />
        }
      />
      <Drawer
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement="left"
        size="auto"
        aria-label="Navigation principale"
      >
        <SideNav.Provider>
          <SideNav>
            <SideNav.Header
              logo={<Logo entity="link" format="icon" />}
              companyName="Pro Sécurité"
              description="Espace manager"
              showToggle={false}
            />
            <SideNav.Section>
              <SideNav.Item
                label="Accueil"
                iconBefore="Home"
                href="/"
                isSelected={current === "/"}
                onClick={() => go("/")}
              />
              <SideNav.Item
                label="Agents"
                iconBefore="Group"
                href="/agents"
                isSelected={current === "/agents"}
                onClick={() => go("/agents")}
              />
              <SideNav.Item
                label="Plannings"
                iconBefore="Schedule"
                href="/plannings"
                isSelected={current === "/plannings"}
                onClick={() => go("/plannings")}
              />
            </SideNav.Section>
          </SideNav>
        </SideNav.Provider>
      </Drawer>
    </Page>
  );
}
