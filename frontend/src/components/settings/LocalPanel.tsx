import { useQuery } from "@tanstack/react-query";
import LocalModelList from "./LocalModelList";
import SuggestedModels from "./SuggestedModels";
import FitCalculator from "./FitCalculator";
import ModelCatalog from "./ModelCatalog";
import PullBox from "./PullBox";
import PullForm from "./PullForm";
import { readOllama } from "../../api/settings";
import { useModelPull } from "../../hooks/useModelPull";
import type { DeviceControls } from "../../hooks/useDevice";
import { ollamaStatusText } from "../../words/catalogWords";

export default function LocalPanel({ device }: { device: DeviceControls }) {
  const { data: state } = useQuery({ queryKey: ["ollama"], queryFn: readOllama });
  const modelPull = useModelPull();
  const installed = (state?.models || []).map((model) => model.name);
  return (
    <section className="panel" aria-labelledby="local-title">
      <div className="panel-title"><span className="where-badge local">لوكل</span><h2 id="local-title">الموديلات على جهازك</h2></div>
      <p className="quiet-text" role="status">{ollamaStatusText(state)}</p>
      <LocalModelList models={state?.models || []} />
      <SuggestedModels suggested={state?.suggested || []} installed={installed} modelPull={modelPull} />
      <h3 className="panel-subtitle">كل الموديلات اللوكل</h3>
      <FitCalculator device={device} />
      <ModelCatalog device={{ ram: device.ram, vram: device.vram }} installed={installed} modelPull={modelPull} />
      <PullBox note={modelPull.note} />
      <PullForm modelPull={modelPull} />
    </section>
  );
}
