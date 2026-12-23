import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import BuilderRow from "../builder/BuilderRow";
import ListState from "../builder/ListState";
import { listMyAgents, removeAgent, type MyAgent } from "../../api/myAgents";
import { chatAddress } from "../../helpers/openInChat";
import { toolNames } from "../../words/agentWords";

type AgentListProps = { onEdit: (agent: MyAgent) => void; setStatus: (text: string) => void };

function AgentRow({ agent, onEdit, onRemove }: { agent: MyAgent; onEdit: () => void; onRemove: () => Promise<unknown> }) {
  const about = <span className="row-note">{`${agent.description} · ${toolNames(agent.tools)}`}</span>;
  const actions = (
    <>
      <Link className="small-button" to={chatAddress(`@${agent.name}`)} aria-label={`جرّب ${agent.name}`}>جرّبه</Link>
      <button type="button" className="small-button" aria-label={`عدّل ${agent.name}`} onClick={onEdit}>عدّله</button>
    </>
  );
  return <BuilderRow title={`@${agent.name}`} what={`الوكيل ${agent.name}`} about={about} actions={actions} onRemove={onRemove} />;
}

export default function AgentList({ onEdit, setStatus }: AgentListProps) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["my-agents"], queryFn: listMyAgents });
  const agents = query.data || [];
  const remove = async (name: string) => {
    const status = await removeAgent(name).then(() => `حذفت ${name}.`, (problem: Error) => `ما انحذف ${name}: ${problem.message}`);
    setStatus(status);
    await queryClient.invalidateQueries({ queryKey: ["my-agents"] });
  };
  return (
    <section className="page-section" aria-labelledby="my-agents-title">
      <h2 id="my-agents-title">وكلائي</h2>
      <ListState query={query} isEmpty={agents.length === 0} empty={<p className="quiet-text">ما سويت وكيل للحين. اضغط «وكيل جديد»، أو جرّب واحد من الجاهزين تحت.</p>}>
        <ul className="builder-list">{agents.map((agent) => <AgentRow key={agent.name} agent={agent} onEdit={() => onEdit(agent)} onRemove={() => remove(agent.name)} />)}</ul>
      </ListState>
    </section>
  );
}
