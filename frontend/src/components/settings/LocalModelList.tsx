import type { LocalModel } from "../../api/settings";

export default function LocalModelList({ models }: { models: LocalModel[] }) {
  return (
    <ul className="local-models">
      {models.map((model) => (
        <li key={model.name} className={model.fits ? undefined : "too-big"}>
          <span dir="ltr">{model.name}</span>
          {!model.fits && " · ثقيل على جهازك"}
        </li>
      ))}
    </ul>
  );
}
