import { useRef, useState, type RefObject } from "react";
import Icon from "../shell/Icon";
import ModelPanel from "./ModelPanel";
import { readSavedModel, type ChosenModel } from "../../hooks/useChosenModel";
import { useOutsideClick } from "../../hooks/useOutsideClick";
import { shortModelName } from "../../words/modelTroubleWords";

type ModelPickerProps = { model: ChosenModel; button: RefObject<HTMLButtonElement | null> };

export default function ModelPicker({ model, button }: ModelPickerProps) {
  const [open, setOpen] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  useOutsideClick(holder, () => setOpen(false));
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  const name = model.loading ? "..." : model.chosen?.model || shortModelName(readSavedModel()) || "اختر موديل";
  return (
    <div className="model-picker" ref={holder} onKeyDown={(event) => event.key === "Escape" && close()}>
      <button id="model-button" ref={button} className="model-button" type="button" aria-haspopup="listbox" aria-expanded={open} aria-controls="model-panel" data-where={model.chosen?.where || "none"} onClick={() => setOpen(!open)}>
        <span className="where-dot" aria-hidden="true" />
        <span id="model-name" dir="auto">{name}</span>
        <Icon name="down" />
      </button>
      {open && <ModelPanel model={model} onPicked={close} />}
    </div>
  );
}
