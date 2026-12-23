import KeyDeleteButton from "./KeyDeleteButton";
import ModelChip from "./ModelChip";
import { deleteProviderKey, removeProviderModel, type Provider } from "../../api/providers";
import { useProviderChange } from "../../hooks/useProviderChange";

export default function ProviderRow({ provider }: { provider: Provider }) {
  const { problem, finish } = useProviderChange();
  return (
    <article className="api-provider">
      <div className="api-provider-head">
        <h3><img className="provider-icon" src={provider.icon} alt="" />{provider.label}</h3>
        <span className="key-state">المفتاح ينتهي بـ <span dir="ltr">••••{provider.keyEnd}</span></span>
        <KeyDeleteButton onDelete={() => finish(deleteProviderKey(provider.id))} />
      </div>
      <ul className="model-chips">
        {provider.models.map((model) => <ModelChip key={model} model={model} onRemove={() => finish(removeProviderModel(provider.id, model))} />)}
      </ul>
      {problem && <p className="quiet-text" role="status">{problem}</p>}
    </article>
  );
}
