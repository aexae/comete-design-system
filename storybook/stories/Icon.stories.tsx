import {
  Button,
  Divider,
  Drawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerProvider,
  Field,
  Icon,
  Popover,
  SearchField,
  Select,
  ToggleButton,
  ToggleButtonGroup,
} from "@aexae/comete-design-system";
import type { IconComponentProps } from "@aexae/comete-design-system";
import * as Icons from "@aexae/comete-icons";
import type { IconColor, IconName, IconProps, IconVariant } from "@aexae/comete-icons";
// `searchIcons` / `getIconTags` / `getIconOmnisIds` : recherche par usage et par
// ID Omnis, arrivée sur main depuis (#344). Conservée telle quelle.
import {
  getIconOmnisIds,
  getIconTags,
  iconRegistry,
  nextFreeOmnisId,
  omnisIconSlot,
  searchIcons,
} from "@aexae/comete-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties, ComponentType, ReactElement } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Dialog, DialogTrigger } from "react-aria-components";
import { DocsTabsPage } from "../.storybook/DocsTabsPage";
import { GuidelinesFlat } from "./_guidelines";
import { ICON_FIGMA_FILE, ICON_FIGMA_NODES } from "./_iconFigmaNodes";
import { Labeled, LabeledRow } from "./_labeled";
import { buildIconOmnisScript } from "./_omnisScript";

// ----------------------------------------------------------------------
// Build icon name list from the registry (always in sync with the package)

const ICON_NAMES: IconName[] = Object.keys(iconRegistry).sort() as IconName[];

// ----------------------------------------------------------------------
// Figma design URLs

const FIGMA_FILE = "https://www.figma.com/design/YO9cW75K8aLcM5BbojZAqB/Com%C3%A8te-Design-System";

/** Builds a Figma URL with a specific node ID for the addon-designs panel */
const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

/**
 * Lien vers une icône dans le fichier Figma « Comète icons », ou vers la page des
 * icônes quand elle n'a pas de nœud relevé (table générée par `pnpm figma:icon-nodes`).
 */
const iconFigmaUrl = (name?: string): string => {
  const nodeId = name !== undefined ? ICON_FIGMA_NODES[name] : undefined;
  return `${ICON_FIGMA_FILE}?node-id=${(nodeId ?? "0:1").replace(":", "-")}`;
};

// ----------------------------------------------------------------------

const VARIANTS: IconVariant[] = ["outlined", "filled", "duotone"];

// REASON: la liste vient du paquet (comete-icons 0.14.0), plus de double saisie.
const COLORS: IconColor[] = [...Icons.ICON_COLORS];

// ----------------------------------------------------------------------

const meta: Meta<IconComponentProps> = {
  title: "Components/Icon",
  component: Icon,
  tags: ["autodocs"],
  argTypes: {
    icon: {
      control: "select",
      options: ICON_NAMES,
      description: "Name of the icon to render",
    },
    appearance: {
      control: "select",
      options: VARIANTS,
    },
    color: {
      control: "select",
      options: COLORS,
    },
    size: {
      control: { type: "number", min: 12, max: 64, step: 4 },
    },
    spacing: {
      control: "select",
      options: ["default", "none"],
    },
    "aria-label": {
      control: "text",
      description: "Accessible label (makes the icon non-decorative)",
    },
  },
  args: {
    icon: "AddBox",
    appearance: "outlined",
    color: "default",
    size: 24,
    spacing: "default",
  },
  parameters: {
    docs: {
      description: {
        component:
          "Pictogramme de la bibliothèque Comète, qui renforce une action, un statut ou un libellé. Pas pour une icône mise en avant sur une tuile (IconTile), une image narrative (Illustration) ou une marque (Logo).",
      },
      page: () => (
        <DocsTabsPage
          guidelines={
            <GuidelinesFlat
              when={[
                "Renforcer visuellement une action, un statut ou une étiquette par un pictogramme.",
                "variant (outlined/filled/duotone) et color sémantique selon le contexte.",
                "Buttons, menus, listes, tags — partout où un pictogramme renforce la compréhension de l'action ou du statut.",
              ]}
              avoid={[
                "Une icône mise en avant sur une tuile colorée → IconTile.",
                "Une image narrative → Illustration.",
                "Un logo de produit → Logo.",
              ]}
              best={[
                "Accompagner d'un texte, ou fournir un aria-label si l'icône est seule et signifiante.",
                "Taille et couleur cohérentes avec le texte adjacent ; icône décorative → aria-hidden.",
                "Choisir le `variant` adapté : `outlined` par défaut, `filled` pour les états actifs, `duotone` pour l'emphase.",
              ]}
              accessibility={[
                "Icône seule signifiante → fournir un `aria-label` ; décorative → `aria-hidden`.",
                "Taille et couleur cohérentes avec le texte adjacent (contraste suffisant).",
                "Si l'icône est le seul contenu d'un bouton, le bouton parent doit porter un `aria-label`.",
              ]}
            />
          }
        />
      ),
    },
    design: {
      type: "figma",
      url: figmaUrl("5133-3041"),
    },
  },
};

