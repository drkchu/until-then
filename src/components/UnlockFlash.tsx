"use client";

import { useEffect, useState } from "react";

// "Goal hit! Unlocked": the closed door rattles, then swings open into warm light.
export default function UnlockFlash({ onDone }: { onDone: () => void }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const swing = setTimeout(() => setOpen(true), 600);
    const done = setTimeout(onDone, 2200);
    return () => {
      clearTimeout(swing);
      clearTimeout(done);
    };
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-black/80 p-6">
      <div className={`relative w-64 max-w-full ${open ? "" : "rattle"}`}>
        <img
          src={open ? "/art/door-open.jpg" : "/art/door-closed.jpg"}
          alt={open ? "The door swings open" : "A closed Christmas door"}
          className="pixelated w-full border-4 border-cream hard-shadow"
        />
        {open && <div className="glow pointer-events-none absolute inset-0 bg-gold/20" />}
      </div>
      <p className={`font-pixel text-sm text-gold ${open ? "pop-in" : "invisible"}`}>GOAL HIT! • UNLOCKED</p>
    </div>
  );
}
