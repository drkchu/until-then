"use client";

import { useState } from "react";
import Button from "./Button";
import Sheet from "./Sheet";

type Props = { onSubmit: (goal: string) => void; submitting?: boolean; error?: string };

export default function GoalSheet({ onSubmit, submitting, error }: Props) {
  const [goal, setGoal] = useState("");
  return (
    <Sheet>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(goal.trim());
        }}
        className="flex flex-col gap-3"
      >
        <h2 className="font-pixel text-sm">YOUR GOAL</h2>
        <p className="text-sm text-cream/70">Each check-in on your goal opens your next door.</p>
        <input
          required
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="Hit the gym every day"
          className="border-2 border-cream bg-transparent p-3"
        />
        {error && <p className="text-sm text-cranberry">{error}</p>}
        <Button disabled={submitting}>{submitting ? "Saving..." : "Set my goal"}</Button>
      </form>
    </Sheet>
  );
}
