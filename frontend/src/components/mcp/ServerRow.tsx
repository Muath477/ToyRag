import { serverTarget, type McpServer, type ServerState } from "../../api/mcpServers";
import { STATE_NAMES } from "../../words/mcpWords";

type ServerRowProps = { server: McpServer; state?: ServerState; onRemove: () => void };

export default function ServerRow({ server, state, onRemove }: ServerRowProps) {
  return (
    <li>
      <div>
        <strong><bdi>{server.name}</bdi></strong>
        <bdi className={server.name === "whatsapp" ? "server-state" : "server-url"}>{serverTarget(server)}</bdi>
        {state && <span className="server-state" data-state={state}>{STATE_NAMES[state]}</span>}
      </div>
      <button type="button" className="quiet-button danger-button" aria-label={`شيل ${server.name}`} onClick={onRemove}>شيله</button>
    </li>
  );
}
