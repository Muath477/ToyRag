import type { WhatsAppMessage } from "../../chat/chatTypes";

export default function CardMessages({ messages }: { messages: WhatsAppMessage[] }) {
  return (
    <ul className="action-messages">
      {messages.map((message, index) => (
        <li key={index} data-from-me={String(message.fromMe)} dir="auto">
          {message.fromMe ? "أنت" : "هو"}: {message.text}
        </li>
      ))}
    </ul>
  );
}
