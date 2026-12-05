type Person = { name: string; goal: string | null; checkedInToday: boolean };

export default function GoalStrip({ people }: { people: Person[] }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {people.map((p) => (
        <div key={p.name} className="border-2 border-[#5a3a1e] bg-cream p-2 text-sm text-midnight">
          <p className="font-pixel text-[9px] leading-relaxed uppercase">
            {p.name} {p.checkedInToday && <span className="text-pine">✓</span>}
          </p>
          <p className="text-midnight/70">Goal: {p.goal ?? "not set yet"}</p>
        </div>
      ))}
    </div>
  );
}
