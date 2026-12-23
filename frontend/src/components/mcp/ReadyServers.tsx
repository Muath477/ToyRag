import { useQuery } from "@tanstack/react-query";
import BrowserCommand from "./BrowserCommand";
import ReadyServerBox from "./ReadyServerBox";
import { getMcpPage } from "../../api/mcpServers";
import { WHATSAPP_LINKED, WHATSAPP_WARNING } from "../../words/mcpWords";

export default function ReadyServers() {
  const { data: page } = useQuery({ queryKey: ["mcp-page"], queryFn: getMcpPage });
  return (
    <div className="ready-servers">
      <ReadyServerBox kind="browser">
        {page?.browserCommand && <BrowserCommand command={page.browserCommand} />}
      </ReadyServerBox>
      <ReadyServerBox kind="whatsapp">
        {page?.whatsappLinked ? <p className="whatsapp-linked">{WHATSAPP_LINKED}</p> : <p className="whatsapp-warning">{WHATSAPP_WARNING}</p>}
      </ReadyServerBox>
    </div>
  );
}
