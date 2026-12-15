import ItemName from "./ItemName";
import type { PickerItem } from "../../words/providerWords";

type PickerOptionProps = { item: PickerItem; picked: boolean; onPick: (item: PickerItem) => void };

export default function PickerOption({ item, picked, onPick }: PickerOptionProps) {
  return (
    <button type="button" className="picker-option" aria-pressed={picked} onClick={() => onPick(item)}>
      <ItemName item={item} />
      {item.hint && <span className="picker-hint" dir="auto">{item.hint}</span>}
    </button>
  );
}
