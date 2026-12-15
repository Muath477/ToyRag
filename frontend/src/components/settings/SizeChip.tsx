import { useState } from "react";
import type { ModelSize } from "../../api/settings";
import type { ModelPull } from "../../hooks/useModelPull";
import { downloadGigabytes, judgeFit, showGigabytes, type Device } from "../../helpers/modelFit";
import { describeSize } from "../../words/catalogWords";

type SizeChipProps = { size: ModelSize; device: Device; installed: string[]; modelPull: ModelPull };

export default function SizeChip({ size, device, installed, modelPull }: SizeChipProps) {
  const [sure, setSure] = useState(false);
  const fit = judgeFit(size.billions, device);
  const owned = installed.includes(size.tag);
  const pick = () => {
    if (fit.level === "off" && !sure) {
      setSure(true);
      modelPull.setNote({ text: `${describeSize(size, fit)} اضغط عليه مرة ثانية إذا تبي تنزّله.` });
      return;
    }
    modelPull.pull(size.tag);
  };
  return (
    <button type="button" className="size-chip" data-fit={fit.level} data-confirm={sure ? "yes" : undefined} title={describeSize(size, fit)} aria-label={describeSize(size, fit)} disabled={owned || modelPull.busy} onClick={pick}>
      <span dir="ltr">{size.size}</span>
      <small>{owned ? "عندك" : showGigabytes(downloadGigabytes(size.billions))}</small>
    </button>
  );
}
