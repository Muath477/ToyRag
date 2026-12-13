import { makeIconButton } from "/static/icon.js";

async function logOut() {
  await fetch("/api/auth/logout", { method: "POST" });
  location.href = "/login";
}

function makeUserRow(user) {
  const row = document.createElement("div");
  row.className = "user-row";
  const badge = document.createElement("span");
  badge.className = "user-badge";
  badge.setAttribute("aria-hidden", "true");
  badge.textContent = user.name.slice(0, 1).toUpperCase();
  const text = document.createElement("span");
  text.className = "user-text";
  const name = document.createElement("strong");
  name.dir = "auto";
  name.textContent = user.name;
  const email = document.createElement("span");
  email.dir = "ltr";
  email.textContent = user.email;
  text.append(name, email);
  row.append(badge, text, makeIconButton("logout", "سجّل خروج", logOut));
  return row;
}

export async function addUserRow(sidebar) {
  const response = await fetch("/api/auth/me");
  if (response.ok) {
    sidebar.append(makeUserRow(await response.json()));
  }
}
