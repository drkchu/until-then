"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type Door = { status: "rendering" | "ready" | "failed"; line: string; imageUrl: string | null; videoUrl: string | null };

async function resizePhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b!), "image/jpeg", 0.85));
}

export default function SendMemory() {
  const { personId } = useParams<{ personId: string }>();
  const [day, setDay] = useState("");
  const [line, setLine] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [doorId, setDoorId] = useState<string | null>(null);
  const [door, setDoor] = useState<Door | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!doorId) return;
    let stop = false;
    async function poll() {
      const res = await fetch(`/api/doors/${doorId}`);
      const data: Door = await res.json();
      if (stop) return;
      setDoor(data);
      if (data.status === "rendering") setTimeout(poll, 3000);
    }
    poll();
    return () => {
      stop = true;
    };
  }, [doorId]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!photo) return;
    setSending(true);
    setError("");
    const form = new FormData();
    form.append("personId", personId);
    form.append("day", day);
    form.append("line", line);
    form.append("photo", await resizePhoto(photo), "photo.jpg");
    const res = await fetch("/api/doors", { method: "POST", body: form });
    const data = await res.json();
    setSending(false);
    if (!res.ok) return setError(data.error);
    setDoorId(data.doorId);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-4">
      <h1 className="text-xl font-bold">Send a memory</h1>

      {!doorId && (
        <form onSubmit={send} className="flex flex-col gap-3">
          <input type="date" required value={day} onChange={(e) => setDay(e.target.value)} className="border p-2" />
          <input
            required
            maxLength={120}
            placeholder="Dancing on the beach again, just us"
            value={line}
            onChange={(e) => setLine(e.target.value)}
            className="border p-2"
          />
          <input type="file" accept="image/*" required onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
          <button disabled={sending} className="bg-black p-2 text-white disabled:opacity-50">
            {sending ? "Sending..." : "Send"}
          </button>
          {error && <p className="text-red-600">{error}</p>}
        </form>
      )}

      {door?.status === "rendering" && <p>Painting your memory...</p>}
      {door?.status === "failed" && <p>Something went wrong painting this one.</p>}
      {door?.status === "ready" && (
        <figure className="flex flex-col gap-2">
          {door.videoUrl ? (
            <video src={door.videoUrl} autoPlay muted loop playsInline className="w-full" />
          ) : (
            <img src={door.imageUrl!} alt={door.line} className="w-full [image-rendering:pixelated]" />
          )}
          <figcaption>{door.line}</figcaption>
        </figure>
      )}
    </main>
  );
}
