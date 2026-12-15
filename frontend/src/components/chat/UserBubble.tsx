const COMMAND_WORD = /([@/#][\w:.-]+)/;

export default function UserBubble({ text }: { text: string }) {
  const parts = text.split(COMMAND_WORD).filter(Boolean);
  return (
    <div className="bubble user">
      {parts.map((part, index) =>
        COMMAND_WORD.test(part) ? <bdi key={index} className="command-word">{part}</bdi> : part,
      )}
    </div>
  );
}
