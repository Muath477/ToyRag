import LoadProblem from "../builder/LoadProblem";

type LoadStateProps = { problem: Error | null; onRetry: () => void };

export default function LoadState({ problem, onRetry }: LoadStateProps) {
  if (!problem) {
    return (
      <div className="load-rows" role="status">
        <span className="visually-hidden">أحمّل...</span>
        <i /><i /><i />
      </div>
    );
  }
  return <LoadProblem title="" text={problem.message} onRetry={onRetry} />;
}
