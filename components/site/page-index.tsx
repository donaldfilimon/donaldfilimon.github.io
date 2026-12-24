"use client";

import { useMemo, useRef, useState } from "react";

import { practice, projects, services } from "@/content/site";
import {
  buildPageIndex,
  PAGE_INDEX_DIMENSION,
  searchPageIndex,
  SUGGESTED_QUERIES,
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

export function PageIndex() {
  const records = useMemo(() => buildRecords(), []);
  const index = useMemo(() => buildPageIndex(records), [records]);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchPageIndex(index, query), [index, query]);
  const topScore = results[0]?.score ?? 1;

  return (
    <div className="index-grid">
      <div className="index-query">
        <label htmlFor="index-query" className="eyebrow">Query this page</label>
        <div className="query-shell">
          <span aria-hidden="true" className="query-caret">›</span>
          <input
            ref={inputRef}
            id="index-query"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(event) => {
              if (results.length === 0) return;
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActiveIndex((value) => (value + 1) % results.length);
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActiveIndex((value) => (value - 1 + results.length) % results.length);
              } else if (event.key === "Enter") {
                event.preventDefault();
                const target = results[Math.min(activeIndex, results.length - 1)]?.doc.target;
                if (target) window.location.hash = target;
              }
            }}
            placeholder="vector memory"
            autoComplete="off"
            spellCheck={false}
            aria-controls="index-results"
            aria-describedby="index-summary"
          />
          {query ? (
            <button
              type="button"
              className="query-clear"
              onClick={() => {
                setQuery("");
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
            >
              clear
            </button>
          ) : null}
        </div>
        <ul className="query-suggestions" aria-label="Suggested queries">
          {SUGGESTED_QUERIES.map((suggestion) => (
            <li key={suggestion}>
              <button
                type="button"
                onClick={() => {
                  setQuery(suggestion);
                  setActiveIndex(0);
                  inputRef.current?.focus();
                }}
              >
                {suggestion}
              </button>
            </li>
          ))}
        </ul>
        <div id="index-summary" className="index-summary">
          <p>
            {records.length} records · {PAGE_INDEX_DIMENSION}-dimension hashed word and
            trigram vectors · cosine ranking · runs locally in this tab
          </p>
          <p className="index-note">
            Lexical, not semantic: it matches shared words and fragments. A toy index for
            this page, not WDBX. No request leaves your browser.
          </p>
        </div>
      </div>

      <div className="index-results-wrap">
        <div className="index-results-head">
          <span className="eyebrow">Results</span>
          <span className="index-count" aria-live="polite">
            {query.trim() ? `${results.length} of ${records.length}` : "cosine"}
          </span>
        </div>
        <ol id="index-results" className="index-results" aria-live="polite">
          {!query.trim() ? (
            <li className="index-empty">
              Type a few words, or pick a suggestion. Results rank every system, service,
              and principle on this page.
            </li>
          ) : null}
          {query.trim() && results.length === 0 ? (
            <li className="index-empty">
              No record shares enough words with that query yet.
            </li>
          ) : null}
          {results.map((result, order) => (
            <li key={`${result.doc.kind}-${result.doc.title}`}>
              <a
                href={result.doc.target}
                className={order === activeIndex ? "index-hit index-hit-active" : "index-hit"}
                onMouseEnter={() => setActiveIndex(order)}
                onFocus={() => setActiveIndex(order)}
              >
                <span className="index-kind">{result.doc.kind}</span>
                <span className="index-title" translate="no">{result.doc.title}</span>
                <span className="index-bar" aria-hidden="true">
                  <span style={{ width: `${Math.round((result.score / topScore) * 100)}%` }} />
                </span>
                <span className="index-score" aria-hidden="true">
                  {Math.round(result.score * 100)}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
