import Countdown from "./Countdown";
import DoorGrid, { DoorTile } from "./DoorGrid";
import GoalStrip from "./GoalStrip";
import { Heart } from "./PixelIcons";

type Person = { name: string; goal: string | null; checkedInToday: boolean };

type Props = {
  title: string;
  daysLeft: number;
  bigEventOpen: boolean;
  me: Person;
  partner: Person;
  doors: DoorTile[];
  onOpenDoor: (id: string) => void;
  onAddMemory: () => void;
  onOpenBigEvent: () => void;
};

export default function Board({ title, daysLeft, bigEventOpen, me, partner, doors, ...handlers }: Props) {
  const opened = doors.filter((d) => d.state === "open" || d.state === "rendering").length;
  return (
    <div className="flex flex-col gap-5 p-4">
      <p className="font-term text-xl text-cream/70">Player 1 · {me.name}</p>
      <Countdown daysLeft={daysLeft} title={title} />
      <div className="px-border bg-pine p-4">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-pixel flex items-center gap-2 text-[10px] text-cream">
            <Heart className="h-3 w-3" />
            GIFTS CLAIMED
          </span>
          <span className="font-pixel text-sm text-white tabular-nums">
            {String(opened).padStart(2, "0")}/{String(doors.length).padStart(2, "0")}
          </span>
        </div>
        <div className="mt-3 flex gap-[2px] bg-midnight p-[3px]">
          {(doors.length ? doors : [null]).map((d, i) => (
            <div key={i} className={`h-3 flex-1 ${i < opened ? "bg-crimson" : "bg-pine"}`} />
          ))}
        </div>
        <p className="font-term mt-3 text-lg leading-5 text-cream/80">
          Meetup in {daysLeft} days · {doors.length - opened} doors still shut
        </p>
      </div>
      <GoalStrip people={[me, partner]} />
      {doors.length === 0 && (
        <p className="text-center text-sm text-cream/70">
          No doors yet. {partner.name}&apos;s memories for you will appear here.
        </p>
      )}
      <DoorGrid
        doors={doors}
        partnerName={partner.name}
        bigEvent={{ title, daysLeft, open: bigEventOpen }}
        {...handlers}
      />
    </div>
  );
}
