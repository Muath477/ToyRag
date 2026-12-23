import { useState } from "react";
import PickerTrigger from "./PickerTrigger";
import PickerList from "./PickerList";
import { usePickerPanel } from "../../hooks/usePickerPanel";
import type { PickerGroup, PickerItem, PickerSettings } from "../../words/providerWords";

type SearchPickerProps = { settings: PickerSettings; groups: PickerGroup[]; emptyText: string; startOpen: boolean; onPick: (item: PickerItem) => void };

export default function SearchPicker({ settings, groups, emptyText, startOpen, onPick }: SearchPickerProps) {
  const panel = usePickerPanel(startOpen);
  const [typed, setTyped] = useState("");
  const [picked, setPicked] = useState<PickerItem | null>(null);
  const pick = (item: PickerItem) => { setPicked(item); panel.close(); onPick(item); };
  return (
    <div ref={panel.holder} className="search-picker" data-open={String(panel.open)} onKeyDown={panel.closeOnEscape}>
      <PickerTrigger picked={picked} label={settings.label} open={panel.open} onToggle={() => panel.setOpen(!panel.open)} />
      <div className="picker-panel">
        <input ref={panel.search} type="search" className="picker-search" placeholder={settings.placeholder} aria-label={settings.placeholder} autoComplete="off" value={typed} onChange={(event) => setTyped(event.target.value)} />
        <PickerList groups={groups} typed={typed} allowCustom={settings.allowCustom} emptyText={emptyText} pickedId={picked?.id} onPick={pick} />
      </div>
    </div>
  );
}
