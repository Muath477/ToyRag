import type { ChatItem } from "../../chat/chatTypes";
import { SLOW_NOTE, SLOW_SECONDS, workingText } from "../../words/workingWords";

type WorkingRowProps = { items: ChatItem[]; seconds: number };

export default function WorkingRow({ items, seconds }: WorkingRowProps) {
  const text = workingText(items);
  if (!text) return null;
  const whole = Math.floor(seconds);
  return (
    <div className="working-row" data-testid="working-row">
      <span className="working-dots" aria-hidden="true"><i /><i /><i /></span>
      <span role="status">{text}</span>
      {whole > 0 && <span aria-hidden="true">{whole} ث</span>}
      {whole >= SLOW_SECONDS && <span className="working-slow">{SLOW_NOTE}</span>}
    </div>
  );
}
