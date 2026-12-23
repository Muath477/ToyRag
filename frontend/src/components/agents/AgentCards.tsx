import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router";
import type { ChatAgent } from "../../api/chat";
import { chatAddress } from "../../helpers/openInChat";
import { categoryName } from "../../words/agentWords";

const FIRST_COUNT = 24;

function AgentCard({ agent }: { agent: ChatAgent }) {
  return (
    <li>
      <strong dir="ltr">@{agent.name}</strong>
      <p dir="auto">{agent.description || "بدون وصف"}</p>
      <div>
        <span className="row-note">{categoryName(agent.category)}</span>
        <Link className="small-button" to={chatAddress(`@${agent.name}`)} aria-label={`جرّب ${agent.name}`}>جرّبه</Link>
      </div>
    </li>
  );
}

export default function AgentCards({ agents }: { agents: ChatAgent[] }) {
  const [showAll, setShowAll] = useState(false);
  const grid = useRef<HTMLUListElement>(null);
  const openAll = () => {
    flushSync(() => setShowAll(true));
    grid.current?.children[FIRST_COUNT]?.querySelector("a")?.focus();
  };
  const shown = showAll ? agents : agents.slice(0, FIRST_COUNT);
  return (
    <>
      <ul ref={grid} className="agent-grid">{shown.map((agent) => <AgentCard key={agent.name} agent={agent} />)}</ul>
      {shown.length < agents.length && <button type="button" className="quiet-button show-all" onClick={openAll}>اعرض الباقي ({agents.length - shown.length})</button>}
    </>
  );
}
