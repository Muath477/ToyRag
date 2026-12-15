import { useState } from "react";
import type { Device } from "../helpers/modelFit";

export type DeviceControls = Device & { setPart: (part: keyof Device, value: string) => void };

function savedNumber(part: keyof Device, fallback: number) {
  const value = Number(localStorage.getItem(`toyrag-device-${part}`) ?? fallback);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

export function useDevice(): DeviceControls {
  const [device, setDevice] = useState<Device>(() => ({ ram: savedNumber("ram", 16), vram: savedNumber("vram", 2) }));
  const setPart = (part: keyof Device, value: string) => {
    localStorage.setItem(`toyrag-device-${part}`, value);
    setDevice({ ...device, [part]: Number(value) || 0 });
  };
  return { ...device, setPart };
}
