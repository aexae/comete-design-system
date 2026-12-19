import { useState } from "react";
import { BottomNav, BottomNavItem } from "@aexae/comete-design-system";

/**
 * Navigation principale
 * De 3 à 5 destinations, une seule sélectionnée. L’application garde la destination active dans son
 * état ou dans sa route.
 */
export function Basic() {
  const [active, setActive] = useState("Accueil");
  const items = [
    { label: "Accueil", icon: "Home" },
    { label: "Ma fiche", icon: "Assignment" },
    { label: "Planning", icon: "CalendarMonth" },
  ] as const;
  return (
    <BottomNav>
      {items.map((item) => (
        <BottomNavItem
          key={item.label}
          label={item.label}
          icon={item.icon}
          isSelected={active === item.label}
          onClick={() => setActive(item.label)}
        />
      ))}
    </BottomNav>
  );
}

/**
 * Avec un compteur
 * `badge` signale des éléments en attente sur une destination, comme des alertes non lues.
 */
export function WithBadge() {
  return (
    <BottomNav>
      <BottomNavItem label="Accueil" icon="Home" isSelected />
      <BottomNavItem label="Planning" icon="CalendarMonth" />
      <BottomNavItem label="Alertes" icon="Notifications" badge="3" />
      <BottomNavItem label="Profil" icon="Person" />
    </BottomNav>
  );
}

/**
 * Avec une action centrale
 * `BottomNav.Action` lance une action de création. Elle exige exactement deux destinations de
 * chaque côté et un `aria-label`.
 */
export function WithAction() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <BottomNav>
      <BottomNavItem label="Accueil" icon="Home" isSelected />
      <BottomNavItem label="Planning" icon="CalendarMonth" />
      <BottomNav.Action
        icon="Add"
        aria-label="Déclarer un évènement"
        isOpen={isOpen}
        onPress={() => setIsOpen((open) => !open)}
      />
      <BottomNavItem label="Alertes" icon="Notifications" badge="3" />
      <BottomNavItem label="Profil" icon="Person" />
    </BottomNav>
  );
}
