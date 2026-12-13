function makeToolButton(label, run) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "action-button";
  button.textContent = label;
  button.addEventListener("click", () => run(button));
  return button;
}

async function copyReply(bubble, button) {
  const copied = await navigator.clipboard.writeText(bubble.dataset.markdown || bubble.textContent).then(() => true, () => false);
  button.textContent = copied ? "انتسخ" : "ما قدرت أنسخ";
  setTimeout(() => {
    button.textContent = "نسخ";
  }, 1500);
}

function askAgain(bubble) {
  let earlier = bubble.previousElementSibling;
  while (earlier && !earlier.classList.contains("user")) {
    earlier = earlier.previousElementSibling;
  }
  const input = document.getElementById("message-input");
  input.value = earlier ? earlier.textContent : "";
  input.focus();
}

export function addReplyTools(bubble) {
  if (!bubble || !bubble.textContent.trim() || bubble.classList.contains("error")) {
    return;
  }
  const tools = document.createElement("div");
  tools.className = "reply-tools";
  tools.append(makeToolButton("نسخ", (button) => copyReply(bubble, button)));
  tools.append(makeToolButton("اسأل مرة ثانية", () => askAgain(bubble)));
  bubble.after(tools);
}
