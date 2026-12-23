import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import SureQuestion from "../builder/SureQuestion";
import MoreMenu from "./MoreMenu";
import PluginSwitch from "./PluginSwitch";
import { deletePlugin, type PluginDetails } from "../../api/plugins";
import { chatAddress } from "../../helpers/openInChat";
import { chatCommand } from "../../helpers/pluginParts";

type PluginFooterProps = { details: PluginDetails; setStatus: (text: string) => void; onDeleted: () => void };

function deleteQuestion({ name, part }: PluginDetails) {
  return part ? `تحذف ملف ${name} كامل بكل أجزائه؟ ما تقدر ترجعه.` : `تحذف البلوقن ${name}؟ ما تقدر ترجعه.`;
}

export default function PluginFooter({ details, setStatus, onDeleted }: PluginFooterProps) {
  const queryClient = useQueryClient();
  const [asking, setAsking] = useState(false);
  const { name } = details;
  const command = chatCommand(details);
  const deleted = async () => {
    setStatus(`حذفت ${name}.`);
    await queryClient.invalidateQueries({ queryKey: ["plugins"] });
    onDeleted();
  };
  const remove = () => deletePlugin(name).then(deleted, (problem: Error) => setStatus(`ما انحذف ${name}: ${problem.message}`));
  if (asking) return <footer className="plugin-footer"><SureQuestion question={deleteQuestion(details)} onYes={remove} onNo={() => setAsking(false)} /></footer>;
  return (
    <footer className="plugin-footer">
      <MoreMenu><button type="button" role="menuitem" className="danger-item" onClick={() => setAsking(true)}>احذف البلوقن</button></MoreMenu>
      {command && <Link className="try-button" to={chatAddress(command)}>جرّبه في المحادثة</Link>}
      <PluginSwitch name={name} turnedOn={details.turnedOn} setStatus={setStatus} />
    </footer>
  );
}
