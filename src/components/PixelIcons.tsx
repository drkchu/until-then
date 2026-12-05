// Small pixel-art icons from the moodboard. All drawn on an 8x8 grid.
type IconProps = { className?: string };
const svg = { shapeRendering: "crispEdges" as const, "aria-hidden": true };

export function Heart({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 8 8" className={`pixelated ${className}`} {...svg}>
      <path d="M1 1h2v1h2V1h2v1h1v2H7v1H6v1H5v1H3V6H2V5H1V4H0V2h1z" fill="#b12426" />
    </svg>
  );
}

export function Star({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 8 8" className={`pixelated ${className}`} {...svg}>
      <path d="M3 0h2v2h3v2H6v1h1v3H5V7H3v1H1V5h1V4H0V2h3z" fill="#f2c14e" />
    </svg>
  );
}

export function Holly({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 8 8" className={`pixelated ${className}`} {...svg}>
      <path d="M0 3h1V2h2v1h1v1H3v1H1V4H0zM4 4h1V3h2v1h1v1H7v1H5V5H4z" fill="#2e7d4f" />
      <path d="M3 4h2v2H3zM2 1h2v1H2zM5 1h2v2H5z" fill="#b12426" />
    </svg>
  );
}

export function Padlock({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 8 8" className={`pixelated ${className}`} {...svg}>
      <path d="M2 0h4v1h1v3H6V1H2v3H1V1h1z" fill="#6b7280" />
      <path d="M1 3h6v5H1z" fill="#9ca3af" />
      <path d="M3.5 4.5h1v2h-1z" fill="#0a241c" />
    </svg>
  );
}

// "Goal hit! Unlocked": an open door with light pouring out.
export function OpenDoorGlow({ className = "h-16 w-16" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={`pixelated ${className}`} {...svg}>
      <g className="glow">
        <path d="M2 2h12v12H2z" fill="#f2c14e" opacity="0.35" />
      </g>
      <path d="M5 3h6v11H5z" fill="#fff3c4" />
      <path d="M4 2h8v1H4zM4 3h1v11H4zM11 3h1v11h-1z" fill="#5a3a1e" />
      <path d="M5 3h2v11H5z" fill="#8b5a2b" />
      <path d="M6 8h1v1H6z" fill="#f2c14e" />
    </svg>
  );
}
