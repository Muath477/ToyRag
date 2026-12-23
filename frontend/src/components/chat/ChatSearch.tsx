import RowIcon from "./RowIcon";
import { onEscape } from "../../helpers/onEscape";
import { SEARCH_LABEL } from "../../words/chatListWords";

type ChatSearchProps = { typed: string; onType: (text: string) => void };

export default function ChatSearch({ typed, onType }: ChatSearchProps) {
  return (
    <label className="chat-search">
      <RowIcon shape="search" />
      <input id="chat-search" type="search" dir="auto" autoComplete="off" aria-label={SEARCH_LABEL} placeholder={SEARCH_LABEL}
        value={typed} onChange={(event) => onType(event.target.value)} onKeyDown={typed ? onEscape(() => onType("")) : undefined} />
    </label>
  );
}
