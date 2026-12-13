const linkStatus = document.getElementById("link-status");
const linkButton = document.getElementById("link-button");
const unlinkButton = document.getElementById("unlink-button");
const loginCode = document.getElementById("login-code");
const loginCodeImage = document.getElementById("login-code-image");

export function showLogin(login) {
  const showCode = !login.connected && login.code !== "";
  loginCode.hidden = !showCode;
  if (showCode) {
    loginCodeImage.src = `/api/whatsapp/qr.svg?code=${encodeURIComponent(login.code.slice(0, 12))}`;
  }
  linkButton.hidden = login.connected;
  unlinkButton.hidden = !login.running;
  if (login.connected) {
    linkStatus.textContent = "الواتساب مربوط.";
  } else if (showCode) {
    linkStatus.textContent = "امسح الرمز من جوالك.";
  } else {
    linkStatus.textContent = login.running ? "يجهّز رمز الربط..." : "الواتساب مو مربوط.";
  }
}

async function linkWhatsApp() {
  linkButton.disabled = true;
  linkStatus.textContent = "يشغّل الواتساب...";
  const response = await fetch("/api/whatsapp/connect", { method: "POST" });
  const answer = await response.json();
  linkButton.disabled = false;
  if (!response.ok) {
    linkStatus.textContent = answer.detail;
    return;
  }
  showLogin(answer);
}

async function unlinkWhatsApp() {
  const response = await fetch("/api/whatsapp/disconnect", { method: "POST" });
  showLogin(await response.json());
  document.getElementById("enabled").checked = false;
}

linkButton.addEventListener("click", linkWhatsApp);
unlinkButton.addEventListener("click", unlinkWhatsApp);
