import type { Suggestion } from "../../api/settings";
import type { ModelPull } from "../../hooks/useModelPull";

type SuggestedModelsProps = { suggested: Suggestion[]; installed: string[]; modelPull: ModelPull };

export default function SuggestedModels({ suggested, installed, modelPull }: SuggestedModelsProps) {
  return (
    <>
      <h3 className="panel-subtitle">مقترحة لجهازك</h3>
      <p className="quiet-text">هذي أخف وأضمن موديلات على لابتوب بـ 16 جيجا رام. لو ما تدري وش تختار، ابدأ بأول واحد.</p>
      <ul className="suggested-models">
        {suggested.map((model) => (
          <li key={model.name}>
            <code dir="ltr">{model.name}</code>
            <span>{model.use}</span>
            <button type="button" className="quiet-button" aria-label={installed.includes(model.name) ? undefined : `نزّله ${model.name}`} disabled={installed.includes(model.name) || modelPull.busy} onClick={() => modelPull.pull(model.name)}>{installed.includes(model.name) ? "عندك" : "نزّله"}</button>
          </li>
        ))}
      </ul>
    </>
  );
}
