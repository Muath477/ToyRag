import type { Provider } from "../../api/providers";
import SearchPicker from "../picker/SearchPicker";
import type { AddModel } from "../../hooks/useAddModel";
import { PROVIDER_PICKER, providerGroups } from "../../words/providerWords";

export default function ProviderStep({ adding, providers }: { adding: AddModel; providers: Provider[] }) {
  return (
    <div className="dialog-step">
      <h3 className="step-title">المزود</h3>
      <SearchPicker key={adding.providerRound} settings={PROVIDER_PICKER} groups={providerGroups(providers, adding.allProviders)} emptyText="ما لقيت مزود بهالاسم." startOpen={adding.allProviders} onPick={adding.pickProvider} />
      <p className="picker-help">ما لقيت مزودك؟ <button className="link-button" type="button" onClick={adding.showAllProviders}>اعرض كل المزودين</button> عشان تشوف القائمة كاملة</p>
    </div>
  );
}
