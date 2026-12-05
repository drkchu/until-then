"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import AddDoorForm from "@/components/AddDoorForm";
import BigEventView from "@/components/BigEventView";
import Board from "@/components/Board";
import Button from "@/components/Button";
import CheckInSheet from "@/components/CheckInSheet";
import ConfirmSendSheet from "@/components/ConfirmSendSheet";
import { DoorTile } from "@/components/DoorGrid";
import DoorView from "@/components/DoorView";
import GoalSheet from "@/components/GoalSheet";
import PaintingBanner from "@/components/PaintingBanner";
import Sheet from "@/components/Sheet";
import UnlockFlash from "@/components/UnlockFlash";
import { resizePhoto } from "@/lib/resizePhoto";

type SentDoor = { id: string; status: string; line: string; imageUrl?: string; videoUrl?: string };

type BoardData = {
  calendar: { title: string; daysLeft: number; bigEventOpen: boolean };
  me: { name: string; goal: string | null; checkedInToday: boolean; doorsOpened: number };
  partner: { name: string; goal: string | null; checkedInToday: boolean; checkins: number };
  doors: DoorTile[];
  sent: SentDoor[];
};

type View =
  | { kind: "board" }
  | { kind: "checkin" }
  | { kind: "door"; id: string }
  | { kind: "unlocked"; id: string }
  | { kind: "add" }
  | { kind: "confirm"; line: string; photo: File; previewUrl: string }
  | { kind: "sent"; id: string }
  | { kind: "bigEvent" };

async function send(url: string, method: string, body: unknown) {
  const res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Something went wrong");
  return data;
}

