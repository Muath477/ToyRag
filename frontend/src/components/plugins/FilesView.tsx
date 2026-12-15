import { useState } from "react";
import FileTree from "./FileTree";
import FilePreview from "./FilePreview";
import { firstFile } from "../../helpers/pluginParts";
import type { PluginDetails } from "../../api/plugins";

export default function FilesView({ details, startPath }: { details: PluginDetails; startPath: string }) {
  const [chosenPath, setChosenPath] = useState(startPath || firstFile(details.files));
  return (
    <div className="files-layout">
      <FileTree filePaths={details.files} chosenPath={chosenPath} onPick={setChosenPath} />
      <section className="file-preview" aria-live="polite">
        {chosenPath && <FilePreview key={chosenPath} pluginName={details.name} filePath={chosenPath} />}
      </section>
    </div>
  );
}
