import { useState } from "react";
import type { ThemeChoice } from "../../words/themeWords";

type ThemeGroupProps = { title: string; choices: ThemeChoice[]; first: string; onPick: (id: string) => void; className?: string };

export default function ThemeGroup({ title, choices, first, onPick, className = "" }: ThemeGroupProps) {
  const [chosen, setChosen] = useState(first);
  const pick = (id: string) => {
    setChosen(id);
    onPick(id);
  };
  return (
    <div className={`theme-group ${className}`.trim()} role="radiogroup" aria-label={title}>
      {choices.map((choice) => (
        <button key={choice.id} type="button" className="theme-option" role="radio" aria-checked={choice.id === chosen}
          data-swatch={choice.id} onClick={() => pick(choice.id)}>{choice.label}</button>
      ))}
    </div>
  );
}
