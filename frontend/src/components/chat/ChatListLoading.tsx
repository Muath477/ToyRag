const ROWS = [1, 2, 3, 4];

export default function ChatListLoading() {
  return (
    <div className="chat-list-loading" aria-hidden="true">
      {ROWS.map((row) => <span key={row} className="chat-row-shape" />)}
    </div>
  );
}
