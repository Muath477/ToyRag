import { useQuery } from "@tanstack/react-query";
import { listChatAgents, listSkills } from "../api/chat";
import { listWorkflows } from "../api/workflows";
import { lastWord, menuRows, TEAM_COMMAND } from "../helpers/commandMenu";
import { useChatList } from "./useChatList";
import type { Composer } from "./useComposer";

function menuPicks(composer: Composer) {
  return {
    skill: (name: string) => {
      composer.setSkill(name);
      composer.setText("");
    },
    agent: (name: string) => {
      composer.addAgent(name);
      composer.setText("");
    },
    team: () => composer.setText(TEAM_COMMAND),
    workflow: (name: string) => composer.setText(`#${name} `),
    chat: (chatId: number) => {
      const typed = lastWord(composer.text);
      composer.setText(`${composer.text.slice(0, composer.text.length - typed.length)}&${chatId} `);
    },
  };
}

export function useCommandMenu(composer: Composer) {
  const skills = useQuery({ queryKey: ["skills"], queryFn: listSkills });
  const agents = useQuery({ queryKey: ["chat-agents"], queryFn: listChatAgents });
  const workflows = useQuery({ queryKey: ["workflows"], queryFn: listWorkflows });
  const { chats } = useChatList();
  const data = { skills: skills.data || [], agents: agents.data || [], workflows: workflows.data || [], chats };
  return menuRows(composer.text, data, menuPicks(composer));
}
