import { makeMenuRow, readableName } from "/static/menu-row.js";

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

function skillGroup(skill) {
  return skill.name.includes(":") ? skill.name.split(":")[0] : "";
}

function skillMatches(skill, typedName) {
  const name = skill.name.toLowerCase();
  const shortName = name.split(":").pop();
  return name.startsWith(typedName) || shortName.startsWith(typedName);
}

function findMatchingSkills() {
  const typedName = messageInput.value.slice(1).toLowerCase();
  const matches = skills.filter((skill) => skillMatches(skill, typedName));
  return matches.sort((first, second) => skillGroup(first).localeCompare(skillGroup(second)));
}

function addGroupTitle(group) {
  const title = document.createElement("li");
  title.className = "menu-group";
  title.setAttribute("role", "presentation");
  title.textContent = group || "سكلز Toyrag";
  slashMenu.append(title);
}

function addSkillToMenu(skill) {
  slashMenu.append(makeMenuRow({
    icon: "plugin",
    name: readableName(skill.name),
    command: `/${skill.name}`,
    description: skill.description,
    onPick: () => chooseSkill(skill.name),
  }));
}

export function updateSlashMenu() {
  const text = messageInput.value;
  slashMenu.innerHTML = "";
  if (!text.startsWith("/") || text.includes(" ")) {
    slashMenu.hidden = true;
    return;
  }
  const matches = findMatchingSkills();
  let lastGroup = null;
  for (const skill of matches) {
    if (skillGroup(skill) !== lastGroup) {
      lastGroup = skillGroup(skill);
      addGroupTitle(lastGroup);
    }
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
