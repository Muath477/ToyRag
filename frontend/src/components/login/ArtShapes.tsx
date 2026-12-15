const GRID_LINES = [
  { x1: 0, y1: 300, x2: 800, y2: 300 },
  { x1: 0, y1: 600, x2: 800, y2: 600 },
  { x1: 266, y1: 0, x2: 266, y2: 900 },
  { x1: 533, y1: 0, x2: 533, y2: 900 },
];

export default function ArtShapes() {
  return (
    <svg className="art-shapes" viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <circle className="art-glow" cx="400" cy="40" r="340" />
      <circle className="art-glow soft" cx="160" cy="720" r="220" />
      <g className="art-lines">
        {GRID_LINES.map((line) => <line key={`${line.x1}-${line.y1}`} {...line} />)}
      </g>
    </svg>
  );
}
