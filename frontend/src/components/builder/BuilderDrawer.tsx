import type { ReactNode } from "react";

type BuilderDrawerProps = { label: string; open: boolean; setOpen: (open: boolean) => void; children: ReactNode };

export default function BuilderDrawer({ label, open, setOpen, children }: BuilderDrawerProps) {
  return (
    <details className="builder-drawer" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="block-button">{label}</summary>
      {children}
    </details>
  );
}