export default meta;
type Story = StoryObj<IconComponentProps>;

// ----------------------------------------------------------------------
// Helpers SVG / PNG

function findVisibleSvg(container: HTMLElement): SVGSVGElement | null {
  const svgs = Array.from(container.querySelectorAll<SVGSVGElement>("svg"));
  return svgs.find((svg) => getComputedStyle(svg).display !== "none") ?? null;
}

function buildExportSvg(container: HTMLElement): SVGSVGElement | null {
  const original = findVisibleSvg(container);
  if (!original) return null;
  const clone = original.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");

  const origEls = Array.from(original.querySelectorAll<SVGElement>("*"));
  const cloneEls = Array.from(clone.querySelectorAll<SVGElement>("*"));

  for (let i = 0; i < origEls.length; i++) {
    const cs = getComputedStyle(origEls[i]);
    const ce = cloneEls[i];
    const fill = cs.fill;
    if (fill) ce.style.fill = fill;
    const stroke = cs.stroke;
    if (stroke && stroke !== "none") ce.style.stroke = stroke;
  }
  return clone;
}

function buildSvgString(container: HTMLElement): string | null {
  const svgEl = buildExportSvg(container);
  if (!svgEl) return null;
  return new XMLSerializer().serializeToString(svgEl);
}

function buildSvgBlob(container: HTMLElement): Blob | null {
  const str = buildSvgString(container);
  if (!str) return null;
  return new Blob([str], { type: "image/svg+xml;charset=utf-8" });
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Rastérise l'icône affichée en PNG.
 *
 * Isolé du téléchargement parce que le presse-papiers en a besoin aussi :
 * `ClipboardItem` veut un `Blob`, pas un fichier déjà posé sur le disque.
 */
async function buildPngBlob(container: HTMLElement, targetHeight = 256): Promise<Blob | null> {
  const svgEl = buildExportSvg(container);
  if (!svgEl) return null;

  const vbParts = (svgEl.getAttribute("viewBox") ?? "").split(" ").map(Number);
  const vbW = vbParts[2] ?? 1;
  const vbH = vbParts[3] ?? 1;
  const targetWidth = Math.round((targetHeight * vbW) / vbH);

  svgEl.setAttribute("width", String(targetWidth));
  svgEl.setAttribute("height", String(targetHeight));

  const svgString = new XMLSerializer().serializeToString(svgEl);
  const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = url;
  });

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  URL.revokeObjectURL(url);

  return await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((pngBlob) => {
      resolve(pngBlob);
    }, "image/png");
  });
}

async function downloadPng(
  container: HTMLElement,
  filename: string,
  targetHeight = 256
): Promise<void> {
  const blob = await buildPngBlob(container, targetHeight);
  if (blob) downloadBlob(blob, filename);
}

// ----------------------------------------------------------------------
// IconWithDownload — rendu d'une icône + boutons SVG / PNG

