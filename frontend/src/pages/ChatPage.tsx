import AppShell from "../components/shell/AppShell";
import ChatHistory from "../components/chat/ChatHistory";
import Composer from "../components/chat/Composer";
import MessageList from "../components/chat/MessageList";
import RunMeter from "../components/chat/RunMeter";
import { useChatPage } from "../hooks/useChatPage";
import "../styles/chat.css";
import "../styles/composer.css";
import "../styles/voice-button.css";
import "../styles/model-menu.css";
import "../styles/slash-menu.css";
import "../styles/chat-list.css";
import "../styles/permission-card.css";
import "../styles/whatsapp-code.css";
import "../styles/action-card.css";
import "../styles/source-chips.css";
import "../styles/run-meter.css";
import "../styles/recent-chats.css";

export default function ChatPage() {
  const page = useChatPage();
  const { state } = page.chat;
  const history = <ChatHistory openId={state.chatId} onOpen={page.saved.open} onDelete={page.saved.remove} />;
  return (
    <AppShell title="المحادثة" mainClass="chat" sidebarExtra={history}>
      <RunMeter model={page.model} run={page.chat.run} />
      <MessageList items={state.items} onAnswer={page.chat.answer} onAskAgain={(text) => page.fillInput(text)} onOpen={page.saved.open} />
      <Composer composer={page.composer} model={page.model} rows={page.rows} busy={state.busy} input={page.input} modelButton={page.modelButton} onSend={page.send} />
    </AppShell>
  );
}
