type StepServersProps = { servers: { name: string }[]; chosen: string[]; onChange: (chosen: string[]) => void };

export default function StepServers({ servers, chosen, onChange }: StepServersProps) {
  const flip = (name: string, checked: boolean) => onChange(checked ? [...chosen, name] : chosen.filter((each) => each !== name));
  return (
    <div className="choice-row">
      {servers.length ? "MCP:" : "MCP: ما أضفت سيرفرات"}
      {servers.map((server) => (
        <label key={server.name}>
          <input type="checkbox" checked={chosen.includes(server.name)} onChange={(event) => flip(server.name, event.target.checked)} /> {server.name}
        </label>
      ))}
    </div>
  );
}
