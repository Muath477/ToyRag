import LocalModelList from "./LocalModelList";
import SuggestedModels from "./SuggestedModels";
import FitCalculator from "./FitCalculator";
import ModelCatalog from "./ModelCatalog";
import PullBox from "./PullBox";
import PullForm from "./PullForm";
import { useModelPull } from "../../hooks/useModelPull";
import { useOllama } from "../../hooks/useOllama";
import type { DeviceControls } from "../../hooks/useDevice";
import { ollamaStatusText } from "../../words/catalogWords";

export default function LocalPanel({ device }: { device: DeviceControls }) {
  const { data: state, isError } = useOllama();
  const modelPull = useModelPull();
  const installed = (state?.models || []).map((model) => model.name);
  return (
    <section className="panel" aria-labelledby="local-title">
      <div className="panel-title"><span className="where-badge local">Ollama</span><h2 id="local-title">الموديلات على جهازك</h2></div>
      <p className="quiet-text" role="status">{ollamaStatusText(state, isError)}</p>
      <LocalModelList models={state?.models || []} />
      <SuggestedModels suggested={state?.suggested || []} installed={installed} modelPull={modelPull} />
      <h3 className="panel-subtitle">كل الموديلات اللي تقدر تنزّلها</h3>
      <FitCalculator device={device} />
      <ModelCatalog device={{ ram: device.ram, vram: device.vram }} installed={installed} modelPull={modelPull} />
      <PullBox note={modelPull.note} onResume={modelPull.pull} />
      <PullForm modelPull={modelPull} />
    </section>
  );
}
