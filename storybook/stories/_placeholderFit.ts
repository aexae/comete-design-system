import { expect } from "storybook/test";

/**
 * Vérifie que le placeholder de chaque champ vide tient en entier dans son champ.
 *
 * REASON: un placeholder coupé ne se voit ni dans jsdom ni dans `scrollWidth`. On mesure
 * donc le texte dans un gabarit qui reprend la typographie calculée du champ.
 */
export function expectPlaceholdersToFit(canvasElement: HTMLElement): void {
  const inputs = Array.from(canvasElement.querySelectorAll<HTMLInputElement>("input[placeholder]"));
  void expect(inputs.length).toBeGreaterThan(0);
  for (const input of inputs) {
    const computed = getComputedStyle(input);
    const probe = document.createElement("span");
    probe.textContent = input.placeholder;
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    probe.style.whiteSpace = "pre";
    probe.style.fontFamily = computed.fontFamily;
    probe.style.fontSize = computed.fontSize;
    probe.style.fontWeight = computed.fontWeight;
    probe.style.letterSpacing = computed.letterSpacing;
    canvasElement.appendChild(probe);
    const needed = probe.getBoundingClientRect().width;
    probe.remove();
    // 0.5 px de tolérance : arrondi de mise en page entre moteurs.
    void expect(input.getBoundingClientRect().width).toBeGreaterThanOrEqual(needed - 0.5);
  }
}
