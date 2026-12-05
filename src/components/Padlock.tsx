export default function Padlock({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 8 8" className={`pixelated ${className}`} shapeRendering="crispEdges" aria-hidden>
      <path d="M2 1h4v1h1v2H6V2H2v2H1V2h1z" fill="#f6efe4" />
      <path d="M1 4h6v4H1z" fill="#f2c14e" />
      <path d="M3.5 5h1v2h-1z" fill="#1b1f3b" />
    </svg>
  );
}
