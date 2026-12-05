"use client";

import AddDoorForm from "@/components/AddDoorForm";
import BigEventView from "@/components/BigEventView";
import Board from "@/components/Board";
import CheckInSheet from "@/components/CheckInSheet";
import ConfirmSendSheet from "@/components/ConfirmSendSheet";
import DoorView from "@/components/DoorView";
import { DoorTile } from "@/components/DoorGrid";
import GoalSheet from "@/components/GoalSheet";
import PaintingBanner from "@/components/PaintingBanner";
import ShareLinks from "@/components/ShareLinks";
import StartForm from "@/components/StartForm";

// Stand-in for an 8-bit scene.
const scene =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 6 8" shape-rendering="crispEdges">
      <rect width="6" height="5" fill="#f2c14e"/><rect y="5" width="6" height="3" fill="#2e6b4f"/>
      <rect x="1" y="3" width="1" height="3" fill="#c8384b"/><rect x="4" y="3" width="1" height="3" fill="#1b1f3b"/>
    </svg>`,
  );

const sentAt = "2026-12-03T18:00:00Z";
const doors: DoorTile[] = [
  { id: "1", number: 1, state: "open", line: "Dancing on the beach again", imageUrl: scene, fromName: "Sam", sentAt },
  { id: "2", number: 2, state: "open", line: "Let's cook ramen together on our call", imageUrl: scene, fromName: "Sam", sentAt },
  { id: "3", number: 3, state: "rendering", line: "Skating at Robson Square", fromName: "Sam", sentAt },
  { id: "4", number: 4, state: "next", sentAt },
  { id: "5", number: 5, state: "locked", sentAt },
];
const me = { name: "Alex", goal: "Gym every day", checkedInToday: false };
const partner = { name: "Sam", goal: "Read 20 pages", checkedInToday: true };
const noop = () => {};
const board = { title: "our winter trip", daysLeft: 19, bigEventOpen: false, me, partner, doors };
const handlers = { onOpenDoor: noop, onAddMemory: noop, onOpenBigEvent: noop };

function Phone({ n, name, note, children }: { n: number; name: string; note: string; children: React.ReactNode }) {
  return (
    <section className="flex w-[390px] flex-col gap-2">
      <h2 className="font-pixel text-xs leading-relaxed text-gold">
        {n}. {name.toUpperCase()}
      </h2>
      <p className="min-h-10 text-sm text-cream/70">{note}</p>
      {/* transform makes fixed-position sheets stay inside the frame */}
      <div className="relative h-[760px] overflow-y-auto border-2 border-cream/40 bg-night [transform:translateZ(0)]">
        {children}
      </div>
    </section>
  );
}

export default function DesignPage() {
  return (
    <main className="flex flex-col gap-6 p-6">
      <div className="max-w-2xl">
        <h1 className="font-pixel text-lg leading-relaxed text-gold">UNTIL THEN: SCREENS</h1>
        <p className="mt-2 text-cream/80">
          Every screen and game state, at phone width with sample data. Bare bones: these are the layouts to
          design over. Send back a picture per number (e.g. &ldquo;4. Board&rdquo;), plus any art as SVG or PNG.
        </p>
      </div>
      <div className="flex flex-wrap gap-8">
        <Phone n={1} name="Start" note="First screen. Creates the calendar for two.">
          <div className="p-4"><StartForm onSubmit={noop} /></div>
        </Phone>
        <Phone n={2} name="Share" note="After Start: send their link, keep yours.">
          <div className="p-4"><ShareLinks myLink="until-then.app/c/alex-private-link" theirLink="until-then.app/c/sam-private-link" /></div>
        </Phone>
        <Phone n={3} name="Set your goal" note="Partner's first visit: they set their own goal.">
          <Board {...board} doors={[]} me={{ ...me, goal: null }} {...handlers} />
          <GoalSheet onSubmit={noop} />
        </Phone>
        <Phone n={4} name="Board" note="Countdown, both goals (✓ = checked in today), doors: open, painting, next (gold pulse), locked, then add tile and Big Event Box.">
          <Board {...board} {...handlers} />
        </Phone>
        <Phone n={5} name="Board, checked in" note="Already checked in today: no gold door until tomorrow.">
          <Board {...board} me={{ ...me, checkedInToday: true }} doors={doors.map((d) => (d.state === "next" ? { ...d, state: "locked" } : d))} {...handlers} />
        </Phone>
        <Phone n={6} name="Board, no doors yet" note="Before the partner has sent anything.">
          <Board {...board} doors={[]} {...handlers} />
        </Phone>
        <Phone n={7} name="Check in" note="Tap a locked door: your goal, progress, one-line check-in opens the next door.">
          <Board {...board} {...handlers} />
          <CheckInSheet goal={me.goal} doorsOpened={3} doorsWaiting={2} checkedInToday={false} onSubmit={noop} onClose={noop} />
        </Phone>
        <Phone n={8} name="Check in, done today" note="Tapped a locked door after today's check-in.">
          <Board {...board} {...handlers} />
          <CheckInSheet goal={me.goal} doorsOpened={3} doorsWaiting={2} checkedInToday onSubmit={noop} onClose={noop} />
        </Phone>
        <Phone n={9} name="Door opens" note="Full scene (or animated video), the line, who it's from. Opens with a stepped animation.">
          <DoorView imageUrl={scene} line="Dancing on the beach again, just us" fromName="Sam" sentAt={sentAt} onClose={noop} />
        </Phone>
        <Phone n={10} name="Add a memory" note="Photo + one line: a memory or a date idea.">
          <Board {...board} {...handlers} />
          <AddDoorForm partnerName="Sam" onSubmit={noop} onCancel={noop} />
        </Phone>
        <Phone n={11} name="Send this memory?" note="Confirm before it's painted.">
          <Board {...board} {...handlers} />
          <ConfirmSendSheet line="Dancing on the beach again, just us" photoPreviewUrl={scene} onConfirm={noop} onCancel={noop} />
        </Phone>
        <Phone n={12} name="Painting" note="After sending: back on the board right away. Banner with a tiny painter while Weave paints (~40 s).">
          <PaintingBanner partnerName="Sam" painting={1} ready={false} onView={noop} onDismiss={noop} />
          <Board {...board} {...handlers} />
        </Phone>
        <Phone n={15} name="Memory ready" note="Banner turns into 'ready · View'; View shows the sender their scene.">
          <PaintingBanner partnerName="Sam" painting={0} ready onView={noop} onDismiss={noop} />
          <Board {...board} {...handlers} />
        </Phone>
        <Phone n={13} name="Big Event Box, closed" note="Tapped before the meet date.">
          <BigEventView title="our winter trip" open={false} daysLeft={19} people={[]} onClose={noop} />
        </Phone>
        <Phone n={14} name="Big Event Box, open" note="On the day you meet.">
          <BigEventView title="our winter trip" open daysLeft={0} people={[{ name: "Alex", doorsOpened: 12 }, { name: "Sam", doorsOpened: 10 }]} onClose={noop} />
        </Phone>
      </div>
    </main>
  );
}
