import { COMMAND_HINT, NAME_RULE } from "../../words/mcpWords";

export default function ServerFields({ kind, setKind }: { kind: string; setKind: (kind: string) => void }) {
  const isUrl = kind === "url";
  return (
    <>
      <label htmlFor="server-name">الاسم</label>
      <input id="server-name" name="name" dir="ltr" required pattern="[A-Za-z0-9_\-]{1,40}" title={NAME_RULE}
        aria-describedby="name-rule" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="github" />
      <p id="name-rule" className="form-hint">{NAME_RULE}</p>
      <label htmlFor="server-kind">نوعه</label>
      <select id="server-kind" value={kind} onChange={(event) => setKind(event.target.value)}>
        <option value="url">رابط سيرفر</option>
        <option value="command">أمر يشغّله Toyrag</option>
      </select>
      <label htmlFor="server-target">{isUrl ? "الرابط" : "الأمر"}</label>
      <input key={kind} id="server-target" name={kind} dir="ltr" required maxLength={500} autoComplete="off" spellCheck={false}
        type={isUrl ? "url" : "text"} placeholder={isUrl ? "https://example.com/mcp" : "npx -y package-name"} />
      {!isUrl && <p className="form-hint">{COMMAND_HINT}</p>}
    </>
  );
}
