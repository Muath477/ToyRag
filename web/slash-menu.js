const messageInput = document.getElementById("message-input");
const slashMenu = document.getElementById("slash-menu");
const skillChip = document.getElementById("skill-chip");

let skills = [];
let chosenSkill = "";

export async function loadSlashMenu() {
  const response = await fetch("/api/skills");
  skills = await response.json();
  skillChip.addEventListener("click", clearChosenSkill);
}

function findMatchingSkills() {
  const typedName = messageInput.value.slice(1).toLowerCase();
  const matches = [];
  for (const skill of skills) {
    if (skill.name.toLowerCase().startsWith(typedName)) {
      matches.push(skill);
    }
  }
  return matches;
}

function addSkillToMenu(skill) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  const nameText = document.createElement("span");
  nameText.className = "skill-name";
  nameText.dir = "ltr";
  nameText.textContent = `/${skill.name}`;
  const descriptionText = document.createElement("span");
  descriptionText.className = "skill-description";
  descriptionText.textContent = skill.description;
  button.append(nameText, descriptionText);
  button.addEventListener("click", () => chooseSkill(skill.name));
  item.append(button);
  slashMenu.append(item);
}

export function updateSlashMenu() {
  const text = messageInput.value;
  slashMenu.innerHTML = "";
  if (!text.startsWith("/") || text.includes(" ")) {
    slashMenu.hidden = true;
    return;
  }
  const matches = findMatchingSkills();
  for (const skill of matches) {
    addSkillToMenu(skill);
  }
  slashMenu.hidden = matches.length === 0;
}

function chooseSkill(skillName) {
  chosenSkill = skillName;
  skillChip.textContent = `/${skillName} ×`;
  skillChip.hidden = false;
  messageInput.value = "";
  slashMenu.hidden = true;
  messageInput.focus();
}

export function pickFirstSkill() {
  if (slashMenu.hidden) {
    return false;
  }
  const matches = findMatchingSkills();
  chooseSkill(matches[0].name);
  return true;
}

export function getChosenSkill() {
  return chosenSkill;
}

export function clearChosenSkill() {
  chosenSkill = "";
  skillChip.hidden = true;
}
