const QUICK_ACTIONS = [
  { label: "اربط الواتساب", text: "اربط الواتساب" },
  { label: "تعلّم أسلوبي في الواتساب", text: "تعلّم أسلوبي من محادثاتي في الواتس" },
  { label: "أرسل رسالة واتساب", text: "ارسل لـ الاسم: الرسالة", pick: "الاسم" },
  { label: "آخر رسائل شخص", text: "وش آخر رسائل الاسم", pick: "الاسم" },
  { label: "وش تتذكر عني؟", text: "وش تتذكر عني" },
  { label: "اربط يوتيوب", text: "اربط يوتيوب" },
];

function useAction(action) {
  const input = document.getElementById("message-input");
  input.value = action.text;
  if (!action.pick) {
    document.getElementById("composer").requestSubmit();
    return;
  }
  const start = action.text.indexOf(action.pick);
  input.focus();
  input.setSelectionRange(start, start + action.pick.length);
}

function makeActionButton(action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "action-button";
  button.textContent = action.label;
  button.addEventListener("click", () => useAction(action));
  return button;
}

export function showQuickActions() {
  const row = document.createElement("div");
  row.className = "quick-actions";
  row.setAttribute("aria-label", "أوامر سريعة");
  row.append(...QUICK_ACTIONS.map(makeActionButton));
  document.getElementById("empty-state").append(row);
}
