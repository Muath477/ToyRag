import type { PickerGroup, PickerItem } from "../words/providerWords";

const SHOWN_LIMIT = 200;

export function filterGroups(groups: PickerGroup[], typed: string) {
  const words = typed.trim().toLowerCase();
  const shown: PickerGroup[] = [];
  let count = 0;
  for (const group of groups) {
    const items = group.items.filter((item) => `${item.name} ${item.id}`.toLowerCase().includes(words)).slice(0, SHOWN_LIMIT - count);
    if (items.length > 0) shown.push({ ...group, items });
    count += items.length;
  }
  return shown;
}

export function customItem(groups: PickerGroup[], typed: string): PickerItem | null {
  const name = typed.trim();
  const known = groups.some((group) => group.items.some((item) => item.id === name));
  return name === "" || known ? null : { id: name, name, custom: true };
}
