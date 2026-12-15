import { useEffect, useRef, useState } from "react";
import PickerTrigger from "./PickerTrigger";
import PickerList from "./PickerList";
import { useOutsideClick } from "../../hooks/useOutsideClick";
import type { PickerGroup, PickerItem, PickerSettings } from "../../words/providerWords";

type SearchPickerProps = { settings: PickerSettings; groups: PickerGroup[]; emptyText: string; startOpen: boolean; onPick: (item: PickerItem) => void };

export default function SearchPicker({ settings, groups, emptyText, startOpen, onPick }: SearchPickerProps) {
  const holder = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(startOpen);
  const [typed, setTyped] = useState("");
  const [picked, setPicked] = useState<PickerItem | null>(null);
  useOutsideClick(holder, () => setOpen(false));
  useEffect(() => { if (open) search.current?.focus(); }, [open]);
  const pick = (item: PickerItem) => { setPicked(item); setOpen(false); onPick(item); };
  return (
    <div ref={holder} className="search-picker" data-open={String(open)}>
      <PickerTrigger picked={picked} label={settings.label} open={open} onToggle={() => setOpen(!open)} />
      <div className="picker-panel">
        <input ref={search} type="search" className="picker-search" placeholder={settings.placeholder} aria-label={settings.placeholder} autoComplete="off" value={typed} onChange={(event) => setTyped(event.target.value)} />
        <PickerList groups={groups} typed={typed} allowCustom={settings.allowCustom} emptyText={emptyText} pickedId={picked?.id} onPick={pick} />
      </div>
    </div>
  );
}
