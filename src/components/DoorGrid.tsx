import { Padlock, Star } from "./PixelIcons";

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

const tile = "relative border-2 border-cream hard-shadow flex items-center justify-center overflow-hidden";

export default function DoorGrid({ doors, partnerName, bigEvent, onOpenDoor, onAddMemory, onOpenBigEvent }: Props) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {doors.map((door) => (
        <button
          key={door.id}
          onClick={() => onOpenDoor(door.id)}
          className={`${tile} aspect-[4/5] bg-pine ${door.state === "next" ? "pulse-gold" : ""}`}
        >
          {door.state === "open" && door.imageUrl && (
            <img src={door.imageUrl} alt="" className="pixelated absolute inset-0 h-full w-full object-cover" />
          )}
          {door.state === "open" && !door.imageUrl && <span className="px-1 text-xs">{door.line}</span>}
          {door.state === "rendering" && (
            <>
              <img src="/art/door-open.jpg" alt="" className="pixelated absolute inset-0 h-full w-full object-cover" />
              <span className="relative mt-auto mb-2 bg-midnight/80 px-1 text-[10px]">Painting...</span>
            </>
          )}
          {(door.state === "locked" || door.state === "next") && (
            <>
              <img src="/art/door-closed.jpg" alt="" className="pixelated absolute inset-0 h-full w-full object-cover" />
              {/* number sits in the middle of the wreath */}
              <span className="font-pixel absolute top-[39%] left-[45%] -translate-x-1/2 -translate-y-1/2 text-[10px] text-cream [text-shadow:1px_1px_0_#000]">
                {door.number}
              </span>
              {door.state === "locked" && <Padlock className="absolute right-1 bottom-2 h-4 w-4" />}
              {door.state === "next" && <Star className="twinkle absolute top-0.5 right-0.5 h-4 w-4" />}
            </>
          )}
          {door.state === "open" && (
            <span className="font-pixel absolute top-1 left-1 text-[10px] text-cream [text-shadow:1px_1px_0_#000]">
              {door.number}
            </span>
          )}
        </button>
      ))}
      <button onClick={onAddMemory} className={`${tile} aspect-[4/5] border-dashed border-cream/60 shadow-none`}>
        <span className="px-2 text-xs">+ Add a memory for {partnerName}</span>
      </button>
      <button
        onClick={onOpenBigEvent}
        className={`${tile} col-span-3 bg-gold py-4 text-midnight ${bigEvent.open ? "pulse-gold" : ""}`}
      >
        <span className="font-pixel flex items-center gap-2 text-xs uppercase">
          <Star className="twinkle h-4 w-4" />
          {bigEvent.open ? `Open: ${bigEvent.title}!` : `Big Event Box · ${bigEvent.daysLeft} days`}
          <Star className="twinkle h-4 w-4" />
        </span>
      </button>
    </div>
  );
}
