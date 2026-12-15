export function openInChat(text: string) {
  window.location.assign(`/?use=${encodeURIComponent(text)}`);
}
