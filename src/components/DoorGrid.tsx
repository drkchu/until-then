import Padlock from "./Padlock";

export type DoorState = "locked" | "next" | "open" | "rendering";
export type DoorTile = {
  id: string;
  number: number;
  state: DoorState;
  line?: string;
  imageUrl?: string;
  videoUrl?: string;
  fromName?: string;
  sentAt: string;
};

type Props = {
  doors: DoorTile[];
  partnerName: string;
  bigEvent: { title: string; daysLeft: number; open: boolean };
  onOpenDoor: (id: string) => void;
  onAddMemory: () => void;
  onOpenBigEvent: () => void;
};

const tile = "relative border-2 border-black hard-shadow flex items-center justify-center overflow-hidden";

export default function DoorGrid({ doors, partnerName, bigEvent, onOpenDoor, onAddMemory, onOpenBigEvent }: Props) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {doors.map((door) => (
        <button
          key={door.id}
          onClick={() => onOpenDoor(door.id)}
          className={`${tile} aspect-square bg-evergreen ${door.state === "next" ? "pulse-gold" : ""}`}
        >
          {door.state === "open" && door.imageUrl && (
            <img src={door.imageUrl} alt="" className="pixelated absolute inset-0 h-full w-full object-cover" />
          )}
          {door.state === "open" && !door.imageUrl && <span className="px-1 text-xs">{door.line}</span>}
          {door.state === "rendering" && <span className="text-xs">Painting...</span>}
          {(door.state === "locked" || door.state === "next") && <Padlock className="h-8 w-8" />}
          <span
            className={`font-pixel absolute top-1 left-1 text-[10px] ${door.state === "next" ? "text-gold" : "text-cream"}`}
          >
            {door.number}
          </span>
        </button>
      ))}
      <button onClick={onAddMemory} className={`${tile} aspect-square border-dashed border-cream/60 shadow-none`}>
        <span className="px-2 text-xs">+ Add a memory for {partnerName}</span>
      </button>
      <button
        onClick={onOpenBigEvent}
        className={`${tile} col-span-3 bg-gold py-4 text-night ${bigEvent.open ? "pulse-gold" : ""}`}
      >
        <span className="font-pixel text-xs uppercase">
          {bigEvent.open ? `Open: ${bigEvent.title}!` : `Big Event Box · ${bigEvent.daysLeft} days`}
        </span>
      </button>
    </div>
  );
}
