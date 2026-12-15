import type { ChangeEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { uploadPlugin } from "../../api/plugins";

type PluginUploadProps = { setStatus: (text: string) => void; onDone: () => void };

export default function PluginUpload({ setStatus, onDone }: PluginUploadProps) {
  const queryClient = useQueryClient();
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const chosenFile = input.files?.[0];
    if (!chosenFile) return;
    setStatus("جاري الرفع...");
    const answer = await uploadPlugin(chosenFile).then((sent) => `انرفع ${sent.name}.`, (problem: Error) => `ما انرفع: ${problem.message}`);
    setStatus(answer);
    input.value = "";
    await queryClient.invalidateQueries({ queryKey: ["plugins"] });
    onDone();
  };
  return <label className="block-button">ارفع بلوقن<input className="visually-hidden" type="file" accept=".zip,application/zip" onChange={upload} /></label>;
}
