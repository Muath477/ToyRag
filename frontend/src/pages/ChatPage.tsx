import AppShell from "../components/shell/AppShell";
import Composer from "../components/chat/Composer";
import MessageList from "../components/chat/MessageList";
import RunMeter from "../components/chat/RunMeter";
import { useChatPage } from "../hooks/useChatPage";
import "../styles/chat.css";
import "../styles/composer.css";
import "../styles/file-chips.css";
import "../styles/voice-button.css";
import "../styles/model-menu.css";
import "../styles/slash-menu.css";
import "../styles/chat-list.css";
import "../styles/tool-line.css";
import "../styles/permission-card.css";
import "../styles/whatsapp-code.css";
import "../styles/action-card.css";
import "../styles/source-chips.css";
import "../styles/run-meter.css";
import "../styles/recent-chats.css";
import "../styles/working-row.css";
import "../styles/file-report.css";
import "../styles/chat-turns.css";
import "../styles/jump-button.css";

export default function ChatPage() {
  const page = useChatPage();
  const { state } = page.chat;
  return (
    <AppShell title="المحادثة" mainClass="chat">
      <RunMeter model={page.model} run={page.chat.run} />
      <MessageList state={state} seconds={page.chat.run.seconds} onAnswer={page.chat.answer} onAskAgain={page.askAgain} onEdit={page.sendEdited} />
      <Composer composer={page.composer} model={page.model} files={page.files} rows={page.rows} busy={state.busy} away={state.away} input={page.input} modelButton={page.modelButton} onSend={page.send} onStop={page.chat.stop} />
    </AppShell>
  );
}
