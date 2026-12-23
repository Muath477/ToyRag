import { isValidElement, type ReactNode } from "react";
import CopyButton from "../chat/CopyButton";

type CodeProps = { className?: string; children?: ReactNode };

export default function CodeBlock({ children }: { children?: ReactNode }) {
  const code: CodeProps = isValidElement<CodeProps>(children) ? children.props : { children };
  const language = /language-(\S+)/.exec(code.className || "")?.[1] || "";
  return (
    <div className="code-block" dir="ltr">
      <div className="code-top">
        <span>{language}</span>
        <CopyButton text={String(code.children ?? "").replace(/\n$/, "")} />
      </div>
      <pre tabIndex={0}>{children}</pre>
    </div>
  );
}
