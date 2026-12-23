import type { SaveResult } from "../../hooks/useSaveServer";

export default function SaveNote({ result }: { result: SaveResult }) {
  return <p className="save-note" role="status" data-problem={result.isProblem}>{result.text}</p>;
}
