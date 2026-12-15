import { useState, type FormEvent } from "react";
import { searchKnowledge, type Found } from "../../api/knowledge";
import FoundList from "./FoundList";

export default function KnowledgeSearch() {
  const [found, setFound] = useState<Found[] | null>(null);
  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    searchKnowledge(String(new FormData(event.currentTarget).get("question"))).then(setFound, () => setFound([]));
  };
  return (
    <section className="panel" aria-labelledby="search-title">
      <h2 id="search-title">جرّب البحث</h2>
      <p className="quiet-text">اكتب سؤال وشوف وش القطع اللي بيقراها الموديل قبل ما يرد.</p>
      <form className="collection-form" onSubmit={search}>
        <input name="question" type="search" dir="auto" required placeholder="متى موعد الرحلة؟" aria-label="سؤالك" />
        <button className="quiet-button" type="submit">ابحث</button>
      </form>
      <FoundList found={found} />
    </section>
  );
}
