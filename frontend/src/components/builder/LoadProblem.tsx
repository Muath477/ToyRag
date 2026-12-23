type LoadProblemProps = { title?: string; text: string; onRetry: () => void };

export default function LoadProblem({ title = "ما قدرت أجيب القائمة.", text, onRetry }: LoadProblemProps) {
  return (
    <div className="load-problem" role="alert">
      <p>{title && <strong>{title} </strong>}{text}</p>
      <button type="button" className="quiet-button" onClick={onRetry}>جرّب مرة ثانية</button>
    </div>
  );
}