function IconWithDownload(props: IconComponentProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const icon = props.icon ?? "AddBox";

  const handleDownloadSvg = useCallback(() => {
    if (!containerRef.current) return;
    const blob = buildSvgBlob(containerRef.current);
    if (!blob) return;
    downloadBlob(blob, `${icon}.svg`);
  }, [icon]);

  const handleDownloadPng = useCallback(() => {
    if (!containerRef.current) return;
    void downloadPng(containerRef.current, `${icon}.png`);
  }, [icon]);

  const btnStyle: CSSProperties = {
    fontSize: 11,
    fontWeight: 600,
    padding: "3px 10px",
    border: "1px solid var(--border-neutral-subtle)",
    borderRadius: 5,
    background: "var(--background-neutral-subtle-default)",
    color: "var(--text-neutral-subtlest-default)",
    cursor: "pointer",
    letterSpacing: "0.03em",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div ref={containerRef}>
        <Icon {...props} />
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        <button type="button" onClick={handleDownloadSvg} style={btnStyle}>
          SVG
        </button>
        <button type="button" onClick={handleDownloadPng} style={btnStyle}>
          PNG
        </button>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------

export const Default: Story = {
  render: (args) => <IconWithDownload {...args} />,
};

export const Filled: Story = {
  args: { icon: "AddBox", appearance: "filled" },
  render: (args) => <IconWithDownload {...args} />,
};

export const Duotone: Story = {
  args: { icon: "AddBox", appearance: "duotone" },
  render: (args) => <IconWithDownload {...args} />,
};

export const Size16: Story = {
  args: { icon: "AddBox", size: 16, spacing: "none" },
  render: (args) => <IconWithDownload {...args} />,
};

export const Size48: Story = {
  args: { icon: "AddBox", size: 48 },
  render: (args) => <IconWithDownload {...args} />,
};

export const WithLabel: Story = {
  args: { icon: "AddBox", "aria-label": "Erreur" },
  render: (args) => <IconWithDownload {...args} />,
};

// ----------------------------------------------------------------------
// Showcase : all colors for a single icon

export const AllColors: Story = {
  render: (args) => (
    <LabeledRow gap={12} align="center">
      {COLORS.map((c) => (
        <Labeled key={c} label={c}>
          <div
            style={{
              padding: 8,
              borderRadius: 8,
              background: c === "inverted" ? "var(--background-brand-bold-default)" : undefined,
            }}
          >
            <Icon {...args} color={c} icon="AddBox" />
          </div>
        </Labeled>
      ))}
    </LabeledRow>
  ),
};

// Showcase : all variants for a single icon

export const AllVariants: Story = {
  render: (args) => (
    <LabeledRow align="center">
      {VARIANTS.map((v) => (
        <Labeled key={v} label={v}>
          <Icon {...args} appearance={v} icon="AddBox" />
        </Labeled>
      ))}
    </LabeledRow>
  ),
};

// ----------------------------------------------------------------------
// Icon Explorer — parcourir et copier toutes les icônes

type IconComponent = ComponentType<IconProps>;

const ICON_ENTRIES: Array<[string, IconComponent]> = Object.entries(
  Icons as Record<string, unknown>
).filter(
  (entry): entry is [string, IconComponent] =>
    typeof entry[1] === "function" && /^[A-Z]/.test(entry[0])
);

const ICON_COMPONENTS = new Map<string, IconComponent>(ICON_ENTRIES);

/** Infobulle d'une carte : usages Comète et ID Omnis, en plus du nom technique. */
function iconCardTitle(name: string): string {
  const tags = getIconTags(name as IconName);
  const ids = getIconOmnisIds(name as IconName);
  return [
    name,
    tags.length > 0 ? `Usages : ${tags.join(", ")}` : undefined,
    ids.length > 0 ? `ID Omnis : ${ids.join(", ")}` : undefined,
    "Cliquer pour copier le SVG",
  ]
    .filter(Boolean)
    .join("\n");
}

type IconSpacing = "default" | "none";

interface IconCardProps {
  name: string;
  Component: IconComponent;
  variant: IconVariant;
  color: IconColor;
  size: number;
  spacing: IconSpacing;
  isCopied: boolean;
  isSelected: boolean;
  /** ID Omnis affichés sous le nom (recherche par ID uniquement). */
  omnisIds?: string;
  onClick: (name: string, container: HTMLElement) => void;
}

/**
 * Carte de la grille — icône + nom, et ID Omnis quand la recherche est un ID.
 * Hover : background subtle + cursor pointer.
 * Sélectionnée (panneau ouvert) : outline brand.
 * Copiée : check + label « Copié ! » pendant 1.5 s.
 */
function IconCard({
  name,
  Component,
  variant,
  color,
  size,
  spacing,
  isCopied,
  isSelected,
  omnisIds,
  onClick,
}: IconCardProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <button
      type="button"
      onClick={() => {
        if (containerRef.current) onClick(name, containerRef.current);
      }}
      title={iconCardTitle(name)}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        padding: "16px 8px",
        border: `1.5px solid ${isSelected ? "var(--border-selected-default)" : "transparent"}`,
        borderRadius: 8,
        background: isCopied
          ? "var(--background-success-subtlest-default)"
          : isSelected
            ? "var(--background-selected-subtle-default)"
            : "transparent",
        cursor: "pointer",
        width: "100%",
        transition: "background 0.15s, border-color 0.15s",
        fontFamily: "inherit",
      }}
      onMouseEnter={(e) => {
        if (!isCopied && !isSelected) {
          e.currentTarget.style.background = "var(--background-neutral-subtlest-hovered)";
        }
      }}
      onMouseLeave={(e) => {
        if (!isCopied && !isSelected) {
          e.currentTarget.style.background = "transparent";
        }
      }}
    >
      <div ref={containerRef}>
        <Component variant={variant} color={color} spacing={spacing} size={size} />
      </div>
      <span
        style={{
          fontSize: 10,
          color: isCopied
            ? "var(--text-success-bold-default)"
            : isSelected
              ? "var(--text-selected-default)"
              : "var(--text-neutral-subtlest-default)",
          textAlign: "center",
          lineHeight: 1.2,
          width: "100%",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          fontWeight: isCopied || isSelected ? 600 : 400,
        }}
      >
        {isCopied ? "✓ Copié !" : name}
      </span>
      {omnisIds !== undefined && (
        <span
          style={{
            marginTop: -4,
            fontSize: 10,
            fontFamily: "var(--font-family-code), monospace",
            color: "var(--text-neutral-subtle-default)",
            textAlign: "center",
            lineHeight: 1.2,
            width: "100%",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {omnisIds}
        </span>
      )}
    </button>
  );
}

// ----------------------------------------------------------------------
// IconDetailPanel — Drawer DS montrant les détails d'une icône (pattern
// Material Symbols : preview en grand, variants cliquables, slider taille,
// code d'import + boutons de téléchargement)

interface IconDetailPanelProps {
  name: string;
  Component: IconComponent;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const PANEL_SIZE_MIN = 16;
const PANEL_SIZE_MAX = 128;
const PANEL_SIZE_DEFAULT = 96;

// La grille est un catalogue : elle montre les icônes à une taille et un
// spacing fixes, pour rester lisible et comparable. Les réglages d'essai
// (taille, spacing, couleur, variante) vivent dans le panneau de détail.
const GRID_ICON_SIZE = 24;
const GRID_ICON_SPACING: IconSpacing = "default";

function IconDetailPanel({
  name,
  Component,
  isOpen,
  onOpenChange,
}: IconDetailPanelProps): ReactElement {
  const previewRef = useRef<HTMLButtonElement>(null);
  const [panelVariant, setPanelVariant] = useState<IconVariant>("outlined");
  const [panelColor, setPanelColor] = useState<IconColor>("default");
  const [panelSpacing, setPanelSpacing] = useState<IconSpacing>("default");
  const [panelSize, setPanelSize] = useState(PANEL_SIZE_DEFAULT);
  const [codeCopied, setCodeCopied] = useState(false);
  const [svgCopied, setSvgCopied] = useState(false);
  const [pngCopied, setPngCopied] = useState(false);
  const [omnisError, setOmnisError] = useState<string | null>(null);
  const [omnisIdCopied, setOmnisIdCopied] = useState(false);
  const codeCopyTimerRef = useRef<number | null>(null);
  const svgCopyTimerRef = useRef<number | null>(null);
  const pngCopyTimerRef = useRef<number | null>(null);
  const omnisIdCopyTimerRef = useRef<number | null>(null);

  // Reset variant + couleur + taille + feedback à chaque ouverture sur une
  // nouvelle icône.
  useEffect(() => {
    if (isOpen) {
      setPanelVariant("outlined");
      setPanelColor("default");
      setPanelSpacing("default");
      setPanelSize(PANEL_SIZE_DEFAULT);
      setCodeCopied(false);
      setSvgCopied(false);
      setPngCopied(false);
      setOmnisError(null);
      setOmnisIdCopied(false);
    }
  }, [isOpen, name]);

  useEffect(
    () => () => {
      if (codeCopyTimerRef.current !== null) {
        window.clearTimeout(codeCopyTimerRef.current);
      }
      if (svgCopyTimerRef.current !== null) {
        window.clearTimeout(svgCopyTimerRef.current);
      }
      if (pngCopyTimerRef.current !== null) {
        window.clearTimeout(pngCopyTimerRef.current);
      }
      if (omnisIdCopyTimerRef.current !== null) {
        window.clearTimeout(omnisIdCopyTimerRef.current);
      }
    },
    []
  );

  /** Clic sur la preview → copie le SVG (variant + taille courants) + check. */
  const handleCopySvg = (): void => {
    if (!previewRef.current) return;
    const svgString = buildSvgString(previewRef.current);
    if (svgString) void navigator.clipboard.writeText(svgString);
    setSvgCopied(true);
    if (svgCopyTimerRef.current !== null) {
      window.clearTimeout(svgCopyTimerRef.current);
    }
    svgCopyTimerRef.current = window.setTimeout(() => {
      setSvgCopied(false);
    }, 1500);
  };

  // Code d'import — n'écrit que ce qui s'écarte des valeurs par défaut, pour
  // que le snippet reste collable tel quel sans bruit.
  const omnisIds = getIconOmnisIds(name as IconName);
  // Icône déjà dans #ICONS : le script la réimporte sur son ID. Sinon, prochain
  // ID libre d'après data/omnis-icons.csv de comete-icons.
  const omnisScriptId = omnisIds[0] ?? nextFreeOmnisId();
  const omnisScriptSlot = omnisIconSlot(omnisScriptId);

  const omnisScriptHelp = `${
    omnisIds.length > 0
      ? "Réimporte l’icône sur son ID dans #ICONS"
      : `Ajoute l’icône dans #ICONS sur le prochain ID libre (${omnisScriptId}), à renseigner ensuite dans data/omnis-icons.csv de comete-icons`
  }${
    omnisScriptSlot ? `, ${omnisScriptSlot.page} slot ${omnisScriptSlot.slot}` : ""
  }. Jouer d’abord oicons_page_slot_154.`;

  const handleCopyOmnisId = (): void => {
    void navigator.clipboard.writeText(omnisIds.join(", "));
    setOmnisIdCopied(true);
    if (omnisIdCopyTimerRef.current !== null) {
      window.clearTimeout(omnisIdCopyTimerRef.current);
    }
    omnisIdCopyTimerRef.current = window.setTimeout(() => {
      setOmnisIdCopied(false);
    }, 1500);
  };

  const handleDownloadOmnisScript = (): void => {
    setOmnisError(null);
    buildIconOmnisScript(name, Component, omnisScriptId)
      .then(({ fileName, bytes }) => {
        downloadBlob(
          new Blob([new Uint8Array(bytes)], { type: "text/plain;charset=windows-1252" }),
          fileName
        );
      })
      .catch((error: unknown) => {
        setOmnisError(error instanceof Error ? error.message : String(error));
      });
  };

  const importCode = [
    `<Icon icon="${name}"`,
    panelVariant === "outlined" ? "" : ` appearance="${panelVariant}"`,
    panelColor === "default" ? "" : ` color="${panelColor}"`,
    panelSpacing === "default" ? "" : ` spacing="${panelSpacing}"`,
    " />",
  ].join("");

  const handleCopyCode = (): void => {
    void navigator.clipboard.writeText(importCode);
    setCodeCopied(true);
    if (codeCopyTimerRef.current !== null) {
      window.clearTimeout(codeCopyTimerRef.current);
    }
    codeCopyTimerRef.current = window.setTimeout(() => {
      setCodeCopied(false);
    }, 1500);
  };

  // Nom de fichier des exports — la couleur n'y figure que si elle s'écarte du
  // défaut, sinon deux teintes de la même icône écraseraient le même fichier.
  const exportBase = [
    name,
    panelVariant,
    panelColor === "default" ? "" : panelColor,
    panelSpacing === "default" ? "" : "sans-marge",
  ]
    .filter(Boolean)
    .join("-");

  /**
   * Copie l'icône en PNG dans le presse-papiers.
   *
   * `ClipboardItem` n'existe pas partout (Firefox ne l'expose que derrière un
   * réglage) : sans lui, on retombe sur le téléchargement plutôt que d'avaler
   * le clic en silence.
   */
  const handleCopyPng = async (): Promise<void> => {
    if (!previewRef.current) return;
    const blob = await buildPngBlob(previewRef.current);
    if (!blob) return;

    if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
      downloadBlob(blob, `${exportBase}.png`);
      return;
    }
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    setPngCopied(true);
    if (pngCopyTimerRef.current !== null) {
      window.clearTimeout(pngCopyTimerRef.current);
    }
    pngCopyTimerRef.current = window.setTimeout(() => {
      setPngCopied(false);
    }, 1500);
  };

  const handleDownloadSvg = (): void => {
    if (!previewRef.current) return;
    const blob = buildSvgBlob(previewRef.current);
    if (blob) downloadBlob(blob, `${exportBase}.svg`);
  };

  const handleDownloadPng = (): void => {
    if (!previewRef.current) return;
    void downloadPng(previewRef.current, `${exportBase}.png`);
  };

  const sectionLabel: CSSProperties = {
    fontSize: 11,
    fontWeight: 600,
    color: "var(--text-neutral-subtlest-default)",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginBottom: 8,
  };

  return (
    <Drawer
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement="right"
      // Responsive : min 360 px pour que les boutons du footer + le code
      // d'import ne soient pas tronqués sur petits écrans ; 30 % d'écran
      // sur grand écran ; plafonné à 440 px pour ne pas dominer la grille.
      size="clamp(360px, 30vw, 440px)"
      aria-label={`Détails de l'icône ${name}`}
    >
      <DrawerHeader onClose={() => onOpenChange(false)}>{name}</DrawerHeader>
      <DrawerBody>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Preview SVG cliquable → copie le SVG (variant + taille courants). */}
          <button
            ref={previewRef}
            type="button"
            onClick={handleCopySvg}
            title="Cliquer pour copier le SVG"
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 32,
              minHeight: 160,
              background: svgCopied
                ? "var(--background-success-subtlest-default)"
                : "var(--surface-sunken-default)",
              border: `1.5px solid ${svgCopied ? "var(--border-success-bold)" : "transparent"}`,
              borderRadius: 8,
              cursor: "pointer",
              transition: "background 0.15s, border-color 0.15s",
              fontFamily: "inherit",
              width: "100%",
            }}
            onMouseEnter={(e) => {
              if (!svgCopied) {
                e.currentTarget.style.background = "var(--background-neutral-subtlest-hovered)";
              }
            }}
            onMouseLeave={(e) => {
              if (!svgCopied) {
                e.currentTarget.style.background = "var(--surface-sunken-default)";
              }
            }}
          >
            <Component
              variant={panelVariant}
              color={panelColor}
              spacing={panelSpacing}
              size={panelSize}
            />
            {/* Feedback de copie en overlay (sans déplacer la preview) */}
            {svgCopied && (
              <span
                style={{
                  position: "absolute",
                  bottom: 8,
                  right: 8,
                  fontSize: 11,
                  fontWeight: 600,
                  color: "var(--text-success-bold-default)",
                  background: "var(--background-field-default)",
                  padding: "3px 8px",
                  borderRadius: 4,
                  border: "1px solid var(--border-success-bold)",
                }}
              >
                ✓ Copié
              </span>
            )}
          </button>

          {/* 3 variants cliquables */}
          <div>
            <div style={sectionLabel}>Variants — clique pour changer</div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 8,
              }}
            >
              {VARIANTS.map((v) => {
                const isActive = v === panelVariant;
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      setPanelVariant(v);
                    }}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 6,
                      padding: 12,
                      background: isActive
                        ? "var(--background-selected-subtle-default)"
                        : "var(--surface-sunken-default)",
                      border: `1.5px solid ${isActive ? "var(--border-selected-default)" : "transparent"}`,
                      borderRadius: 6,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      transition: "background 0.15s, border-color 0.15s",
                    }}
                  >
                    <Component variant={v} color={panelColor} spacing={panelSpacing} size={32} />
                    <span
                      style={{
                        fontSize: 10,
                        color: isActive
                          ? "var(--text-selected-default)"
                          : "var(--text-neutral-subtlest-default)",
                        textTransform: "capitalize",
                        fontWeight: isActive ? 600 : 400,
                      }}
                    >
                      {v}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Couleur — la teinte choisie se propage à la preview ET aux
              vignettes de variants, et part dans les exports : `buildExportSvg`
              fige les styles calculés, donc le SVG et le PNG sortent déjà
              peints. */}
          <Select
            label="Couleur"
            items={COLORS.map((c) => ({ value: c, label: c }))}
            value={panelColor}
            onChange={(v) => {
              if (v !== null) setPanelColor(v as IconColor);
            }}
          />

          {/* Slider de taille */}
          <div>
            <div style={sectionLabel}>Taille — {panelSize} px</div>
            <input
              type="range"
              min={PANEL_SIZE_MIN}
              max={PANEL_SIZE_MAX}
              step={4}
              value={panelSize}
              onChange={(e) => {
                setPanelSize(Number(e.target.value));
              }}
              style={{
                width: "100%",
                cursor: "pointer",
                accentColor: "var(--background-brand-bold-default)",
              }}
            />
          </div>

          {/* Spacing — marge interne du viewBox. `none` colle le tracé aux
              bords, utile quand l'icône est déjà dans un conteneur qui porte
              son propre rembourrage. */}
          <div>
            <div style={sectionLabel}>Spacing</div>
            <ToggleButtonGroup
              aria-label="Spacing"
              selectionMode="single"
              selectedKeys={[panelSpacing]}
              onSelectionChange={(keys) => {
                const first = Array.from(keys as Set<string>)[0];
                if (first !== undefined) setPanelSpacing(first as IconSpacing);
              }}
            >
              {(["default", "none"] as const).map((s) => (
                <ToggleButton key={s} id={s}>
                  {s}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </div>

          <Divider appearance="bold" />

          {/* Omnis — l'icône dans Comète desktop (#ICONS). */}
          <div>
            <div style={sectionLabel}>Omnis</div>
            <div
              style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}
            >
              <Button
                appearance="subtle"
                iconBefore="ContentCopy"
                isDisabled={omnisIds.length === 0}
                onPress={handleCopyOmnisId}
              >
                {omnisIdCopied
                  ? "✓ ID copié"
                  : omnisIds.length > 0
                    ? `Copier l’id Omnis (${omnisIds.join(", ")})`
                    : "Aucun ID Omnis"}
              </Button>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Button
                  appearance="subtle"
                  iconBefore="Download"
                  onPress={handleDownloadOmnisScript}
                >
                  {omnisIds.length > 0
                    ? "Télécharger le script"
                    : `Télécharger le script (ID ${omnisScriptId})`}
                </Button>
                <DialogTrigger>
                  <Button appearance="subtle" iconBefore="Info" aria-label="À propos du script" />
                  <Popover placement="bottom">
                    <Dialog
                      aria-label="À propos du script"
                      style={{
                        padding: "var(--space100) var(--space150)",
                        outline: "none",
                        maxWidth: 260,
                      }}
                    >
                      <p
                        style={{
                          margin: 0,
                          fontFamily: "var(--font-family-primary)",
                          fontSize: "var(--font-size-ui-xxs)",
                          lineHeight: "var(--line-height-ui-xxs)",
                          color: "var(--text-neutral-boldest-default)",
                        }}
                      >
                        {omnisScriptHelp}
                      </p>
                    </Dialog>
                  </Popover>
                </DialogTrigger>
              </div>
              {omnisError && (
                <div
                  role="alert"
                  style={{ fontSize: 12, color: "var(--text-critical-bold-default)" }}
                >
                  {omnisError}
                </div>
              )}
            </div>
          </div>

          <Divider appearance="bold" />

          {/* Code d'import */}
          <div>
            <div style={sectionLabel}>Import</div>
            <button
              type="button"
              onClick={handleCopyCode}
              title="Cliquer pour copier"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                width: "100%",
                padding: "10px 12px",
                border: "1px solid var(--border-neutral-subtle)",
                borderRadius: 6,
                background: codeCopied
                  ? "var(--background-success-subtlest-default)"
                  : "var(--surface-sunken-default)",
                cursor: "pointer",
                fontFamily: "var(--font-family-code), monospace",
                fontSize: 12,
                color: "var(--text-neutral-boldest-default)",
                textAlign: "left",
                transition: "background 0.15s",
              }}
            >
              <code>{importCode}</code>
              <span
                style={{
                  fontSize: 11,
                  color: codeCopied
                    ? "var(--text-success-bold-default)"
                    : "var(--text-neutral-subtlest-default)",
                  fontWeight: 600,
                  fontFamily: "inherit",
                  flexShrink: 0,
                  marginLeft: 8,
                }}
              >
                {codeCopied ? "✓ Copié" : "Copier"}
              </span>
            </button>
          </div>

          {/* Téléchargement — secondaire : le pied du panneau est réservé à la
              copie, qui est le geste courant. */}
          <div>
            <div style={sectionLabel}>Télécharger</div>
            <div style={{ display: "flex", gap: 8 }}>
              <Button
                appearance="outlined"
                iconBefore="Download"
                isFullWidth
                onPress={handleDownloadSvg}
              >
                SVG
              </Button>
              <Button
                appearance="outlined"
                iconBefore="Download"
                isFullWidth
                onPress={handleDownloadPng}
              >
                PNG
              </Button>
            </div>
          </div>

          {/* Figma — ouvre le composant de l'icône dans le fichier Comète icons. */}
          <div>
            <div style={sectionLabel}>Figma</div>
            <Button
              appearance="outlined"
              iconBefore="Figma"
              iconAfter="OpenInNew"
              isFullWidth
              onPress={() => {
                window.open(iconFigmaUrl(name), "_blank", "noopener,noreferrer");
              }}
            >
              {name in ICON_FIGMA_NODES ? "Ouvrir l'icône dans Figma" : "Ouvrir la page des icônes"}
            </Button>
          </div>
        </div>
      </DrawerBody>
      <DrawerFooter>
        <Button
          appearance="outlined"
          iconBefore="ContentCopy"
          isFullWidth
          aria-label="Copier le SVG"
          onPress={handleCopySvg}
        >
          {svgCopied ? "✓ Copié" : "SVG"}
        </Button>
        <Button
          iconBefore="ContentCopy"
          isFullWidth
          aria-label="Copier le PNG"
          onPress={() => {
            void handleCopyPng();
          }}
        >
          {pngCopied ? "✓ Copié" : "PNG"}
        </Button>
      </DrawerFooter>
    </Drawer>
  );
}

