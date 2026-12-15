import { useMemo } from "react";
import FileLevel from "./FileLevel";
import { buildTree } from "../../helpers/fileTree";

type FileTreeProps = { filePaths: string[]; chosenPath: string; onPick: (path: string) => void };

export default function FileTree({ filePaths, chosenPath, onPick }: FileTreeProps) {
  const tree = useMemo(() => buildTree(filePaths), [filePaths]);
  return (
    <nav className="file-tree" dir="ltr" aria-label="ملفات البلوقن">
      <FileLevel folder={tree} prefix="" chosenPath={chosenPath} onPick={onPick} />
    </nav>
  );
}
