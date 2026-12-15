import Icon from "../shell/Icon";
import type { useChatFiles } from "../../hooks/useChatFiles";

export default function FileButton({ files }: { files: ReturnType<typeof useChatFiles> }) {
  return (
    <>
      <input ref={files.picker} type="file" className="visually-hidden" aria-hidden="true" tabIndex={-1}
        onChange={(event) => {
          const picked = event.target.files?.[0];
          if (picked) files.take(picked);
          event.target.value = "";
        }} />
      <button type="button" className="icon-button" aria-label="أرفق ملف" title="أرفق ملف"
        disabled={files.sending} onClick={files.open}>
        <Icon name="file" />
      </button>
    </>
  );
}
