import type { PickerItem } from "../../words/providerWords";

export default function ItemName({ item }: { item: PickerItem }) {
  return (
    <span className="picker-name">
      {item.icon && <img className="provider-icon" src={item.icon} alt="" />}
      <span>{item.custom ? `استخدم «${item.name}»` : item.name}</span>
    </span>
  );
}
