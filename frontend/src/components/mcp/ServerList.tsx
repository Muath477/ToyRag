import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import LoadState from "../knowledge/LoadState";
import ServerRows from "./ServerRows";
import { listServers, removeServer } from "../../api/mcpServers";

export default function ServerList() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const { data: servers, error, refetch } = useQuery({ queryKey: ["mcp-servers"], queryFn: listServers });
  const remove = async (name: string) => {
    await removeServer(name).then(() => setStatus(`شلت ${name}.`), (problem: Error) => setStatus(`ما انشال ${name}: ${problem.message}`));
    queryClient.invalidateQueries({ queryKey: ["mcp-servers"] });
  };
  return (
    <section className="saved-servers" aria-labelledby="saved-servers-title">
      <h2 id="saved-servers-title">سيرفراتك</h2>
      <p className="mcp-status" role="status">{status}</p>
      {!servers && <LoadState problem={error} onRetry={refetch} />}
      {servers && servers.length === 0 && <p className="mcp-status">ما أضفت أي سيرفر للحين. ابدأ من المتصفح فوق، أو الصق رابط سيرفر.</p>}
      <ServerRows servers={servers || []} onRemove={remove} />
    </section>
  );
}
