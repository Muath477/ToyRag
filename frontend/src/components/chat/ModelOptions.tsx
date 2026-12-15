import { useEffect, useRef } from "react";
import ModelOption from "./ModelOption";
import type { ChatModel } from "../../api/chat";
import { MODEL_GROUPS } from "../../words/chatWords";

type ModelOptionsProps = { models: ChatModel[]; chosenId: string; onPick: (id: string) => void };

export default function ModelOptions({ models, chosenId, onPick }: ModelOptionsProps) {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    list.current?.querySelector<HTMLElement>("[aria-selected=true], [role=option]")?.focus();
  }, []);
  return (
    <ul id="model-options" className="model-options" role="listbox" aria-label="الموديلات" ref={list}>
      {MODEL_GROUPS.map((group) => {
        const groupModels = models.filter((model) => model.where === group.where);
        if (groupModels.length === 0) return null;
        return [
          <li key={group.where} className="model-group" role="presentation">{group.title}</li>,
          ...groupModels.map((model) => <ModelOption key={model.id} model={model} chosen={model.id === chosenId} onPick={onPick} />),
        ];
      })}
    </ul>
  );
}
