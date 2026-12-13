const loginForm = document.getElementById("login-form");
const nameInput = document.getElementById("login-name");
const passwordInput = document.getElementById("login-password");
const errorText = document.getElementById("login-error");
const submitButton = document.getElementById("login-submit");
const switchQuestion = document.getElementById("switch-question");
const switchButton = document.getElementById("switch-mode");
const GOOGLE_ERRORS = {
  google_state: "انتهت محاولة الدخول بقوقل، جرّب مرة ثانية.",
  google_not_configured: "الدخول بقوقل مو مفعّل للحين. يحتاج GOOGLE_CLIENT_ID و GOOGLE_CLIENT_SECRET في ملف .env.",
  google_token: "ما قدرت أتأكد من حساب قوقل.",
  google_userinfo: "ما قدرت أجيب بيانات حساب قوقل.",
};
const MODES = {
  login: { submit: "المتابعة عبر البريد", question: "ما عندك حساب؟", other: "أنشئ واحد" },
  register: { submit: "إنشاء الحساب", question: "عندك حساب أصلاً؟", other: "سجّل دخولك" },
};
let mode = "login";

function showMode(nextMode) {
  mode = nextMode;
  const words = MODES[mode];
  nameInput.hidden = mode === "login";
  passwordInput.autocomplete = mode === "login" ? "current-password" : "new-password";
  submitButton.textContent = words.submit;
  switchQuestion.textContent = words.question;
  switchButton.textContent = words.other;
  errorText.textContent = "";
}

async function sendForm(event) {
  event.preventDefault();
  errorText.textContent = "";
  submitButton.disabled = true;
  const form = Object.fromEntries(new FormData(loginForm));
  const response = await fetch(`/api/auth/${mode}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: form.name || "", email: form.email, password: form.password }),
  }).catch(() => null);
  submitButton.disabled = false;
  if (response && response.ok) {
    location.href = "/";
    return;
  }
  const answer = response ? await response.json().catch(() => ({})) : {};
  errorText.textContent = typeof answer.detail === "string" ? answer.detail : "صار خطأ، جرّب مرة ثانية.";
}

const errorCode = new URLSearchParams(location.search).get("error");
if (errorCode) {
  errorText.textContent = GOOGLE_ERRORS[errorCode] || "صار خطأ وقت الدخول بقوقل.";
}
loginForm.addEventListener("submit", sendForm);
switchButton.addEventListener("click", () => showMode(mode === "login" ? "register" : "login"));
