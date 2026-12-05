"use client";

import { useState } from "react";
import Button from "./Button";
import Sheet from "./Sheet";

type Props = {
  partnerName: string;
  onSubmit: (door: { line: string; photo: File }) => void;
  onCancel: () => void;
};

export default function AddDoorForm({ partnerName, onSubmit, onCancel }: Props) {
  const [line, setLine] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  return (
    <Sheet onClose={onCancel}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (photo) onSubmit({ line: line.trim(), photo });
        }}
        className="flex flex-col gap-3"
      >
        <h2 className="font-pixel text-sm leading-relaxed">A MEMORY FOR {partnerName.toUpperCase()}</h2>
        <p className="text-sm text-cream/70">A photo and one line. We&apos;ll paint it as an 8-bit scene.</p>
        <label className="border-2 border-dashed border-cream/60 p-4 text-center text-sm">
          {photo ? photo.name : "Choose a photo"}
          <input type="file" accept="image/*" required className="sr-only" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
        </label>
        <input
          required
          maxLength={120}
          value={line}
          onChange={(e) => setLine(e.target.value)}
          placeholder="Hot chocolate by the tree, like last year"
          className="border-2 border-cream bg-transparent p-3"
        />
        <Button disabled={!photo}>Next</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </form>
    </Sheet>
  );
}
