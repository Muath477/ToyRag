import Markdown from "../markdown/Markdown";
import { splitFrontMatter, tidyJson } from "../../helpers/fileTree";

export default function FileBody({ content, mode }: { content: string; mode: string }) {
  if (mode !== "read") {
    return <div className="preview-body"><pre dir="auto">{tidyJson(content)}</pre></div>;
  }
  const { facts, body } = splitFrontMatter(content);
  return (
    <div className="preview-body markdown-body">
      {facts && <pre className="front-facts" dir="auto">{facts}</pre>}
      <Markdown text={body} />
    </div>
  );
}
