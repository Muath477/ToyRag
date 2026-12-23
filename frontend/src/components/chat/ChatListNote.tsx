type ChatListNoteProps = { text: string; action?: string; onAction?: () => void };

export default function ChatListNote({ text, action, onAction }: ChatListNoteProps) {
  return (
    <div className="chat-list-note" role="status">
      <p>{text}</p>
      {action && <button type="button" className="quiet-button" onClick={onAction}>{action}</button>}
    </div>
  );
}
