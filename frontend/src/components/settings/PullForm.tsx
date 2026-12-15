import type { FormEvent } from "react";
import type { ModelPull } from "../../hooks/useModelPull";

export default function PullForm({ modelPull }: { modelPull: ModelPull }) {
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    modelPull.pull(String(new FormData(event.currentTarget).get("name")).trim());
  };
  return (
    <form className="pull-form" onSubmit={send}>
      <label htmlFor="pull-name">موديل مو بالقائمة؟ اكتب اسمه من مكتبة Ollama</label>
      <input id="pull-name" name="name" dir="ltr" required placeholder="qwen2.5:3b" pattern="[a-z0-9][a-z0-9._:/\-]{0,99}" />
      <button className="quiet-button" type="submit" disabled={modelPull.busy}>نزّله</button>
    </form>
  );
}
