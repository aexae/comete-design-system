// Field — Comète Design System
// Wrapper générique pour champs de formulaire : label + contenu + message.
import {
  cloneElement,
  isValidElement,
  useId,
  useRef,
  type ElementType,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { useDensity, type Density } from "../../contexts/DensityContext.js";
import styles from "./Field.module.css";

// -----------------------------------------------------------------------
// Types publics

export type FieldMessageType = "neutral" | "critical" | "success";

/** Niveau de titre du libellé (voir `headingLevel`). */
export type FieldHeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface FieldProps {
  /** Texte du label affiché au-dessus du champ. */
  label?: string;
  /**
   * Place le libellé dans un titre (`h2` à `h6`), pour une question qui doit figurer dans le plan
   * de la page ou nommer un groupe de réponses. Le niveau n'a aucun effet visuel : il se choisit
   * selon le plan de la page (h2 si le formulaire n'a pas de titres de section, h3 s'il en a).
   * Pour un champ seul, le titre contient le `<label>` : le clic sur la question place le focus
   * dans le champ. Pour plusieurs enfants (cases, boutons radio), le titre nomme un
   * `role="group"` par `aria-labelledby`. La largeur du champ entier est plafonnée à 65ch (mesure
   * de lecture d'une question longue).
   */
  headingLevel?: FieldHeadingLevel;
  /**
   * Densité, qui dimensionne le libellé (14 / 20 à `compact` et `default`, 16 / 24 à `touch`).
   * Si non fournie : la densité du champ enfant s'il en définit une, sinon celle d'un
   * `DensityProvider`, sinon `"default"`. Le libellé et la saisie ne peuvent ainsi jamais être à
   * deux densités différentes. Ce n'est pas une taille de libellé : il n'y a qu'un registre.
   */
  density?: Density;
  /** Indique un champ requis (affiche un astérisque rouge). */
  isRequired?: boolean;
  /** Message affiché sous le champ. */
  message?: string;
  /** Type du message (couleur). @default "neutral" */
  messageType?: FieldMessageType;
  /** Contenu du champ (input, select, etc.). */
  children: ReactNode;
  /** Classe CSS additionnelle. */
  className?: string;
  /** Styles inline additionnels. */
  style?: React.CSSProperties;
}

// -----------------------------------------------------------------------
// Helpers

/** Concatène des identifiants `aria-describedby` en ignorant les valeurs vides. */
function joinIds(...ids: (string | undefined)[]): string | undefined {
  const joined = ids.filter(Boolean).join(" ");
  return joined === "" ? undefined : joined;
}

/**
 * Libellé + astérisque. L'astérisque est solidaire du dernier mot : les deux sont dans un
 * même élément insécable, l'astérisque ne se retrouve donc jamais seul sur une ligne.
 */
function LabelContent({
  label,
  isRequired,
}: {
  label: string;
  isRequired?: boolean;
}): ReactElement {
  if (!isRequired) return <>{label}</>;
  const cut = label.search(/\s\S*$/);
  const head = cut === -1 ? "" : label.slice(0, cut + 1);
  const tail = cut === -1 ? label : label.slice(cut + 1);
  return (
    <>
      {head}
      <span className={styles.lastWord}>
        {tail}
        <span className={styles.required} aria-hidden="true">
          *
        </span>
      </span>
    </>
  );
}

// -----------------------------------------------------------------------
// Composant

/**
 * Field — Comète Design System
 *
 * Structure d’un champ de formulaire : libellé, aide, message d’erreur et mention obligatoire
 * autour d’un contrôle. Pas pour un message global au formulaire : utiliser SectionMessage.
 *
 * Quand `children` est un élément unique (TextField, Select, `<input>`…), Field le relie à son
 * libellé (`<label htmlFor>`, ou `aria-labelledby` vers le titre avec `headingLevel`) et à son
 * message (`aria-describedby`), et lui transmet l'état obligatoire et l'état d'erreur. Cliquer sur
 * le libellé place le focus dans le champ. Avec `headingLevel` et plusieurs enfants (cases à
 * cocher, boutons radio), ils sont regroupés dans un `role="group"` nommé par le titre.
 *
 * Une seule taille de libellé (14 px, medium), qui revient à la ligne : le même composant sert
 * « Nom du site » et une question de 255 caractères.
 *
 * ```tsx
 * import { Field, TextField } from "@aexae/comete-design-system";
 *
 * <Field label="Nom" isRequired message="Ce champ est requis" messageType="critical">
 *   <TextField placeholder="Saisir un nom" isInvalid />
 * </Field>
 *
 * // Question longue rendue en titre h3 (plan de la page, groupe de réponses)
 * <Field label="Décrivez les faits constatés…" headingLevel={3} isRequired>
 *   <TextField />
 * </Field>
 * ```
 */
export function Field({
  label,
  headingLevel,
  density,
  isRequired,
  message,
  messageType = "neutral",
  children,
  className,
  style,
}: FieldProps): ReactElement {
  const baseId = useId();
  const labelId = `${baseId}-label`;
  const messageId = `${baseId}-message`;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const HeadingTag = `h${headingLevel ?? 3}` as ElementType;

  const hasMessage = message !== undefined;
  const isCritical = messageType === "critical";

  // Un seul élément enfant : on le relie au libellé et au message. Plusieurs enfants ou texte :
  // le contenu est rendu tel quel (le libellé reste cliquable via le repli de focus ci-dessous).
  const control = isValidElement<Record<string, unknown>>(children) ? children : undefined;
  const controlProps = control?.props;
  const isDomControl = typeof control?.type === "string";
  // Densité : prop de Field > densité explicite de l'enfant > contexte > "default".
  const childDensity = isDomControl
    ? undefined
    : (controlProps?.["density"] as Density | undefined);
  const resolvedDensity = useDensity(density ?? childDensity);
  const isTouch = resolvedDensity === "touch";
  const isHeading = headingLevel !== undefined;
  const inputId = (controlProps?.["id"] as string | undefined) ?? `${baseId}-control`;

  const wiredControl = control
    ? cloneElement(control, {
        id: inputId,
        // Même densité que le libellé, sauf si l'enfant en définit une (alors Field l'a adoptée).
        ...(!isDomControl && childDensity === undefined ? { density: resolvedDensity } : {}),
        "aria-describedby": joinIds(
          controlProps?.["aria-describedby"] as string | undefined,
          hasMessage ? messageId : undefined
        ),
        // Nom accessible : le libellé visible, sauf si l'appelant en fournit déjà un. Un contrôle
        // DOM le tient de `<label htmlFor>` (nu ou dans le titre) ; un composite, dont le
        // déclencheur n'est pas étiquetable (Select), renvoie à ce `<label>` par `aria-labelledby`.
        ...(!isDomControl &&
        label !== undefined &&
        controlProps?.["aria-label"] === undefined &&
        controlProps?.["aria-labelledby"] === undefined
          ? { "aria-labelledby": labelId }
          : {}),
        // Obligatoire / erreur : annoncés par le contrôle. `validationBehavior="aria"` évite
        // l'attribut `required` natif (validation du navigateur) que React Aria poserait sinon.
        ...(isDomControl
          ? {
              ...(isRequired ? { "aria-required": true } : {}),
              ...(isCritical ? { "aria-invalid": true } : {}),
            }
          : {
              ...(isRequired && controlProps?.["isRequired"] === undefined
                ? { isRequired: true, validationBehavior: "aria" }
                : {}),
              ...(isCritical && controlProps?.["isInvalid"] === undefined
                ? { isInvalid: true }
                : {}),
            }),
      })
    : children;

  const labelClassName = [styles.label, isTouch ? styles.labelTouch : undefined]
    .filter(Boolean)
    .join(" ");

  // Un clic sur le libellé place le focus dans le champ. `htmlFor` suffit pour un `<input>`, mais
  // pas pour le déclencheur d'un Select (un bouton ne prend pas le focus par un libellé) ni
  // quand il y a plusieurs enfants : on focalise alors le contrôle ciblé, à défaut le premier
  // contrôle focalisable visible (React Aria cache un `<select>` natif, ignoré ici).
  function focusControl(event: MouseEvent<HTMLLabelElement>): void {
    if (event.defaultPrevented) return;
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const byId = control ? wrapper.ownerDocument.getElementById(inputId) : null;
    const target =
      byId && wrapper.contains(byId)
        ? byId
        : [
            ...wrapper.querySelectorAll<HTMLElement>(
              "input:not([type='hidden']), textarea, select, button, [tabindex]"
            ),
          ].find(
            (el) =>
              !el.hasAttribute("disabled") &&
              el.getAttribute("tabindex") !== "-1" &&
              !el.closest("[aria-hidden='true']")
          );
    // Un bouton (déclencheur de Select) s'activerait via le libellé : on ne garde que le focus.
    if (target instanceof HTMLButtonElement) event.preventDefault();
    target?.focus();
  }

  return (
    <div
      ref={wrapperRef}
      className={[
        styles.field,
        isHeading ? styles.fieldHeading : undefined,
        isTouch ? styles.fieldTouch : undefined,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {label !== undefined && isHeading && !control && (
        // Plusieurs enfants : pas de `<label>` possible, le titre nomme le groupe ci-dessous.
        <HeadingTag id={labelId} className={labelClassName}>
          <LabelContent label={label} isRequired={isRequired} />
        </HeadingTag>
      )}
      {label !== undefined && isHeading && control && (
        // Champ seul : `<hN><label for>` comme GOV.UK. Le titre porte la typographie du libellé
        // (le `<label>` l'hérite) : il n'ajoute rien visuellement, et le clic est conservé.
        <HeadingTag className={labelClassName}>
          {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- REASON: confort souris seulement ; au clavier on atteint le contrôle directement, le libellé n'est pas un contrôle. */}
          <label id={labelId} htmlFor={inputId} onClick={focusControl}>
            <LabelContent label={label} isRequired={isRequired} />
          </label>
        </HeadingTag>
      )}
      {label !== undefined && !isHeading && (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- REASON: confort souris seulement ; au clavier on atteint le contrôle directement, le libellé n'est pas un contrôle.
        <label
          id={labelId}
          htmlFor={control ? inputId : undefined}
          className={labelClassName}
          onClick={focusControl}
        >
          <LabelContent label={label} isRequired={isRequired} />
        </label>
      )}
      {isHeading && !control && label !== undefined ? (
        // Plusieurs enfants (cases à cocher, boutons radio…) : le groupe est nommé par le titre.
        <div
          role="group"
          aria-labelledby={labelId}
          aria-describedby={hasMessage ? messageId : undefined}
          className={styles.group}
        >
          {children}
        </div>
      ) : (
        wiredControl
      )}
      {hasMessage && (
        <span
          id={messageId}
          role={isCritical ? "alert" : undefined}
          className={[styles.message, styles[messageType]].join(" ")}
        >
          {message}
        </span>
      )}
    </div>
  );
}

Field.displayName = "Field";
