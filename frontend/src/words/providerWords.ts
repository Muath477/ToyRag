import type { CatalogModel, Provider } from "../api/providers";

export type PickerItem = { id: string; name: string; icon?: string; hint?: string; custom?: boolean; provider?: Provider };
export type PickerGroup = { title: string; items: PickerItem[] };

const providerItem = (provider: Provider): PickerItem => ({
  id: provider.id, name: provider.label, icon: provider.icon, hint: provider.saved ? "المفتاح محفوظ" : "", provider,
});

export function providerGroups(providers: Provider[], showAll: boolean): PickerGroup[] {
  const popular = providers.filter((provider) => provider.popular).map(providerItem);
  if (!showAll) return [{ title: "", items: popular }];
  const others = providers.filter((provider) => !provider.popular).map(providerItem);
  return [{ title: "الأشهر", items: popular }, { title: "الباقي", items: others }];
}

export function modelGroups(models: CatalogModel[], icon: string): PickerGroup[] {
  return [{ title: "", items: models.map((model) => ({ id: model.id, name: model.name, icon, hint: model.name === model.id ? "" : model.id })) }];
}

export function explainCount(count: number) {
  return count === 0 ? "الشركة ما أعطت قائمة. اكتب اسم الموديل بنفسك." : `لقيت ${count} موديل. اختر واحد.`;
}

export type PickerSettings = { label: string; placeholder: string; allowCustom?: boolean };

export const PROVIDER_PICKER: PickerSettings = { label: "اختر المزود", placeholder: "دوّر على المزود" };

export const MODEL_PICKER: PickerSettings = { label: "اختر الموديل", placeholder: "دوّر على الموديل أو اكتب اسمه", allowCustom: true };

export const MODEL_EMPTY = {
  start: "",
  waiting: "اضغط «جيب الموديلات» أو اكتب اسم الموديل بنفسك.",
  fetched: "ما لقيت موديل بهالاسم. اكتب اسمه كامل عشان تستخدمه.",
};

export const NO_KEYS = "ما أضفت موديلات API للحين. اضغط «أضف موديل» واختر الشركة.";

export const KEYS_FAILED = "ما قدرت أجيب مفاتيحك. حدّث الصفحة وتلقاها.";
