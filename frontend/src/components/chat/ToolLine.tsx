import WhatsAppCode from "./WhatsAppCode";
import type { ToolItem } from "../../chat/chatTypes";
import { isWhatsAppConnect, TOOL_STATUS_NAMES } from "../../words/chatWords";

export default function ToolLine({ tool }: { tool: ToolItem }) {
  return (
    <>
      <p className="tool-line" data-status={tool.status} title={tool.title}>
        <span className="tool-name" dir="ltr">{tool.title}</span>
        <span className="tool-state">{TOOL_STATUS_NAMES[tool.status] || tool.status}</span>
      </p>
      {isWhatsAppConnect(tool.title) && <WhatsAppCode link={false} />}
    </>
  );
}
