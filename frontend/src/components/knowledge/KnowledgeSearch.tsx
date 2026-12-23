import { useKnowledgeSearch } from "../../hooks/useKnowledgeSearch";
import FoundList from "./FoundList";

export default function KnowledgeSearch() {
  const { found, problem, searching, search } = useKnowledgeSearch();
  return (
    <section className="panel" aria-labelledby="search-title">
      <h2 id="search-title">جرّب البحث</h2>
      <p className="quiet-text">اكتب سؤال وشوف وش القطع اللي بيقراها الموديل قبل ما يرد.</p>
      <form className="collection-form" onSubmit={search}>
        <input name="question" type="search" dir="auto" required placeholder="متى موعد الرحلة؟" aria-label="سؤالك" />
        <button className="quiet-button" type="submit" disabled={searching}>{searching ? "أبحث..." : "ابحث"}</button>
        <p className="form-problem" role="alert">{problem}</p>
      </form>
      <FoundList found={found} />
    </section>
  );
}
