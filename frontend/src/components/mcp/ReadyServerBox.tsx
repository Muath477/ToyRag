import { useQueryClient } from "@tanstack/react-query";
import { addReadyServer } from "../../api/mcpServers";
import { READY_SERVERS, addedText } from "../../words/mcpWords";

type ReadyServerBoxProps = { kind: "browser" | "whatsapp"; setStatus: (text: string) => void };

export default function ReadyServerBox({ kind, setStatus }: ReadyServerBoxProps) {
  const queryClient = useQueryClient();
  const box = READY_SERVERS[kind];
  const add = async () => {
    const added = await addReadyServer(kind).then(() => true, () => false);
    setStatus(added ? addedText(box.name) : `ما قدرت أضيف ${box.name}.`);
    queryClient.invalidateQueries({ queryKey: ["mcp-servers"] });
  };
  return (
    <section className="browser-box" aria-label={box.title}>
      <h2>{box.title}</h2>
      <p>{box.text}</p>
      {"command" in box && <code dir="ltr">{box.command}</code>}
      {"warning" in box && <p className="whatsapp-warning">{box.warning}</p>}
      <button className="block-button" type="button" onClick={add}>{box.button}</button>
    </section>
  );
}
