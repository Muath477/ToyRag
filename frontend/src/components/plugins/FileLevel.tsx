import Icon from "../shell/Icon";
import { sortedFiles, type TreeFolder } from "../../helpers/fileTree";

type FileLevelProps = { folder: TreeFolder; prefix: string; chosenPath: string; onPick: (path: string) => void };

function FolderBox({ name, ...level }: FileLevelProps & { name: string }) {
  const startOpen = level.prefix.split("/").length < 3 || level.chosenPath.startsWith(level.prefix);
  return (
    <details open={startOpen}>
      <summary><Icon name="folder" /><span>{name}</span></summary>
      <FileLevel {...level} />
    </details>
  );
}

export default function FileLevel({ folder, prefix, chosenPath, onPick }: FileLevelProps) {
  const folderNames = Object.keys(folder.folders).sort();
  return (
    <ul>
      {folderNames.map((name) => (
        <li key={name}><FolderBox name={name} folder={folder.folders[name]} prefix={`${prefix}${name}/`} chosenPath={chosenPath} onPick={onPick} /></li>
      ))}
      {sortedFiles(folder).map((file) => (
        <li key={file.path}>
          <button type="button" aria-current={file.path === chosenPath ? "true" : undefined} onClick={() => onPick(file.path)}>
            <Icon name="file" /><span>{file.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
