import type { Run } from "../hooks/useRunMeter";

export function contextLine(context: number) {
  if (!context) return "";
  return `سياق ${Math.round(context / 1024)}K`;
}

function clockText(seconds: number) {
  if (seconds < 60) return `${seconds.toFixed(1)} ث`;
  return `${Math.floor(seconds / 60)} د ${Math.floor(seconds % 60)} ث`;
}

export function runLine(run: Run) {
  if (!run.seconds) return "";
  const speed = Math.round(run.letters / run.seconds);
  const clock = clockText(run.seconds);
  if (run.running) return `${clock} · ${speed} حرف/ث`;
  return `${clock} · ${run.letters} حرف · ${speed} حرف/ث`;
}
