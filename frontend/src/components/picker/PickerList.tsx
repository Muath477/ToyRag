import { Fragment } from "react";
import PickerOption from "./PickerOption";
import { customItem, filterGroups } from "../../helpers/pickerGroups";
import type { PickerGroup, PickerItem } from "../../words/providerWords";

type PickerListProps = { groups: PickerGroup[]; typed: string; allowCustom?: boolean; emptyText: string; pickedId?: string; onPick: (item: PickerItem) => void };

export default function PickerList({ groups, typed, allowCustom, emptyText, pickedId, onPick }: PickerListProps) {
  const shown = filterGroups(groups, typed);
  const custom = allowCustom ? customItem(groups, typed) : null;
  return (
    <div className="picker-list">
      {shown.map((group, index) => (
        <Fragment key={index}>
          {group.title && <p className="picker-group">{group.title}</p>}
          {group.items.map((item) => <PickerOption key={item.id} item={item} picked={item.id === pickedId} onPick={onPick} />)}
        </Fragment>
      ))}
      {custom && <PickerOption item={custom} picked={false} onPick={onPick} />}
      {!custom && shown.length === 0 && <p className="picker-empty">{emptyText}</p>}
    </div>
  );
}
