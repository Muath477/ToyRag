import { useEffect, useRef, useState, type ReactNode } from "react";
import IconButton from "../shell/IconButton";

export default function MoreMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (!holder.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);
  return (
    <div className="more-holder" ref={holder} onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <IconButton icon="more" label="خيارات أكثر" onClick={() => setOpen(!open)} />
      <div className="more-menu" role="menu" hidden={!open}>{children}</div>
    </div>
  );
}
