import type { RefObject } from "react";
import ChosenChips from "./ChosenChips";
import CommandMenu from "./CommandMenu";
import FileButton from "./FileButton";
import FileChips from "./FileChips";
import ModelNote from "./ModelNote";
import ModelPicker from "./ModelPicker";
import SendButton from "./SendButton";
import VoiceButton from "./VoiceButton";
import type { MenuRow } from "../../helpers/commandMenu";
import type { Composer as ComposerState } from "../../hooks/useComposer";
import type { ChosenModel } from "../../hooks/useChosenModel";
import type { ChatFiles } from "../../hooks/useChatFiles";
import { useComposerKeys } from "../../hooks/useComposerKeys";

export type ComposerProps = {
  composer: ComposerState;
  model: ChosenModel;
  rows: MenuRow[];
  files: ChatFiles;
  busy: boolean;
  away: boolean;
  input: RefObject<HTMLTextAreaElement | null>;
  modelButton: RefObject<HTMLButtonElement | null>;
  onSend: (text: string) => void;
  onStop: () => void;
};

function ComposerActions({ props }: { props: ComposerProps }) {
  const addText = (text: string) =>
    props.composer.setText((now) => (now ? `${now} ${text}` : text));
  return (
    <div className="composer-actions">
      <ModelPicker model={props.model} button={props.modelButton} />
      <FileButton files={props.files} />
      <VoiceButton modelId={props.model.chosen?.id ?? ""} onText={addText} />
      <SendButton busy={props.busy} away={props.away} onStop={props.onStop} />
    </div>
  );
}

export default function Composer(props: ComposerProps) {
  const { composer, input } = props;
  const keys = useComposerKeys(props.rows, input, () => props.onSend(composer.text));
  return (
    <form id="composer" className="composer" onSubmit={(event) => { event.preventDefault(); props.onSend(composer.text); }}>
      <CommandMenu rows={props.rows} onPick={keys.pick} />
      <div className="composer-box">
        <ChosenChips composer={composer} />
        <FileChips files={props.files} />
        <label className="visually-hidden" htmlFor="message-input">رسالتك</label>
        <textarea id="message-input" ref={input} rows={1} dir={composer.text ? "auto" : "rtl"} placeholder="اكتب رسالتك..." value={composer.text} onChange={(event) => composer.setText(event.target.value)} onKeyDown={keys.sendOnEnter} />
        <ComposerActions props={props} />
      </div>
      <ModelNote model={props.model.chosen} />
    </form>
  );
}
