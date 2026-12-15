import { currentReply } from "/static/reply-bubble.js";

let waitingSources = [];

export function keepSources(message) {
  waitingSources = message.items || [];
}

function makeChip(source, usedNumbers) {
  const chip = document.createElement("span");
  chip.className = usedNumbers.includes(source.number) ? "source-chip used" : "source-chip";
  chip.textContent = `[${source.number}] ${source.title}`;
  chip.title = source.text;
  return chip;
}

export function showSourceChips(message) {
  const bubble = currentReply();
  if (!bubble || waitingSources.length === 0) {
    return;
  }
  const row = document.createElement("div");
  row.className = "source-chips";
  waitingSources.forEach((source) => row.append(makeChip(source, message.used || [])));
  bubble.after(row);
  waitingSources = [];
}
