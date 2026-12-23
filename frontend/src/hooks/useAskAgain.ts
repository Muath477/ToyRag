import { useQuery } from "@tanstack/react-query";
import { listChatAgents, listSkills } from "../api/chat";
import { askedBefore } from "../chat/chatItems";
import type { ChatItem, UserItem } from "../chat/chatTypes";
import { readShownText } from "../words/chatWords";
import type { Ask } from "./useSendMessage";
import { useSteady } from "./useSteady";

export function useAskAgain(items: ChatItem[], sendAsk: (ask: Ask) => Promise<boolean>) {
  const skills = useQuery({ queryKey: ["skills"], queryFn: listSkills });
  const agents = useQuery({ queryKey: ["chat-agents"], queryFn: listChatAgents });
  const sendShown = (shown: string, files: UserItem["files"] = []) => {
    const agentNames = (agents.data || []).map((agent) => agent.name);
    const skillNames = (skills.data || []).map((skill) => skill.name);
    return sendAsk({ ...readShownText(shown.trim(), agentNames, skillNames), files });
  };
  const askAgain = useSteady((replyId: string) => {
    const asked = askedBefore(items, replyId);
    document.getElementById("message-input")?.focus();
    if (asked) sendShown(asked.text, asked.files);
  });
  const sendEdited = useSteady((asked: UserItem, text: string) => sendShown(text, asked.files));
  return { askAgain, sendEdited };
}
