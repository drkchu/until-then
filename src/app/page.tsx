"use client";

import { useState } from "react";
import ShareLinks from "@/components/ShareLinks";
import StartForm, { StartValues } from "@/components/StartForm";

export default function StartPage() {
  const [links, setLinks] = useState<{ myLink: string; theirLink: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function start(v: StartValues) {
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/calendars", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: v.title,
        meetDate: v.meetDate,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        me: { name: v.myName, goal: v.goal },
        them: { name: v.theirName },
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) return setError(data.error);
    setLinks(data);
  }

  return (
    <main className="mx-auto w-full max-w-[480px] p-4 pt-10">
      {links ? (
        <div className="flex flex-col gap-6">
          <h1 className="font-pixel text-center text-lg leading-relaxed text-gold">YOUR CALENDAR IS READY</h1>
          <ShareLinks myLink={links.myLink} theirLink={links.theirLink} />
        </div>
      ) : (
        <StartForm onSubmit={start} submitting={submitting} error={error} />
      )}
    </main>
  );
}
