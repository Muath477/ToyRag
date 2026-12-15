import { useQuery, useQueryClient } from "@tanstack/react-query";
import { listMyAgents, removeAgent, type MyAgent } from "../../api/myAgents";
import { openInChat } from "../../helpers/openInChat";

type AgentListProps = { onEdit: (agent: MyAgent) => void; setStatus: (text: string) => void };

function AgentRow({ agent, onEdit, onRemove }: { agent: MyAgent; onEdit: () => void; onRemove: () => void }) {
  return (
    <li>
      <div><strong dir="ltr">@{agent.name}</strong><span className="row-note">{`${agent.description} · ${agent.tools.join(", ")}`}</span></div>
      <button type="button" className="small-button" onClick={() => openInChat(`@${agent.name}`)}>شغّله</button>
      <button type="button" className="small-button" onClick={onEdit}>عدّله</button>
      <button type="button" className="remove-button" onClick={onRemove}>احذفه</button>
    </li>
  );
}

export default function AgentList({ onEdit, setStatus }: AgentListProps) {
  const queryClient = useQueryClient();
  const { data: agents = [], isPending } = useQuery({ queryKey: ["my-agents"], queryFn: listMyAgents });
  const remove = async (name: string) => {
    await removeAgent(name).catch(() => null);
    setStatus(`حذفت ${name}.`);
    queryClient.invalidateQueries({ queryKey: ["my-agents"] });
  };
  return (
    <>
      <ul className="builder-list">{agents.map((agent) => <AgentRow key={agent.name} agent={agent} onEdit={() => onEdit(agent)} onRemove={() => remove(agent.name)} />)}</ul>
      {!isPending && agents.length === 0 && <p className="builder-status">ما سويت وكيل للحين. اضغط «وكيل جديد» وابدأ بأول واحد.</p>}
    </>
  );
}
