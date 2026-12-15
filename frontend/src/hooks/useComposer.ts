import { useState } from "react";

export function useComposer() {
  const [text, setText] = useState("");
  const [skill, setSkill] = useState("");
  const [agents, setAgents] = useState<string[]>([]);
  const addAgent = (name: string) => setAgents((old) => (old.includes(name) ? old : [...old, name]));
  const removeAgent = (name: string) => setAgents((old) => old.filter((agent) => agent !== name));
  const clear = () => {
    setText("");
    setSkill("");
    setAgents([]);
  };
  return { text, setText, skill, setSkill, agents, addAgent, removeAgent, clear };
}

export type Composer = ReturnType<typeof useComposer>;
