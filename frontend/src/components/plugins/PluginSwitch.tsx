import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { switchPlugin } from "../../api/plugins";

type PluginSwitchProps = { name: string; turnedOn: boolean; setStatus: (text: string) => void };

export default function PluginSwitch({ name, turnedOn, setStatus }: PluginSwitchProps) {
  const queryClient = useQueryClient();
  const [sending, setSending] = useState(false);
  const flip = async () => {
    setSending(true);
    const problem = await switchPlugin(name, !turnedOn).then(() => "", (failure: Error) => `ما تغيّر ${name}: ${failure.message}`);
    setStatus(problem);
    queryClient.invalidateQueries({ queryKey: ["plugins"] });
    await queryClient.invalidateQueries({ queryKey: ["plugin", name] });
    setSending(false);
  };
  return (
    <div className="switch-box">
      <span className="switch-status">{turnedOn ? "شغّال" : "مطفي"}</span>
      <button type="button" className="switch" role="switch" aria-label="شغّل البلوقن" aria-checked={turnedOn} disabled={sending} onClick={flip} />
    </div>
  );
}
