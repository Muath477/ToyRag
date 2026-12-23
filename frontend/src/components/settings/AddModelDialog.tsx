import { useEffect, useRef } from "react";
import Icon from "../shell/Icon";
import ProviderStep from "./ProviderStep";
import KeyStep from "./KeyStep";
import ModelStep from "./ModelStep";
import type { Provider } from "../../api/providers";
import { useAddModel } from "../../hooks/useAddModel";

export default function AddModelDialog({ providers, onClose }: { providers: Provider[]; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  const adding = useAddModel(close);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return (
    <dialog ref={dialog} className="add-model-dialog" aria-labelledby="add-model-title" onClose={onClose}>
      <form className="add-model-form" data-step={adding.step} onSubmit={adding.add}>
        <button className="icon-button dialog-close" type="button" aria-label="سكّر" onClick={close}><Icon name="close" /></button>
        <h2 id="add-model-title">أضف موديل محادثة</h2>
        <ProviderStep adding={adding} providers={providers} />
        <KeyStep adding={adding} />
        <ModelStep adding={adding} />
        <p className="quiet-text" role="status">{adding.status}</p>
        <div className="dialog-actions"><button className="quiet-button" type="button" onClick={close}>إلغاء</button><button className="block-button" type="submit" disabled={!adding.model}>أضف</button></div>
      </form>
    </dialog>
  );
}
