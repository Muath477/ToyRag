import { memo, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CodeBlock from "./CodeBlock";
import { textDirection } from "../../helpers/textDirection";
import "../../styles/markdown-blocks.css";

function WideTable({ children }: { children?: ReactNode }) {
  return <div className="table-scroll" tabIndex={0}><table>{children}</table></div>;
}

function ImageLink({ src, alt }: { src?: string | Blob; alt?: string }) {
  if (typeof src !== "string") return null;
  return <a href={src} target="_blank" rel="noreferrer">{alt || "افتح الصورة"}</a>;
}

const PLUGINS = [remarkGfm];
const PARTS = { pre: CodeBlock, table: WideTable, img: ImageLink };

function Markdown({ text }: { text: string }) {
  return (
    <div dir={textDirection(text)}>
      <ReactMarkdown remarkPlugins={PLUGINS} components={PARTS}>{text}</ReactMarkdown>
    </div>
  );
}

export default memo(Markdown);