export default function BoardPage() {
  const { personId } = useParams<{ personId: string }>();
  const [data, setData] = useState<BoardData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [view, setView] = useState<View>({ kind: "board" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [watching, setWatching] = useState<string | null>(null); // door I just sent

  const load = useCallback(async () => {
    const res = await fetch(`/api/people/${personId}`);
    if (res.status === 404) return setNotFound(true);
    const next: BoardData = await res.json();
    setData(next);
    return next;
  }, [personId]);

  useEffect(() => {
    const first = setTimeout(load, 0);
    return () => clearTimeout(first);
  }, [load]);

  // Refresh in the background while any door I sent or received is still painting.
  const painting =
    data?.doors.some((d) => d.state === "rendering") || data?.sent.some((d) => d.status === "rendering");
  useEffect(() => {
    if (!painting) return;
    const timer = setInterval(load, 4000);
    return () => clearInterval(timer);
  }, [painting, load]);

  function close() {
    setView({ kind: "board" });
    setError("");
  }

  async function run(action: () => Promise<void>) {
    setSubmitting(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError((e as Error).message);
    }
    setSubmitting(false);
  }

  if (notFound) {
    return <p className="p-10 text-center">This calendar link doesn&apos;t exist.</p>;
  }
  if (!data) {
    return <p className="font-pixel p-10 text-center text-xs text-gold">LOADING...</p>;
  }

  const { calendar, me, partner, doors, sent } = data;
  const openDoor = view.kind === "door" ? doors.find((d) => d.id === view.id) : undefined;
  const watched = sent.find((d) => d.id === watching);
  const sentDoor = view.kind === "sent" ? sent.find((d) => d.id === view.id) : undefined;

  return (
    <main className="mx-auto w-full max-w-[480px]">
      <PaintingBanner
        partnerName={partner.name}
        painting={sent.filter((d) => d.status === "rendering").length}
        ready={watched?.status === "ready"}
        onView={() => {
          setView({ kind: "sent", id: watching! });
          setWatching(null);
        }}
        onDismiss={() => setWatching(null)}
      />
      <Board
        title={calendar.title}
        daysLeft={calendar.daysLeft}
        bigEventOpen={calendar.bigEventOpen}
        me={me}
        partner={partner}
        doors={doors}
        onOpenDoor={(id) => {
          const door = doors.find((d) => d.id === id);
          if (door?.state === "open") setView({ kind: "door", id });
          else if (door?.state === "locked" || door?.state === "next") setView({ kind: "checkin" });
        }}
        onAddMemory={() => setView({ kind: "add" })}
        onOpenBigEvent={() => setView({ kind: "bigEvent" })}
      />

      {!me.goal && (
        <GoalSheet
          submitting={submitting}
          error={error}
          onSubmit={(goal) =>
            run(async () => {
              await send(`/api/people/${personId}`, "PATCH", { goal });
              await load();
            })
          }
        />
      )}

      {view.kind === "checkin" && me.goal && (
        <CheckInSheet
          goal={me.goal}
          doorNumber={me.doorsOpened + 1}
          fromName={partner.name}
          doorsOpened={me.doorsOpened}
          doorsWaiting={doors.length - me.doorsOpened}
          submitting={submitting}
          error={error}
          onClose={close}
          onSubmit={(note) =>
            run(async () => {
              const { openedDoorId } = await send("/api/checkins", "POST", { personId, note });
              const next = await load();
              const opened = next?.doors.find((d) => d.id === openedDoorId);
              setView(opened ? { kind: "unlocked", id: opened.id } : { kind: "board" });
            })
          }
        />
      )}

      {view.kind === "unlocked" && (
        <UnlockFlash
          onDone={() => {
            const opened = doors.find((d) => d.id === view.id);
            setView(opened?.state === "open" ? { kind: "door", id: view.id } : { kind: "board" });
          }}
        />
      )}

      {openDoor && (
        <DoorView
          imageUrl={openDoor.imageUrl}
          videoUrl={openDoor.videoUrl}
          line={openDoor.line ?? ""}
          fromName={openDoor.fromName ?? partner.name}
          sentAt={openDoor.sentAt}
          onClose={close}
        />
      )}

      {view.kind === "add" && (
        <AddDoorForm
          partnerName={partner.name}
          onCancel={close}
          onSubmit={({ line, photo }) =>
            setView({ kind: "confirm", line, photo, previewUrl: URL.createObjectURL(photo) })
          }
        />
      )}

      {view.kind === "confirm" && (
        <ConfirmSendSheet
          line={view.line}
          photoPreviewUrl={view.previewUrl}
          submitting={submitting}
          error={error}
          onCancel={close}
          onConfirm={() =>
            run(async () => {
              const form = new FormData();
              form.append("personId", personId);
              form.append("line", view.line);
              form.append("photo", await resizePhoto(view.photo), "photo.jpg");
              const res = await fetch("/api/doors", { method: "POST", body: form });
              const body = await res.json();
              if (!res.ok) throw new Error(body.error ?? "Upload failed");
              setWatching(body.doorId);
              setView({ kind: "board" });
              await load();
            })
          }
        />
      )}

      {sentDoor && (
        <Sheet onClose={close}>
          <div className="flex flex-col gap-4">
            <h2 className="font-pixel text-center text-sm text-gold">SENT TO {partner.name.toUpperCase()}!</h2>
            {sentDoor.videoUrl ? (
              <video src={sentDoor.videoUrl} autoPlay muted loop playsInline className="pixelated w-full" />
            ) : (
              <img src={sentDoor.imageUrl} alt={sentDoor.line} className="pixelated w-full" />
            )}
            <p className="italic">&ldquo;{sentDoor.line}&rdquo;</p>
            <p className="text-sm text-cream/70">
              It&apos;s behind a door until {partner.name} checks in on their goal.
            </p>
            <Button onClick={close}>Back to the calendar</Button>
          </div>
        </Sheet>
      )}

      {view.kind === "bigEvent" && (
        <BigEventView
          title={calendar.title}
          open={calendar.bigEventOpen}
          daysLeft={calendar.daysLeft}
          people={[
            { name: me.name, doorsOpened: me.doorsOpened },
            { name: partner.name, doorsOpened: Math.min(partner.checkins, 99) },
          ]}
          onClose={close}
        />
      )}
    </main>
  );
}
