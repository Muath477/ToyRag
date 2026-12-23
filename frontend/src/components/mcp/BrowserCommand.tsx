import CopyButton from "../chat/CopyButton";
import { BROWSER_COMMAND_NOTE } from "../../words/mcpWords";

export default function BrowserCommand({ command }: { command: string }) {
  return (
    <>
      <p>{BROWSER_COMMAND_NOTE}</p>
      <div className="browser-command">
        <code dir="ltr">{command}</code>
        <CopyButton text={command} />
      </div>
    </>
  );
}
