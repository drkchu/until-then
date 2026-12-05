type Props = {
  title: string;
  open: boolean;
  daysLeft: number;
  people: { name: string; doorsOpened: number }[];
  onClose: () => void;
};

export default function BigEventView({ title, open, daysLeft, people, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-20 flex justify-center bg-midnight">
      <div className="door-open flex w-full max-w-[480px] flex-col items-center gap-6 p-6 text-center">
        <p className="font-pixel mt-16 text-4xl text-gold">{open ? "★" : daysLeft}</p>
        <h2 className="font-pixel text-base leading-relaxed text-gold uppercase">
          {open ? `It's here: ${title}!` : `Days until ${title}`}
        </h2>
        {open ? (
          <ul className="flex flex-col gap-2">
            {people.map((p) => (
              <li key={p.name}>
                {p.name} opened {p.doorsOpened} {p.doorsOpened === 1 ? "door" : "doors"}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-cream/70">This box opens on the day you meet up.</p>
        )}
        <button onClick={onClose} className="mt-auto w-full border-2 border-cream py-3">
          Back
        </button>
      </div>
    </div>
  );
}
