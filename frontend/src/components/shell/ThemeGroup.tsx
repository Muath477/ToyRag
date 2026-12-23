import { useThemeChoice } from "../../hooks/useThemeChoice";
import type { ThemeChoice } from "../../words/themeWords";

type ThemeGroupProps = { title: string; choices: ThemeChoice[]; first: string; onPick: (id: string) => void; className?: string };

export default function ThemeGroup({ title, choices, first, onPick, className = "" }: ThemeGroupProps) {
  const { chosen, pick, moveByArrow } = useThemeChoice(choices, first, onPick);
  return (
    <div className={`theme-group ${className}`.trim()} role="radiogroup" aria-label={title} onKeyDown={moveByArrow}>
      {choices.map((choice) => (
        <button key={choice.id} type="button" className="theme-option" role="radio" aria-checked={choice.id === chosen}
          tabIndex={choice.id === chosen ? 0 : -1} data-swatch={choice.id} onClick={() => pick(choice.id)}>{choice.label}</button>
      ))}
    </div>
  );
}
