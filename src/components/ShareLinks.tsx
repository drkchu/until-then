"use client";

import { useState } from "react";

function LinkRow({ label, link }: { label: string; link: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm text-cream/70">{label}</p>
      <div className="flex gap-2">
        <input readOnly value={link} className="min-w-0 flex-1 border-2 border-cream bg-transparent p-2 text-sm" />
        <button
          onClick={() => {
            navigator.clipboard.writeText(link);
            setCopied(true);
          }}
          className="border-2 border-black bg-cranberry px-3 hard-shadow"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

export default function ShareLinks({ myLink, theirLink }: { myLink: string; theirLink: string }) {
  return (
    <div className="flex flex-col gap-4">
      <LinkRow label="Send this to them" link={theirLink} />
      <LinkRow label="Your link (keep it)" link={myLink} />
      <a href={myLink} className="border-2 border-black bg-cranberry py-3 text-center font-semibold hard-shadow">
        Open our calendar
      </a>
    </div>
  );
}
