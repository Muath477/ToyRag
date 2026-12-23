import { useQuery } from "@tanstack/react-query";
import ServerRow from "./ServerRow";
import { getServerStates, type McpServer } from "../../api/mcpServers";

type ServerRowsProps = { servers: McpServer[]; onRemove: (name: string) => void };

export default function ServerRows({ servers, onRemove }: ServerRowsProps) {
  const { data: states = {} } = useQuery({ queryKey: ["mcp-servers", "states"], queryFn: getServerStates, refetchInterval: 15000 });
  return (
    <ul className="server-list">
      {servers.map((server) => <ServerRow key={server.name} server={server} state={states[server.name]} onRemove={() => onRemove(server.name)} />)}
    </ul>
  );
}
