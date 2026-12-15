import type { EngineName, EngineState } from "../../api/settings";
import { ENGINE_NAMES, engineNote, hermesFitText } from "../../words/engineWords";

type EngineOptionProps = { engine: EngineName; state: EngineState; ram: number; onPick: (engine: EngineName) => void };

export default function EngineOption({ engine, state, ram, onPick }: EngineOptionProps) {
  return (
    <button type="button" className="engine-option" role="radio" aria-checked={state.engine === engine} onClick={() => onPick(engine)}>
      <strong>{ENGINE_NAMES[engine]}</strong>
      <span>{engineNote(state, engine)}</span>
      {engine === "hermes" && <span>{hermesFitText(ram || 16)}</span>}
    </button>
  );
}
