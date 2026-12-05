export default function PainterLoading({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "shrink-0" : "flex flex-col items-center gap-4 py-6"}>
      <svg
        viewBox="0 0 32 24"
        className={`pixelated ${compact ? "h-10 w-14" : "h-32 w-44"}`}
        shapeRendering="crispEdges"
        aria-hidden
      >
        <path d="M18 4h10v12H18z" fill="#f6efe4" />
        <path d="M20 6h3v3h-3zM24 9h3v4h-3z" fill="#2e6b4f" />
        <path d="M21 16h1v7h-1zM25 16h1v7h-1z" fill="#8b5a2b" />
        <path d="M6 5h4v4H6z" fill="#f2c14e" />
        <path d="M5 4h6v2H5z" fill="#c8384b" />
        <path d="M6 9h4v8H6z" fill="#c8384b" />
        <path d="M6 17h1v6H6zM9 17h1v6H9z" fill="#f6efe4" />
        <g className="brush">
          <path d="M10 11h6v1h-6z" fill="#f6efe4" />
          <path d="M16 10h2v2h-2z" fill="#c8384b" />
        </g>
      </svg>
      {!compact && (
        <>
          <div className="h-4 w-48 border-2 border-cream p-0.5">
            <div className="progress h-full bg-gold" />
          </div>
          <p className="text-sm">Painting your memory...</p>
        </>
      )}
    </div>
  );
}
