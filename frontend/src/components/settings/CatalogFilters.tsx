import { KIND_NAMES } from "../../words/catalogWords";
import type { CatalogFilters as Filters } from "../../helpers/catalogFilter";

type CatalogFiltersProps = { filters: Filters; setFilters: (filters: Filters) => void };

export default function CatalogFilters({ filters, setFilters }: CatalogFiltersProps) {
  const change = (part: keyof Filters, value: string) => setFilters({ ...filters, [part]: value });
  return (
    <div className="catalog-tools">
      <input className="catalog-search" type="search" dir="auto" aria-label="ابحث في الموديلات" placeholder="ابحث: qwen، كود، عربي، صور" value={filters.search} onChange={(event) => change("search", event.target.value)} />
      <select aria-label="النوع" value={filters.kind} onChange={(event) => change("kind", event.target.value)}>
        <option value="">كل الأنواع</option>
        {Object.entries(KIND_NAMES).map(([kind, name]) => <option key={kind} value={kind}>{name}</option>)}
      </select>
      <select aria-label="يناسب جهازك؟" value={filters.fit} onChange={(event) => change("fit", event.target.value)}>
        <option value="">كل الأحجام</option>
        <option value="good">يناسب جهازك</option>
        <option value="slow">يناسب أو بطيء</option>
      </select>
    </div>
  );
}
