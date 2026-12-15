import type { ModelFamily } from "../api/settings";
import { judgeFit, type Device } from "./modelFit";
import { kindName } from "../words/catalogWords";

export type CatalogFilters = { search: string; kind: string; fit: string };

export const NO_FILTERS: CatalogFilters = { search: "", kind: "", fit: "" };

function matchesSearch(family: ModelFamily, words: string[]) {
  const text = `${family.name} ${family.about} ${kindName(family.kind)}`.toLowerCase();
  return words.every((word) => text.includes(word));
}

function fittingSizes(family: ModelFamily, fit: string, device: Device) {
  if (fit === "") return family.sizes;
  const allowed = fit === "good" ? ["good"] : ["good", "slow"];
  return family.sizes.filter((size) => allowed.includes(judgeFit(size.billions, device).level));
}

export function shownFamilies(families: ModelFamily[], filters: CatalogFilters, device: Device) {
  const words = filters.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return families
    .filter((family) => !filters.kind || family.kind === filters.kind)
    .filter((family) => matchesSearch(family, words))
    .map((family) => ({ ...family, sizes: fittingSizes(family, filters.fit, device) }))
    .filter((family) => family.sizes.length > 0);
}
