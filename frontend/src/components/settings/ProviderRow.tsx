import { useQueryClient } from "@tanstack/react-query";
import KeyDeleteButton from "./KeyDeleteButton";
import ModelChip from "./ModelChip";
import { deleteProviderKey, removeProviderModel, type Provider } from "../../api/providers";

export default function ProviderRow({ provider }: { provider: Provider }) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["providers"] });
  return (
    <article className="api-provider">
      <div className="api-provider-head">
        <h3><img className="provider-icon" src={provider.icon} alt="" />{provider.label}</h3>
        <span className="key-state">المفتاح ينتهي بـ <span dir="ltr">••••{provider.keyEnd}</span></span>
        <KeyDeleteButton onDelete={() => deleteProviderKey(provider.id).finally(refresh)} />
      </div>
      <ul className="model-chips">
        {provider.models.map((model) => <ModelChip key={model} model={model} onRemove={() => removeProviderModel(provider.id, model).finally(refresh)} />)}
      </ul>
    </article>
  );
}
