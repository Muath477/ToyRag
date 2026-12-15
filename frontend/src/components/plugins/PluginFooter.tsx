import { useQueryClient } from "@tanstack/react-query";
import DeleteButton from "./DeleteButton";
import MoreMenu from "./MoreMenu";
import PluginSwitch from "./PluginSwitch";
import { deletePlugin, type PluginDetails } from "../../api/plugins";

export default function PluginFooter({ details, onDeleted }: { details: PluginDetails; onDeleted: () => void }) {
  const queryClient = useQueryClient();
  const sureLabel = details.part ? `يحذف ملف ${details.name} كامل بكل أجزائه. اضغط مرة ثانية` : "متأكد؟ اضغط مرة ثانية";
  const remove = async () => {
    await deletePlugin(details.name).catch(() => null);
    await queryClient.invalidateQueries({ queryKey: ["plugins"] });
    onDeleted();
  };
  return (
    <footer className="plugin-footer">
      <MoreMenu><DeleteButton label="احذف البلوقن" sureLabel={sureLabel} onDelete={remove} /></MoreMenu>
      <a className="try-button" href="/">جرّبه في المحادثة</a>
      <PluginSwitch name={details.name} startOn={details.turnedOn} />
    </footer>
  );
}
