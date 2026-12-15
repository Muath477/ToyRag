type ModelChipProps = { model: string; onRemove: () => void };

export default function ModelChip({ model, onRemove }: ModelChipProps) {
  return (
    <li className="model-chip">
      <span dir="ltr">{model}</span>
      <button type="button" className="chip-remove" aria-label={`شيل ${model}`} onClick={onRemove}>×</button>
    </li>
  );
}
