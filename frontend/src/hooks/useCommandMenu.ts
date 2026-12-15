import { useQuery } from "@tanstack/react-query";
import { listChatAgents, listSkills } from "../api/chat";
import { listWorkflows } from "../api/workflows";
import { menuRows, TEAM_COMMAND } from "../helpers/commandMenu";
import type { Composer } from "./useComposer";

export function useCommandMenu(composer: Composer) {
  const skills = useQuery({ queryKey: ["skills"], queryFn: listSkills });
  const agents = useQuery({ queryKey: ["chat-agents"], queryFn: listChatAgents });
  const workflows = useQuery({ queryKey: ["workflows"], queryFn: listWorkflows });
  const data = { skills: skills.data || [], agents: agents.data || [], workflows: workflows.data || [] };
  return menuRows(composer.text, data, {
    skill: (name) => {
      composer.setSkill(name);
      composer.setText("");
    },
    agent: (name) => {
      composer.addAgent(name);
      composer.setText("");
    },
    team: () => composer.setText(TEAM_COMMAND),
    workflow: (name) => composer.setText(`#${name} `),
  });
}
