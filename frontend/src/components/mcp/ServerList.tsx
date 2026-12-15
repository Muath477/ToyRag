import { useQuery, useQueryClient } from "@tanstack/react-query";
import { listServers, removeServer, serverTarget, type McpServer } from "../../api/mcpServers";

function ServerRow({ server, onRemove }: { server: McpServer; onRemove: () => void }) {
  return (
    <li>
      <div><strong>{server.name}</strong><span className="server-url" dir="ltr">{serverTarget(server)}</span></div>
      <button type="button" className="remove-button" onClick={onRemove}>شيله</button>
    </li>
  );
}

export default function ServerList({ setStatus }: { setStatus: (text: string) => void }) {
  const queryClient = useQueryClient();
  const { data: servers = [], isPending } = useQuery({ queryKey: ["mcp-servers"], queryFn: listServers });
  const remove = async (name: string) => {
    await removeServer(name).catch(() => null);
    setStatus(`شلت ${name}.`);
    queryClient.invalidateQueries({ queryKey: ["mcp-servers"] });
  };
  return (
    <>
      <ul className="server-list">{servers.map((server) => <ServerRow key={server.name} server={server} onRemove={() => remove(server.name)} />)}</ul>
      {!isPending && servers.length === 0 && <p className="mcp-status">ما أضفت أي سيرفر للحين.</p>}
    </>
  );
}
