export function makeButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

export function addStepsSummary(description, steps) {
  steps.forEach((step, number) => {
    const agentName = document.createElement("bdi");
    agentName.textContent = `@${step.agent}`;
    description.append(number === 0 ? " · " : " ← ", agentName);
  });
}

export function openInChat(command) {
  location.href = `/?use=${encodeURIComponent(command)}`;
}
