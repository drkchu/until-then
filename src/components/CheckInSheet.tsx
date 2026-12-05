"use client";

import { useState } from "react";
import Button from "./Button";
import Sheet from "./Sheet";

type Props = {
  goal: string;
  doorsOpened: number;
  doorsWaiting: number;
  checkedInToday: boolean;
  onSubmit: (note: string) => void;
  onClose: () => void;
  submitting?: boolean;
  error?: string;
};

export default function CheckInSheet(props: Props) {
  const { goal, doorsOpened, doorsWaiting, checkedInToday, onSubmit, onClose, submitting, error } = props;
  const [note, setNote] = useState("");
  return (
    <Sheet onClose={onClose}>
      <div className="flex flex-col gap-3">
        <h2 className="font-pixel text-sm">YOUR GOAL</h2>
        <p className="text-lg">{goal}</p>
        <p className="text-sm text-cream/70">
          {doorsOpened} opened · {doorsWaiting} waiting
        </p>
        {checkedInToday ? (
          <>
            <p>You&apos;ve checked in today. Your next door opens with tomorrow&apos;s check-in.</p>
            <Button onClick={onClose}>OK</Button>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit(note.trim());
            }}
            className="flex flex-col gap-3"
          >
            <input
              required
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What did you do today?"
              className="border-2 border-cream bg-transparent p-3"
            />
            {error && <p className="text-sm text-cranberry">{error}</p>}
            <Button disabled={submitting}>{submitting ? "Checking in..." : "Check in and open"}</Button>
          </form>
        )}
      </div>
    </Sheet>
  );
}
