import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AddModelDialog from "./AddModelDialog";
import ProviderRow from "./ProviderRow";
import { listProviders } from "../../api/providers";
import { KEYS_FAILED, NO_KEYS } from "../../words/providerWords";

export default function ApiPanel() {
  const { data: providers = [], isError, isSuccess } = useQuery({ queryKey: ["providers"], queryFn: listProviders });
  const [adding, setAdding] = useState(false);
  const saved = providers.filter((provider) => provider.saved);
  return (
    <section className="panel" aria-labelledby="api-title">
      <div className="panel-title">
        <span className="where-badge api">API</span>
        <h2 id="api-title">موديلات عن طريق API</h2>
        <button className="block-button add-model-button" type="button" onClick={() => setAdding(true)}>أضف موديل</button>
      </div>
      <p className="quiet-text">تختار الشركة، تحط مفتاحها، وتختار من كل موديلاتها. المفتاح ينحفظ في ملف داخل مجلد بيانات Toyrag على جهازك، ورسالتك تروح للشركة بس لما تختار موديلها في المحادثة.</p>
      <div className="api-models">
        {saved.map((provider) => <ProviderRow key={provider.id} provider={provider} />)}
        {(isError || (isSuccess && saved.length === 0)) && <p className="api-empty" role="status">{isError ? KEYS_FAILED : NO_KEYS}</p>}
      </div>
      {adding && <AddModelDialog providers={providers} onClose={() => setAdding(false)} />}
    </section>
  );
}
