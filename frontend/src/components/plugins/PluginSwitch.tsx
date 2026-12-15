import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { switchPlugin } from "../../api/plugins";

export default function PluginSwitch({ name, startOn }: { name: string; startOn: boolean }) {
  const queryClient = useQueryClient();
  const [turnedOn, setTurnedOn] = useState(startOn);
  const flip = async () => {
    const sent = await switchPlugin(name, !turnedOn).then(() => true, () => false);
    if (!sent) return;
    setTurnedOn(!turnedOn);
    queryClient.invalidateQueries({ queryKey: ["plugins"] });
  };
  return (
    <div className="switch-box">
      <span className="switch-status">{turnedOn ? "شغّال" : "مطفي"}</span>
      <button type="button" className="switch" role="switch" aria-label="شغّل البلوقن" aria-checked={turnedOn} onClick={flip} />
    </div>
  );
}
