type CategoryFilterProps = { categories: string[]; chosen: string; onChoose: (category: string) => void };

export default function CategoryFilter({ categories, chosen, onChoose }: CategoryFilterProps) {
  return (
    <div className="category-row" role="group" aria-label="التصنيف">
      <button type="button" aria-pressed={chosen === ""} onClick={() => onChoose("")}>الكل</button>
      {categories.map((category) => (
        <button key={category} type="button" aria-pressed={chosen === category} onClick={() => onChoose(category)}>{category}</button>
      ))}
    </div>
  );
}
