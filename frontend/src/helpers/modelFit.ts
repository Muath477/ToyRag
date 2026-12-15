export type Device = { ram: number; vram: number };
export type FitLevel = "good" | "slow" | "off";
export type Fit = { level: FitLevel; ramNeeded: number };

const CPU_FRIENDLY_BILLIONS = 4.5;
const GIGABYTES_PER_BILLION = 0.6;

export function downloadGigabytes(billions: number) {
  return Math.max(billions * GIGABYTES_PER_BILLION, 0.1);
}

export function judgeFit(billions: number, device: Device): Fit {
  const ramNeeded = downloadGigabytes(billions) * 1.2 + 1;
  if (ramNeeded > device.ram * 0.8) return { level: "off", ramNeeded };
  if (ramNeeded <= device.vram || billions <= CPU_FRIENDLY_BILLIONS) return { level: "good", ramNeeded };
  return { level: "slow", ramNeeded };
}

export function showGigabytes(gigabytes: number) {
  return gigabytes < 1 ? `${Math.round(gigabytes * 1000)} ميقا` : `${gigabytes.toFixed(1)} جيجا`;
}
