export type TabInfo = { key: string; label: string; count?: number };

type TabBarProps = { tabs: TabInfo[]; chosen: string; onChoose: (key: string) => void };

export default function TabBar({ tabs, chosen, onChoose }: TabBarProps) {
  return (
    <div className="tab-bar" role="tablist">
      {tabs.map((tab) => (
        <button key={tab.key} type="button" role="tab" aria-selected={tab.key === chosen} onClick={() => onChoose(tab.key)}>
          {tab.label}
          {tab.count !== undefined && <span className="tab-count">· {tab.count}</span>}
        </button>
      ))}
    </div>
  );
}
