import Icon from "../shell/Icon";
import type { PluginPart } from "../../api/plugins";

function ServerBox({ servers }: { servers: string[] }) {
  return (
    <aside className="overview-side">
      <h3>الموصلات والأدوات</h3>
      {servers.length ? (
        <ul>{servers.map((name) => <li key={name}><Icon name="server" /><span dir="ltr">{name}</span></li>)}</ul>
      ) : <p className="quiet-text">هذا البلوقن ما فيه سيرفرات MCP.</p>}
    </aside>
  );
}

export default function PluginOverview({ part }: { part: PluginPart }) {
  return (
    <div className="overview-layout">
      <div className="overview-main">
        <h3>الوصف</h3>
        <p dir="auto">{part.description || "البلوقن ما كتب وصف لنفسه."}</p>
        {part.keywords.length > 0 && <h3>التصنيفات</h3>}
        {part.keywords.length > 0 && <ul className="keyword-chips">{part.keywords.map((word) => <li key={word} dir="auto">{word}</li>)}</ul>}
      </div>
      <ServerBox servers={part.mcp} />
    </div>
  );
}
