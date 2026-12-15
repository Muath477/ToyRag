import type { RefObject } from "react";
import Icon from "../shell/Icon";
import ChosenChips from "./ChosenChips";
import CommandMenu from "./CommandMenu";
import ModelNote from "./ModelNote";
import ModelPicker from "./ModelPicker";
import VoiceButton from "./VoiceButton";
import type { MenuRow } from "../../helpers/commandMenu";
import type { Composer as ComposerState } from "../../hooks/useComposer";
import type { ChosenModel } from "../../hooks/useChosenModel";
import { useComposerKeys } from "../../hooks/useComposerKeys";

export type ComposerProps = {
  composer: ComposerState;
  model: ChosenModel;
  rows: MenuRow[];
  busy: boolean;
  input: RefObject<HTMLTextAreaElement | null>;
  modelButton: RefObject<HTMLButtonElement | null>;
  onSend: (text: string) => void;
};

export default function Composer(props: ComposerProps) {
  const { composer, input } = props;
  const keys = useComposerKeys(props.rows, input, () => props.onSend(composer.text));
  return (
    <form id="composer" className="composer" onSubmit={(event) => { event.preventDefault(); props.onSend(composer.text); }}>
      <CommandMenu rows={props.rows} onPick={keys.pick} />
      <div className="composer-box">
        <ChosenChips composer={composer} />
        <label className="visually-hidden" htmlFor="message-input">رسالتك</label>
        <textarea id="message-input" ref={input} rows={1} placeholder="اكتب رسالتك..." value={composer.text} onChange={(event) => composer.setText(event.target.value)} onKeyDown={keys.sendOnEnter} />
        <div className="composer-actions">
          <ModelPicker model={props.model} button={props.modelButton} />
          <VoiceButton modelId={props.model.chosen?.id ?? ""} onText={(text) => composer.setText(composer.text ? `${composer.text} ${text}` : text)} />
          <button id="send-button" className="send-button" type="submit" aria-label="أرسل" disabled={props.busy}><Icon name="send" /></button>
        </div>
      </div>
      <ModelNote model={props.model.chosen} />
    </form>
  );
}
