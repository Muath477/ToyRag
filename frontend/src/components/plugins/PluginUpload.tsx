import { useState, type ChangeEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { uploadPlugin } from "../../api/plugins";

export default function PluginUpload({ setStatus }: { setStatus: (text: string) => void }) {
  const queryClient = useQueryClient();
  const [sending, setSending] = useState(false);
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const chosenFile = input.files?.[0];
    if (!chosenFile) return;
    setSending(true);
    setStatus("جاري الرفع...");
    const answer = await uploadPlugin(chosenFile).then((sent) => `انرفع ${sent.name}.`, (problem: Error) => `ما انرفع: ${problem.message}`);
    setStatus(answer);
    input.value = "";
    setSending(false);
    await queryClient.invalidateQueries({ queryKey: ["plugins"] });
  };
  return <label className="block-button">ارفع بلوقن<input className="visually-hidden" type="file" disabled={sending} accept=".zip,application/zip" onChange={upload} /></label>;
}
