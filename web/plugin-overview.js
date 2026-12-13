function makeFact(label, value) {
  const row = document.createElement("li");
  const name = document.createElement("span");
  name.textContent = label;
  const number = document.createElement("strong");
  number.textContent = value;
  row.append(name, number);
  return row;
}

function makeServerName(name) {
  const server = document.createElement("p");
  server.className = "mcp-name";
  server.dir = "ltr";
  server.textContent = name;
  return server;
}

function makeSideBox(part) {
  const box = document.createElement("aside");
  box.className = "overview-side";
  const title = document.createElement("h3");
  title.textContent = "وش فيه";
  const facts = document.createElement("ul");
  facts.append(
    makeFact("سكلز", part.skills.length),
    makeFact("أوامر", part.commands.length),
    makeFact("وكلاء", part.agents.length),
    makeFact("سيرفرات MCP", part.mcp.length),
  );
  box.append(title, facts, ...part.mcp.map(makeServerName));
  return box;
}

export function makeOverview(part) {
  const layout = document.createElement("div");
  layout.className = "overview-layout";
  const main = document.createElement("div");
  const title = document.createElement("h3");
  title.textContent = "الوصف";
  const text = document.createElement("p");
  text.dir = "auto";
  text.textContent = part.description || "البلوقن ما كتب وصف لنفسه.";
  main.append(title, text);
  layout.append(main, makeSideBox(part));
  return [layout];
}
