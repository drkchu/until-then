type Person = { name: string; goal: string | null; checkedInToday: boolean };

export default function GoalStrip({ people }: { people: Person[] }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {people.map((p) => (
        <div key={p.name} className="border-2 border-cream/40 p-2 text-sm">
          <p className="font-semibold">
            {p.checkedInToday ? "✓ " : ""}
            {p.name}
          </p>
          <p className="text-cream/70">{p.goal ?? "No goal yet"}</p>
        </div>
      ))}
    </div>
  );
}
