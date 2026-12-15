import type { Composer } from "../../hooks/useComposer";

export default function ChosenChips({ composer }: { composer: Composer }) {
  return (
    <>
      {composer.agents.length > 0 && (
        <div id="agent-chips" className="agent-chips">
          {composer.agents.map((name) => (
            <button key={name} type="button" className="skill-chip agent-chip" aria-label={`شيل ${name}`} onClick={() => composer.removeAgent(name)}>@{name} ×</button>
          ))}
        </div>
      )}
      {composer.skill && (
        <button id="skill-chip" type="button" className="skill-chip" aria-label="شيل السكل" onClick={() => composer.setSkill("")}>/{composer.skill} ×</button>
      )}
    </>
  );
}
