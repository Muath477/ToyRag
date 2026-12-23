import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AgentCards from "./AgentCards";
import CategoryFilter from "./CategoryFilter";
import ListState from "../builder/ListState";
import { listChatAgents } from "../../api/chat";
import { listCategories, searchAgents } from "../../helpers/agentSearch";
import { categoryName, describeAgentCount } from "../../words/agentWords";

export default function AgentGallery() {
  const query = useQuery({ queryKey: ["chat-agents"], queryFn: listChatAgents });
  const [typed, setTyped] = useState("");
  const [category, setCategory] = useState("");
  const ready = (query.data || []).filter((agent) => agent.category !== "mine");
  const found = searchAgents(ready, typed).filter((agent) => !category || categoryName(agent.category) === category);
  return (
    <section className="page-section" aria-label="وكلاء جاهزين">
      <h2>وكلاء جاهزين</h2>
      <ListState query={query} isEmpty={ready.length === 0} empty={<p className="quiet-text">ما فيه وكلاء جاهزين في هالنسخة.</p>}>
        <input type="search" className="gallery-search" aria-label="ابحث في الوكلاء" placeholder="ابحث بالعربي: شعار، جدول، إيميل..." value={typed} onChange={(event) => setTyped(event.target.value)} />
        <CategoryFilter categories={listCategories(ready)} chosen={category} onChoose={setCategory} />
        <p className="row-note" role="status">{describeAgentCount(found.length)}</p>
        <AgentCards key={`${typed}/${category}`} agents={found} />
      </ListState>
    </section>
  );
}
