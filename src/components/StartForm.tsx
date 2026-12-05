"use client";

import { useState } from "react";
import Button from "./Button";

export type StartValues = { myName: string; theirName: string; meetDate: string; title: string; goal: string };

type Props = { onSubmit: (values: StartValues) => void; submitting?: boolean; error?: string };

const field = "border-2 border-cream bg-transparent p-3";

export default function StartForm({ onSubmit, submitting, error }: Props) {
  const [v, setV] = useState<StartValues>({ myName: "", theirName: "", meetDate: "", title: "", goal: "" });
  const set = (key: keyof StartValues) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV({ ...v, [key]: e.target.value });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(v);
      }}
      className="flex flex-col gap-3"
    >
      <h1 className="font-pixel text-center text-xl leading-relaxed text-gold">UNTIL THEN</h1>
      <p className="text-center text-cream/70">An advent calendar for two friends: hit your goals, open each other&apos;s doors.</p>
      <input required placeholder="Your name" value={v.myName} onChange={set("myName")} className={field} />
      <input required placeholder="Their name" value={v.theirName} onChange={set("theirName")} className={field} />
      <label className="flex flex-col gap-1 text-sm text-cream/70">
        The day you meet up
        <input required type="date" value={v.meetDate} onChange={set("meetDate")} className={`${field} text-cream`} />
      </label>
      <input required placeholder="What for? (our ski trip)" value={v.title} onChange={set("title")} className={field} />
      <input required placeholder="Your goal until then" value={v.goal} onChange={set("goal")} className={field} />
      {error && <p className="text-sm text-crimson">{error}</p>}
      <Button disabled={submitting}>{submitting ? "Creating..." : "Start our calendar"}</Button>
    </form>
  );
}
