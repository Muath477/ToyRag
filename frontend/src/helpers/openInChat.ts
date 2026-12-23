export function chatAddress(command: string) {
  return `/?use=${encodeURIComponent(command)}`;
}
