import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import CatalogFilters from "./CatalogFilters";
import CatalogRow from "./CatalogRow";
import { readLocalCatalog } from "../../api/settings";
import type { ModelPull } from "../../hooks/useModelPull";
import type { Device } from "../../helpers/modelFit";
import { NO_FILTERS, shownFamilies } from "../../helpers/catalogFilter";
import { catalogCountText } from "../../words/catalogWords";

type ModelCatalogProps = { device: Device; installed: string[]; modelPull: ModelPull };

export default function ModelCatalog({ device, installed, modelPull }: ModelCatalogProps) {
  const { data: families = [], isError } = useQuery({ queryKey: ["local-catalog"], queryFn: readLocalCatalog });
  const [filters, setFilters] = useState(NO_FILTERS);
  const shown = shownFamilies(families, filters, device);
  return (
    <>
      <CatalogFilters filters={filters} setFilters={setFilters} />
      <p className="fit-legend"><span data-fit="good">يناسب</span><span data-fit="slow">بطيء</span><span data-fit="off">ما يشتغل</span></p>
      <p className="quiet-text" role="status">{isError ? "ما قدرت أجيب قائمة الموديلات. حدّث الصفحة." : families.length > 0 && catalogCountText(shown, families)}</p>
      <ul className="model-catalog">
        {shown.map((family) => <CatalogRow key={family.name} family={family} device={device} installed={installed} modelPull={modelPull} />)}
      </ul>
    </>
  );
}
