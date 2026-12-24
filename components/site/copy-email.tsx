"use client";

import { useState } from "react";

import { site } from "@/content/site";

export function CopyEmail() {
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setStatus("Email copied");
    } catch {
      setStatus(`Copy unavailable — ${site.email}`);
    }
  }

  return (
    <div className="copy-email">
      <a href={`mailto:${site.email}`} className="email-link">{site.email}</a>
      <button type="button" onClick={() => void copy()} aria-label={`Copy ${site.email}`}>
        Copy
      </button>
      <span role="status" aria-live="polite" className="copy-status">{status}</span>
    </div>
  );
}
