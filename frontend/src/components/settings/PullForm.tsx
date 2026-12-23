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
      <input id="pull-name" name="name" dir="ltr" required placeholder="qwen2.5:3b" pattern="[A-Za-z0-9][A-Za-z0-9._:\/\-]{0,199}" title="انسخ الاسم من مكتبة Ollama مثل ما هو، بدون مسافات" />
      <button className="quiet-button" type="submit" disabled={modelPull.busy}>نزّله</button>
    </form>
  );
}
