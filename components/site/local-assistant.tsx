"use client";

import { useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import type { ChatTransport, UIMessage, UIMessageChunk } from "ai";

import { practice, projects, services } from "@/content/site";
import {
  buildPageIndex,
  searchPageIndex,
  SUGGESTED_QUERIES,
  type PageIndex,
  type PageIndexRecord,
} from "@/lib/page-index";

function buildRecords(): PageIndexRecord[] {
  return [
    ...projects
      .filter((project) => project.featured)
      .map((project) => ({
        kind: "System" as const,
        title: project.name,
        text: `${project.name}. ${project.summary} ${project.stack}`,
        target: `#${project.id}`,
      })),
    ...services.map((service) => ({
      kind: "Service" as const,
      title: service.title,
      text: `${service.title}. ${service.summary} ${service.outputs.join(". ")}`,
      target: "#services",
    })),
    ...practice.map((item) => ({
      kind: "Principle" as const,
      title: item.title,
      text: `${item.title}. ${item.body}`,
      target: "#practice",
    })),
  ];
}

class LocalPageTransport implements ChatTransport<UIMessage> {
  private readonly records: PageIndexRecord[];
  private readonly index: PageIndex;

  constructor(records: PageIndexRecord[]) {
    this.records = records;
    this.index = buildPageIndex(records);
  }

  async sendMessages({
    messages,
  }: Parameters<ChatTransport<UIMessage>["sendMessages"]>[0]) {
    const lastUser = [...messages].reverse().find((message) => message.role === "user");
    const text =
      lastUser?.parts
        .filter((part): part is { type: "text"; text: string } => part.type === "text")
        .map((part) => part.text)
        .join(" ")
        .trim() ?? "";
    const results = searchPageIndex(this.index, text);
    const answer =
      results.length === 0
        ? `I could not find a close match for “${text}” in this page's local index. Try one of the suggested queries, or inspect the featured systems above. Everything is matched locally — no request leaves this tab.`
        : `Local index · ${results.length} match${results.length === 1 ? "" : "es"} for “${text}”:\n\n${results
            .slice(0, 4)
            .map(
              (result, indexNumber) =>
                `${indexNumber + 1}. ${result.doc.kind}: ${result.doc.title} (${Math.round(result.score * 100)}%) — ${result.doc.text.replace(/^[^.]+\\.\\s*/, "").slice(0, 180)}`,
            )
            .join("\n")}\n\nOpen a result below or use the catalogue index beside this panel. Ranked locally with hashed word and trigram vectors; this is a lexical guide, not a language model.`;

    const id = `local-${Date.now()}`;
    const pieces = answer.split(/(\s+)/).filter(Boolean);
    return new ReadableStream<UIMessageChunk>({
      async start(controller) {
        controller.enqueue({ type: "text-start", id });
        for (const piece of pieces) {
          controller.enqueue({ type: "text-delta", id, delta: piece });
          await new Promise((resolve) => setTimeout(resolve, 14));
        }
        controller.enqueue({ type: "text-end", id });
        controller.close();
      },
    });
  }

  async reconnectToStream() {
    return null;
  }
}

function messageText(message: UIMessage) {
  return message.parts
    .filter((part): part is { type: "text"; text: string } => part.type === "text")
    .map((part) => part.text)
    .join("");
}

export function LocalAssistant() {
  const records = useMemo(() => buildRecords(), []);
  const transport = useMemo(() => new LocalPageTransport(records), [records]);
  const { messages, sendMessage, status, error } = useChat({ transport });
  const [input, setInput] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const busy = status === "submitted" || status === "streaming";

  function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setInput("");
    void sendMessage({ text: trimmed });
  }

  return (
    <div className="assistant-panel" aria-labelledby="assistant-title">
      <div className="assistant-head">
        <div>
          <p className="eyebrow">Local assistant · Vercel AI SDK UI</p>
          <h3 id="assistant-title">Ask this page</h3>
        </div>
        <span className="assistant-badge">offline transport</span>
      </div>
      <p className="assistant-copy">
        A chat UI built with the Vercel AI SDK&apos;s <code>useChat</code> hook and a
        custom local transport. Responses stream from the page index in your browser —
        there is no API route, no key, and no network request.
      </p>

      <div className="assistant-messages" ref={listRef} aria-live="polite">
        {messages.length === 0 ? (
          <p className="assistant-empty">
            Try “which system handles provenance?” or “what does hardening include?”
          </p>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`assistant-message assistant-message-${message.role}`}
            >
              <span className="assistant-role">
                {message.role === "user" ? "You" : "Local index"}
              </span>
              <p>{messageText(message)}</p>
            </div>
          ))
        )}
      </div>

      <div className="assistant-suggestions" aria-label="Suggested questions">
        {SUGGESTED_QUERIES.slice(0, 4).map((query) => (
          <button key={query} type="button" onClick={() => ask(query)} disabled={busy}>
            {query}
          </button>
        ))}
      </div>

      <form
        className="assistant-form"
        onSubmit={(event) => {
          event.preventDefault();
          ask(input);
        }}
      >
        <label htmlFor="assistant-input" className="sr-only">
          Ask a question about this page
        </label>
        <input
          id="assistant-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about systems, services, or practice…"
          autoComplete="off"
          disabled={busy}
        />
        <button type="submit" disabled={busy || !input.trim()}>
          {busy ? "Ranking…" : "Send"}
        </button>
      </form>
      {error ? (
        <p className="assistant-error" role="alert">
          The local assistant hit an error. The index above still works.
        </p>
      ) : null}
    </div>
  );
}
