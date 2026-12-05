import Countdown from "./Countdown";
import DoorGrid, { DoorTile } from "./DoorGrid";
import GoalStrip from "./GoalStrip";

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
  return (
    <div className="flex flex-col gap-5 p-4">
      <Countdown daysLeft={daysLeft} title={title} />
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
