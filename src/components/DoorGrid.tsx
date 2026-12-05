import { Padlock, Star } from "./PixelIcons";
import PixelGift, { giftColors } from "./PixelGift";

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

function Door({ door, onOpen }: { door: DoorTile; onOpen: () => void }) {
  const isOpen = door.state === "open" || door.state === "rendering";
  const isNext = door.state === "next";
  return (
    <div className="flex min-w-0 flex-col">
      <button
        onClick={onOpen}
        aria-label={isOpen ? `Door ${door.number}: ${door.line ?? "painting"}` : `Door ${door.number}, locked`}
        className={`relative block aspect-[3/4] w-full overflow-hidden bg-midnight active:translate-y-[2px] ${
          isNext ? "px-border-cream pulse-gold" : "px-border"
        }`}
      >
        {/* Underneath: the scene once it's painted, otherwise the lit doorway with a gift. */}
        {door.state === "open" && door.imageUrl ? (
          <img src={door.imageUrl} alt="" className="pixelated absolute inset-0 h-full w-full object-cover" />
        ) : (
          <>
            <img src="/art/door-open.jpg" alt="" className="pixelated absolute inset-0 h-full w-full object-cover" />
            <div className="absolute bottom-[13%] left-[59%] w-[22%]">
              <PixelGift color={giftColors[(door.number - 1) % giftColors.length]} />
            </div>
          </>
        )}
        {/* On top: the closed door, which swings away when the door opens. */}
        <img
          src="/art/door-closed.jpg"
          alt=""
          className={`door-leaf pixelated absolute inset-0 h-full w-full object-cover ${isOpen ? "is-open" : ""}`}
        />
        <span className="font-pixel absolute top-2 left-2 bg-crimson px-1.5 py-1 text-[9px] leading-none text-white shadow-[2px_2px_0_0_#0A241C]">
          {String(door.number).padStart(2, "0")}
        </span>
        {isNext && (
          <span className="font-pixel absolute top-2 right-2 bg-cream px-1.5 py-1 text-[7px] leading-none text-midnight shadow-[2px_2px_0_0_#0A241C]">
            NEXT
          </span>
        )}
        {door.state === "locked" && <Padlock className="absolute right-2 bottom-2 h-5 w-5" />}
        {isNext && <Star className="twinkle absolute right-2 bottom-2 h-5 w-5" />}
      </button>
      <div className="mt-3 min-h-9">
        <p className={`font-pixel text-[8px] leading-4 ${isOpen ? "text-crimson" : "text-cream/60"}`}>
          {door.state === "open" ? "UNLOCKED" : door.state === "rendering" ? "PAINTING..." : isNext ? "CHECK IN" : "LOCKED"}
        </p>
        {isOpen && <p className="font-term truncate text-lg leading-5 text-cream">{door.line}</p>}
      </div>
    </div>
  );
}

export default function DoorGrid({ doors, partnerName, bigEvent, onOpenDoor, onAddMemory, onOpenBigEvent }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-x-4 gap-y-5">
        {doors.map((door) => (
          <Door key={door.id} door={door} onOpen={() => onOpenDoor(door.id)} />
        ))}
        <button
          onClick={onAddMemory}
          className="flex aspect-[3/4] items-center justify-center border-2 border-dashed border-cream/60 p-2"
        >
          <span className="font-term text-lg leading-5">+ Add a memory for {partnerName}</span>
        </button>
      </div>
      <button
        onClick={onOpenBigEvent}
        className={`px-border bg-gold py-4 text-midnight ${bigEvent.open ? "pulse-gold" : ""}`}
      >
        <span className="font-pixel flex items-center justify-center gap-2 text-xs uppercase">
          <Star className="twinkle h-4 w-4" />
          {bigEvent.open ? `Open: ${bigEvent.title}!` : `Big Event Box · ${bigEvent.daysLeft} days`}
          <Star className="twinkle h-4 w-4" />
        </span>
      </button>
    </div>
  );
}
