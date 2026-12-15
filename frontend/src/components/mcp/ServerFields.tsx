import { COMMAND_HINT } from "../../words/mcpWords";

export default function ServerFields({ kind, setKind }: { kind: string; setKind: (kind: string) => void }) {
  const isUrl = kind === "url";
  return (
    <>
      <label htmlFor="server-name">الاسم</label>
      <input id="server-name" name="name" dir="ltr" required pattern="[A-Za-z0-9_-]{1,40}" placeholder="github" />
      <label htmlFor="server-kind">نوعه</label>
      <select id="server-kind" value={kind} onChange={(event) => setKind(event.target.value)}>
        <option value="url">رابط سيرفر</option>
        <option value="command">أمر يشغّله Toyrag</option>
      </select>
      <label htmlFor="server-target">{isUrl ? "الرابط" : "الأمر"}</label>
      <input key={kind} id="server-target" name={kind} dir="ltr" required type={isUrl ? "url" : "text"} placeholder={isUrl ? "https://example.com/mcp" : "npx -y package-name"} />
      {!isUrl && <p className="command-hint">{COMMAND_HINT}</p>}
      <button className="block-button" type="submit">أضف السيرفر</button>
    </>
  );
}
