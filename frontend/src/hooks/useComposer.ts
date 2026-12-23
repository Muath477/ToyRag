import { useEffect, useState } from "react";
import { useTabMemory } from "./useTabMemory";

const SAVED_DRAFT = "toyrag-draft";

export function useComposer() {
  const [text, setText] = useState(() => sessionStorage.getItem(SAVED_DRAFT) || "");
  const [skill, setSkill] = useTabMemory("toyrag-draft-skill", "");
  const [agents, setAgents] = useTabMemory<string[]>("toyrag-draft-agents", []);
  useEffect(() => sessionStorage.setItem(SAVED_DRAFT, text), [text]);
  const addAgent = (name: string) => setAgents((old) => (old.includes(name) ? old : [...old, name]));
  const removeAgent = (name: string) => setAgents((old) => old.filter((agent) => agent !== name));
  const clear = () => {
    setText("");
    setSkill("");
    setAgents([]);
  };
  const putBack = (old: { text: string; skill: string; agents: string[] }) => {
    setText((now) => now || old.text);
    setSkill(old.skill);
    setAgents(old.agents);
  };
  return { text, setText, skill, setSkill, agents, addAgent, removeAgent, clear, putBack };
}

export type Composer = ReturnType<typeof useComposer>;
