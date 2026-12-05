"use client";

import { useState } from "react";
import Button from "./Button";
import Card, { ProgressBar } from "./Card";
import { Padlock } from "./PixelIcons";
import Sheet from "./Sheet";

type Props = {
  goal: string;
  doorNumber: number;
  fromName: string;
  doorsOpened: number;
  doorsWaiting: number;
  onSubmit: (note: string) => void;
  onClose: () => void;
  submitting?: boolean;
  error?: string;
};

export default function CheckInSheet(props: Props) {
  const { goal, doorNumber, fromName, doorsOpened, doorsWaiting, onSubmit, onClose, submitting, error } = props;
  const [note, setNote] = useState("");
  return (
    <Sheet onClose={onClose}>
      <div className="flex flex-col gap-3">
        <Card className="flex gap-3">
          <Padlock className="h-10 w-10 shrink-0" />
          <div className="flex flex-1 flex-col gap-1">
            <p className="font-pixel text-[10px]">DOOR {String(doorNumber).padStart(2, "0")} • LOCKED</p>
            <p className="text-sm font-semibold">GOAL: {goal}</p>
            <ProgressBar
              value={doorsOpened}
              max={doorsOpened + doorsWaiting}
              label={`${doorsOpened}/${doorsOpened + doorsWaiting} DOORS`}
            />
          </div>
        </Card>
        <Card className="flex items-center gap-3">
          <span className="font-pixel text-xl text-crimson">?</span>
          <p className="font-pixel text-[9px] leading-relaxed">SECRET GIFT FROM {fromName.toUpperCase()}</p>
        </Card>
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
          {error && <p className="text-sm text-crimson">{error}</p>}
          <Button disabled={submitting}>{submitting ? "Checking in..." : "Check in and open"}</Button>
        </form>
      </div>
    </Sheet>
  );
}
