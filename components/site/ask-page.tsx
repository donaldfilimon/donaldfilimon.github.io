"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const LocalAssistant = dynamic(
  () => import("./local-assistant").then((module) => module.LocalAssistant),
  {
    ssr: false,
    loading: () => <p className="assistant-loading">Loading the local assistant…</p>,
  },
);

export function AskPage() {
  const [open, setOpen] = useState(false);

  if (open) return <LocalAssistant />;

  return (
    <div className="assistant-launch">
      <button type="button" onClick={() => setOpen(true)}>
        <span>Open local assistant</span>
        <span className="assistant-launch-meta">Vercel AI SDK UI · offline transport · loads on demand</span>
      </button>
    </div>
  );
}
