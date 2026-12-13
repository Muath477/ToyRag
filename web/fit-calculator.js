const ramInput = document.getElementById("device-ram");
const vramInput = document.getElementById("device-vram");
const CPU_FRIENDLY_BILLIONS = 4.5;
const GIGABYTES_PER_BILLION = 0.6;

function readNumber(input, fallback) {
  const value = Number(input.value);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

export function downloadGigabytes(billions) {
  return Math.max(billions * GIGABYTES_PER_BILLION, 0.1);
}

export function judgeFit(billions) {
  const ram = readNumber(ramInput, 16);
  const vram = readNumber(vramInput, 2);
  const ramNeeded = downloadGigabytes(billions) * 1.2 + 1;
  if (ramNeeded > ram * 0.8) {
    return { level: "off", ramNeeded: ramNeeded };
  }
  if (ramNeeded <= vram || billions <= CPU_FRIENDLY_BILLIONS) {
    return { level: "good", ramNeeded: ramNeeded };
  }
  return { level: "slow", ramNeeded: ramNeeded };
}

export function showGigabytes(gigabytes) {
  return gigabytes < 1 ? `${Math.round(gigabytes * 1000)} ميقا` : `${gigabytes.toFixed(1)} جيجا`;
}

export function watchDevice(whenChanged) {
  for (const input of [ramInput, vramInput]) {
    const saved = localStorage.getItem(`toyrag-${input.id}`);
    if (saved) {
      input.value = saved;
    }
    input.addEventListener("input", () => {
      localStorage.setItem(`toyrag-${input.id}`, input.value);
      whenChanged();
    });
  }
}
