import type { Run } from "../hooks/useRunMeter";

export function contextLine(context: number) {
  if (!context) return "";
  return `سياق ${Math.round(context / 1024)}K`;
}

export function runLine(run: Run) {
  if (!run.seconds) return "";
  const speed = run.seconds > 0 ? Math.round(run.letters / run.seconds) : 0;
  const seconds = run.seconds.toFixed(1);
  if (run.running) return `${seconds}s · ${speed} حرف/ث`;
  return `${seconds}s · ${run.letters} حرف · ${speed} حرف/ث`;
}
