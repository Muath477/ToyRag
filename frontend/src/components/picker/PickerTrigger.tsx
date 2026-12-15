import Icon from "../shell/Icon";
import ItemName from "./ItemName";
import type { PickerItem } from "../../words/providerWords";

type PickerTriggerProps = { picked: PickerItem | null; label: string; open: boolean; onToggle: () => void };

export default function PickerTrigger({ picked, label, open, onToggle }: PickerTriggerProps) {
  return (
    <button type="button" className="picker-trigger" aria-expanded={open} onClick={onToggle}>
      {picked ? <ItemName item={picked} /> : <span className="picker-placeholder">{label}</span>}
      <Icon name="updown" />
    </button>
  );
}
