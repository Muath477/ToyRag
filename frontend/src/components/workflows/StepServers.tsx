type StepServersProps = { servers: { name: string }[]; chosen: string[]; onChange: (chosen: string[]) => void };

export default function StepServers({ servers, chosen, onChange }: StepServersProps) {
  const flip = (name: string, checked: boolean) => onChange(checked ? [...chosen, name] : chosen.filter((each) => each !== name));
  const missing = chosen.filter((name) => !servers.some((server) => server.name === name));
  return (
    <div className="choice-row">
      {servers.length || missing.length ? "MCP:" : "MCP: ما أضفت سيرفرات"}
      {servers.map((server) => (
        <label key={server.name}>
          <input type="checkbox" checked={chosen.includes(server.name)} onChange={(event) => flip(server.name, event.target.checked)} /> {server.name}
        </label>
      ))}
      {missing.map((name) => (
        <label key={name}><input type="checkbox" checked onChange={() => flip(name, false)} /> {name} (مو موجود)</label>
      ))}
    </div>
  );
}
