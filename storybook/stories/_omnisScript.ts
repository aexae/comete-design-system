/**
 * Script d'import Omnis d'une icône, généré dans le navigateur (Icon Explorer).
 *
 * Le format vient de `@aexae/comete-icons` (`buildOmnisImportScript`), le même
 * que `pnpm omnis:script` dans comete-icons : seul le rendu PNG change (canvas
 * ici, resvg là-bas). Les couleurs sont celles du thème clair, lues sur un bloc
 * `data-theme="light"` pour ne pas dépendre du thème affiché.
 */
import {
  bakeOmnisColors,
  buildOmnisImportScript,
  type IconProps,
  type OmnisScriptIcon,
  omnisScriptBytes,
  omnisScriptFileName,
  wrapSvgInto32,
} from "@aexae/comete-icons";
import type { ComponentType } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

/** Lit un token en thème clair, quel que soit le thème de la page. */
function createLightTokenResolver(): { resolve: (token: string) => string; dispose: () => void } {
  const probe = document.createElement("div");
  probe.setAttribute("data-theme", "light");
  probe.hidden = true;
  document.body.appendChild(probe);
  const style = getComputedStyle(probe);
  return {
    resolve: (token) => {
      const value = style.getPropertyValue(token).trim();
      if (!value) throw new Error(`Token ${token} introuvable : couleur non devinée`);
      return value;
    },
    dispose: () => probe.remove(),
  };
}

/** SVG de l'icône du paquet, tel que le génère son composant React. */
function iconSvg(
  Component: ComponentType<IconProps>,
  variant: IconProps["variant"],
  spacing: IconProps["spacing"]
): string {
  return renderToStaticMarkup(createElement(Component, { variant, spacing }));
}

/** Rasterise un SVG en PNG transparent de `px` × `px`. */
async function rasterize(svg: string, px: number): Promise<Uint8Array> {
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  const root = doc.documentElement;
  root.setAttribute("width", String(px));
  root.setAttribute("height", String(px));
  root.removeAttribute("class");
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(root)], { type: "image/svg+xml;charset=utf-8" })
  );
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = px;
    canvas.height = px;
    canvas.getContext("2d")?.drawImage(img, 0, 0, px, px);
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/png");
    });
    if (!blob) throw new Error("Rendu PNG impossible");
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Construit le script Omnis d'une icône (16 px outlined spacing none, 32 px
 * duotone) pour l'ID donné, et renvoie son nom de fichier et son texte.
 */
export async function buildIconOmnisScript(
  name: string,
  Component: ComponentType<IconProps>,
  omnisId: number
): Promise<{ fileName: string; bytes: Uint8Array }> {
  const tokens = createLightTokenResolver();
  try {
    const icon: OmnisScriptIcon = {
      name,
      omnisId,
      png16: await rasterize(
        bakeOmnisColors(iconSvg(Component, "outlined", "none"), tokens.resolve),
        16
      ),
      png32: await rasterize(
        wrapSvgInto32(bakeOmnisColors(iconSvg(Component, "duotone", "default"), tokens.resolve)),
        32
      ),
    };
    // REASON: corps en Latin-1 (accents des messages W_WORKING), jamais en UTF-8.
    return {
      fileName: omnisScriptFileName([icon]),
      bytes: omnisScriptBytes(buildOmnisImportScript([icon])),
    };
  } finally {
    tokens.dispose();
  }
}
