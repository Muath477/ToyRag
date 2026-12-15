import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ViewSwitch from "./ViewSwitch";
import FileBody from "./FileBody";
import { readPluginFile } from "../../api/plugins";
import { CANT_SHOW } from "../../words/pluginWords";

export default function FilePreview({ pluginName, filePath }: { pluginName: string; filePath: string }) {
  const isMarkdown = filePath.toLowerCase().endsWith(".md");
  const [mode, setMode] = useState(isMarkdown ? "read" : "code");
  const file = useQuery({ queryKey: ["plugin-file", pluginName, filePath], queryFn: () => readPluginFile(pluginName, filePath) });
  return (
    <>
      <div className="preview-head">
        <span dir="ltr">{filePath}</span>
        {isMarkdown && <ViewSwitch mode={mode} onChoose={setMode} />}
      </div>
      {file.isPending && <div className="preview-body">جاري القراءة...</div>}
      {file.isError && <div className="preview-body">{CANT_SHOW}</div>}
      {file.data !== undefined && <FileBody content={file.data} mode={mode} />}
    </>
  );
}
