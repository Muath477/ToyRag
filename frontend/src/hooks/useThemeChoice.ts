import { useState, type KeyboardEvent } from "react";
import type { ThemeChoice } from "../words/themeWords";

const ARROW_STEPS: Record<string, number> = { ArrowDown: 1, ArrowLeft: 1, ArrowUp: -1, ArrowRight: -1 };

export function useThemeChoice(choices: ThemeChoice[], first: string, onPick: (id: string) => void) {
  const [chosen, setChosen] = useState(first);
  const pick = (id: string) => {
    setChosen(id);
    onPick(id);
  };
  const moveByArrow = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = ARROW_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const place = choices.findIndex((choice) => choice.id === chosen);
    const next = (place + step + choices.length) % choices.length;
    pick(choices[next].id);
    event.currentTarget.querySelectorAll("button")[next].focus();
  };
  return { chosen, pick, moveByArrow };
}
