import type { DeviceControls } from "../../hooks/useDevice";

export default function FitCalculator({ device }: { device: DeviceControls }) {
  return (
    <fieldset className="fit-calculator">
      <legend>حاسبة: هل يناسب جهازك؟</legend>
      <label>الرام <input type="number" inputMode="numeric" min={2} max={512} value={device.ram} onChange={(event) => device.setPart("ram", event.target.value)} /> جيجا</label>
      <label>كرت الشاشة <input type="number" inputMode="numeric" min={0} max={192} value={device.vram} onChange={(event) => device.setPart("vram", event.target.value)} /> جيجا</label>
      <p className="quiet-text">الحجم تقريبي لنسخة Q4 اللي ينزلها Ollama. اللي يدخل كله في كرت الشاشة سريع، واللي لحد 4B يمشي على المعالج زين، والأكبر بطيء، واللي يحتاج أكثر من 80٪ من الرام ما يشتغل.</p>
    </fieldset>
  );
}
