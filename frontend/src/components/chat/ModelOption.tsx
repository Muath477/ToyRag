import Icon from "../shell/Icon";
import type { ChatModel } from "../../api/chat";
import { providerName } from "../../words/chatWords";

type ModelOptionProps = { model: ChatModel; chosen: boolean; onPick: (id: string) => void };

export default function ModelOption({ model, chosen, onPick }: ModelOptionProps) {
  const pickWithKey = (event: React.KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onPick(model.id);
  };
  return (
    <li role="option" tabIndex={0} aria-selected={chosen} data-id={model.id} onClick={() => onPick(model.id)} onKeyDown={pickWithKey}>
      <span dir="ltr">{model.model}</span>
      <small>{model.heavy ? "ثقيل على جهازك" : providerName(model.provider)}</small>
      <Icon name="check" />
    </li>
  );
}
