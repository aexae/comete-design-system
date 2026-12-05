// SearchField — Comète Design System
// Champ de recherche avec icône EditorSearch, clearable par défaut.
import type { ReactElement } from "react";
import { Icon } from "../Icon/Icon.js";
import { TextField } from "../TextField/TextField.js";
import type { TextFieldProps } from "../TextField/TextField.js";

// -----------------------------------------------------------------------
// Types publics

export interface SearchFieldProps extends Omit<TextFieldProps, "elemBefore" | "type"> {
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Composant

/**
 * SearchField — Comète Design System
 *
 * Champ de recherche prêt à l’emploi : loupe, bouton d’effacement, libellé « Rechercher ». Pour
 * filtrer ou chercher dans une liste ou une page. Pas pour une donnée de formulaire : utiliser
 * TextField.
 *
 * ```tsx
 * import { SearchField } from "@aexae/comete-design-system";
 *
 * <SearchField placeholder="Rechercher un agent…" />
 * <SearchField density="compact" />
 * ```
 */
export function SearchField({
  placeholder = "Rechercher",
  isClearable = true,
  "aria-label": ariaLabel = "Rechercher",
  ...rest
}: SearchFieldProps): ReactElement {
  return (
    <TextField
      placeholder={placeholder}
      isClearable={isClearable}
      aria-label={ariaLabel}
      elemBefore={<Icon icon="EditorSearch" color="subtlest" />}
      type="search"
      {...rest}
    />
  );
}

SearchField.displayName = "SearchField";
