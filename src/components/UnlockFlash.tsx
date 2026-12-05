"use client";

import { useEffect } from "react";
import Card from "./Card";
import { OpenDoorGlow } from "./PixelIcons";

// "Goal hit! Unlocked" moment shown between check-in and the door opening.
export default function UnlockFlash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 1600);
    return () => clearTimeout(timer);
  }, [onDone]);
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70">
      <Card className="pop-in flex w-64 flex-col items-center gap-3 py-6">
        <p className="font-pixel text-xs">GOAL HIT! • UNLOCKED</p>
        <OpenDoorGlow className="h-20 w-20" />
      </Card>
    </div>
  );
}
