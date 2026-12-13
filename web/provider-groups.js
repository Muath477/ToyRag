export function providerGroups(providers, showAll) {
  const asItem = (provider) => ({
    id: provider.id,
    name: provider.label,
    icon: provider.icon,
    hint: provider.saved ? "المفتاح محفوظ" : "",
    provider: provider,
  });
  const popular = { title: "", items: providers.filter((provider) => provider.popular).map(asItem) };
  if (!showAll) {
    return [popular];
  }
  const others = { title: "الباقي", items: providers.filter((provider) => !provider.popular).map(asItem) };
  return [{ ...popular, title: "الأشهر" }, others];
}

export function explainCount(count) {
  if (count === 0) {
    return "الشركة ما أعطت قائمة. اكتب اسم الموديل بنفسك.";
  }
  return `لقيت ${count} موديل. اختر واحد.`;
}
