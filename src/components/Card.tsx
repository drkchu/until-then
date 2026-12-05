// Cream UI card with taped corners, from the moodboard.
export default function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative border-2 border-[#5a3a1e] bg-cream p-3 text-midnight hard-shadow ${className}`}>
      <span className="absolute -top-1.5 -left-2 h-3 w-6 -rotate-12 bg-white/70" />
      <span className="absolute -top-1.5 -right-2 h-3 w-6 rotate-12 bg-white/70" />
      {children}
    </div>
  );
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="relative h-5 border-2 border-midnight bg-pine/20">
      <div className="h-full bg-pine" style={{ width: `${pct}%` }} />
      <span className="font-pixel absolute inset-0 flex items-center justify-center text-[8px] text-midnight mix-blend-normal">
        {label}
      </span>
    </div>
  );
}
