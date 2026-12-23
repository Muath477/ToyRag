import type { KeyboardEvent } from "react";

export type TabInfo = { key: string; label: string; count?: number };

type TabBarProps = { tabs: TabInfo[]; chosen: string; onChoose: (key: string) => void };

function moveTab(event: KeyboardEvent<HTMLDivElement>) {
  const tab = document.activeElement;
  const next = event.key === "ArrowLeft" ? tab?.nextElementSibling : event.key === "ArrowRight" ? tab?.previousElementSibling : null;
  if (!(next instanceof HTMLButtonElement)) return;
  next.focus();
  next.click();
}

export default function TabBar({ tabs, chosen, onChoose }: TabBarProps) {
  return (
    <div className="tab-bar" role="tablist" onKeyDown={moveTab}>
      {tabs.map((tab) => (
        <button key={tab.key} type="button" role="tab" aria-selected={tab.key === chosen} tabIndex={tab.key === chosen ? 0 : -1} onClick={() => onChoose(tab.key)}>
          {tab.label}
          {tab.count !== undefined && <span className="tab-count">· {tab.count}</span>}
        </button>
      ))}
    </div>
  );
}