function IconExplorer(): ReactElement {
  const [search, setSearch] = useState("");
  const [variant, setVariant] = useState<IconVariant>("outlined");
  const [color, setColor] = useState<IconColor>("default");
  const [copied, setCopied] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    []
  );

  // REASON: searchIcons cherche aussi dans les tags d'usage et les ID Omnis, et
  // classe les correspondances sur le nom en premier.
  const filtered = searchIcons(search).flatMap((name): Array<[string, IconComponent]> => {
    const Component = ICON_COMPONENTS.get(name);
    return Component ? [[name, Component]] : [];
  });

  /**
   * Clic sur une carte d'icône :
   * 1. Copie le SVG dans le clipboard.
   * 2. Affiche un check « ✓ Copié ! » sur la carte pendant 1.5 s.
   * 3. Ouvre le panneau de détail latéral (pattern Material Symbols).
   */
  function handleIconClick(name: string, container: HTMLElement): void {
    const svgString = buildSvgString(container);
    if (svgString) void navigator.clipboard.writeText(svgString);
    setCopied(name);
    setSelected(name);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCopied(null);
    }, 1500);
  }

  // Recherche faite de chiffres seulement : c'est un ID Omnis, on l'affiche sous le
  // nom de chaque icône (les ID qui commencent par la saisie, sinon tous).
  const idQuery = search.trim();
  const isIdSearch = /^\d+$/.test(idQuery);
  const omnisCaption = (name: string): string | undefined => {
    if (!isIdSearch) return undefined;
    const ids = getIconOmnisIds(name as IconName).map(String);
    const matching = ids.filter((id) => id.startsWith(idQuery));
    const shown = matching.length > 0 ? matching : ids;
    return shown.length > 0 ? shown.join(", ") : undefined;
  };

  // Composant de l'icône sélectionnée (pour passer au panneau de détail).
  const selectedComponent =
    selected !== null ? ICON_ENTRIES.find(([name]) => name === selected)?.[1] : null;

  const label: CSSProperties = {
    fontSize: 11,
    fontWeight: 600,
    marginBottom: 4,
    color: "var(--text-neutral-subtlest-default)",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  };

  return (
    <DrawerProvider>
      <div
        style={{
          padding: 24,
          fontFamily: "var(--font-family-primary, system-ui, sans-serif)",
          minHeight: "100vh",
        }}
      >
        {/* Barre d'outils */}
        <div
          style={{
            display: "flex",
            gap: 20,
            alignItems: "flex-end",
            flexWrap: "wrap",
            marginBottom: 20,
            padding: 16,
            background: "var(--surface-sunken-default)",
            borderRadius: 8,
            border: "1px solid var(--border-neutral-subtle)",
          }}
        >
          {/* Recherche — SearchField wrappé dans Field pour le label intégré */}
          <div style={{ flex: "1 1 220px", minWidth: 160 }}>
            <Field label="Recherche">
              <SearchField
                placeholder="Nom, usage ou ID Omnis…"
                value={search}
                onChange={setSearch}
              />
            </Field>
          </div>

          {/* Variant — ToggleButtonGroup n'a pas de prop label, label inline minimal */}
          <div>
            <div style={label}>Variant</div>
            <ToggleButtonGroup
              aria-label="Variant"
              selectionMode="single"
              selectedKeys={[variant]}
              onSelectionChange={(keys) => {
                const first = Array.from(keys as Set<string>)[0];
                if (first !== undefined) setVariant(first as IconVariant);
              }}
            >
              {VARIANTS.map((v) => (
                <ToggleButton key={v} id={v}>
                  {v}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </div>

          {/* Couleur — Select avec son label intégré */}
          <div style={{ width: 140 }}>
            <Select
              label="Couleur"
              items={COLORS.map((c) => ({ value: c, label: c }))}
              value={color}
              onChange={(v) => {
                if (v !== null) setColor(v as IconColor);
              }}
            />
          </div>
        </div>

        {/* Compteur */}
        <p
          style={{
            margin: "0 0 16px",
            fontSize: 13,
            color: "var(--text-neutral-subtlest-default)",
          }}
        >
          <strong style={{ color: "var(--text-neutral-boldest-default)" }}>
            {filtered.length}
          </strong>
          {" / "}
          {ICON_ENTRIES.length} icônes
          {search !== "" && ` — "${search}"`}
          {" · cliquer pour copier le SVG et ouvrir les détails"}
        </p>

        {/* Grille */}
        {filtered.length === 0 ? (
          <p
            style={{
              textAlign: "center",
              padding: 48,
              color: "var(--text-neutral-subtlest-default)",
            }}
          >
            Aucune icône pour &ldquo;{search}&rdquo;
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(88px, 1fr))",
              gap: 4,
            }}
          >
            {filtered.map(([name, Component]) => (
              <IconCard
                key={name}
                name={name}
                Component={Component}
                variant={variant}
                color={color}
                size={GRID_ICON_SIZE}
                spacing={GRID_ICON_SPACING}
                isCopied={copied === name}
                isSelected={selected === name}
                omnisIds={omnisCaption(name)}
                onClick={handleIconClick}
              />
            ))}
          </div>
        )}
      </div>
      {/* Drawer de détail latéral (pattern Material Symbols) — rendu
          inconditionnellement et contrôlé par `isOpen` pour bénéficier des
          transitions slide-in/out du Drawer DS. */}
      {selectedComponent !== null && selectedComponent !== undefined && (
        <IconDetailPanel
          name={selected ?? ""}
          Component={selectedComponent}
          isOpen={selected !== null}
          onOpenChange={(open) => {
            if (!open) setSelected(null);
          }}
        />
      )}
    </DrawerProvider>
  );
}

export const Explorer: Story = {
  name: "Icon Explorer",
  parameters: {
    layout: "fullscreen",
    // REASON: l'onglet Design est fixe par story, il ouvre la page des icônes ;
    // le lien vers l'icône sélectionnée est dans son volet de détail.
    design: { type: "figma", url: iconFigmaUrl() },
  },
  render: () => <IconExplorer />,
};
