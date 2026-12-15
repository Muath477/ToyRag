export type TreeFile = { name: string; path: string };
export type TreeFolder = { folders: Record<string, TreeFolder>; files: TreeFile[] };

export function buildTree(filePaths: string[]) {
  const root: TreeFolder = { folders: {}, files: [] };
  for (const filePath of filePaths) {
    const pieces = filePath.split("/");
    let folder = root;
    for (const piece of pieces.slice(0, -1)) {
      folder.folders[piece] ??= { folders: {}, files: [] };
      folder = folder.folders[piece];
    }
    folder.files.push({ name: pieces.at(-1) || filePath, path: filePath });
  }
  return root;
}

export function sortedFiles(folder: TreeFolder) {
  return [...folder.files].sort((first, second) => first.name.localeCompare(second.name));
}

export function splitFrontMatter(content: string) {
  const parts = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  return parts ? { facts: parts[1], body: parts[2] } : { facts: "", body: content };
}

export function tidyJson(content: string) {
  try {
    return JSON.stringify(JSON.parse(content), null, 2);
  } catch {
    return content;
  }
}
