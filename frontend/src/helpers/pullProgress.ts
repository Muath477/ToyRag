export type PullLine = { status?: string; total?: number; completed?: number; error?: string };
export type PullNote = { text: string; percent?: number; resume?: string };

export function brokenPull(modelName: string): PullNote {
  return { text: `انقطع تنزيل ${modelName}. كمّله ويبدأ من وين وقف.`, resume: modelName };
}

export function describePull(line: PullLine, modelName: string): PullNote {
  if (line.error) return { text: `ما نزل ${modelName}. ${line.error}`, resume: modelName };
  if (line.status === "success") return { text: `نزل ${modelName}، وتقدر تختاره من قائمة الموديلات في المحادثة.` };
  if (line.total) {
    const percent = Math.round(((line.completed || 0) / line.total) * 100);
    return { text: `أنزّل ${modelName}: ${percent}٪`, percent };
  }
  const status = line.status || "";
  if (status.startsWith("verifying") || status.startsWith("writing")) return { text: `أتأكد من ملف ${modelName} وأحفظه...` };
  return { text: `أجهّز تنزيل ${modelName}...` };
}

export async function readPullLines(response: Response, onLine: (line: PullLine) => void) {
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  let waitingText = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) return;
    const lines = (waitingText + value).split("\n");
    waitingText = lines.pop() || "";
    lines.filter((line) => line.trim()).forEach((line) => onLine(JSON.parse(line)));
  }
}
