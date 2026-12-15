import SizeChip from "./SizeChip";
import type { ModelFamily } from "../../api/settings";
import type { ModelPull } from "../../hooks/useModelPull";
import type { Device } from "../../helpers/modelFit";
import { kindName } from "../../words/catalogWords";

type CatalogRowProps = { family: ModelFamily; device: Device; installed: string[]; modelPull: ModelPull };

export default function CatalogRow({ family, device, installed, modelPull }: CatalogRowProps) {
  return (
    <li className="catalog-row">
      <code dir="ltr">{family.name}</code>
      <span className="kind-tag">{kindName(family.kind)}</span>
      <p>{family.about}</p>
      <div className="size-list">
        {family.sizes.map((size) => <SizeChip key={size.tag} size={size} device={device} installed={installed} modelPull={modelPull} />)}
      </div>
    </li>
  );
}
