import { expect, test } from "bun:test";

import { practice, projects, services } from "../content/site";
import {
  buildPageIndex,
  PAGE_INDEX_DIMENSION,
  searchPageIndex,
  SUGGESTED_QUERIES,
  type PageIndexRecord,
} from "../lib/page-index";

const records: PageIndexRecord[] = [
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

test("page index covers systems, services, and principles", () => {
  expect(records).toHaveLength(14);
  expect(new Set(records.map((record) => record.kind))).toEqual(
    new Set(["System", "Service", "Principle"]),
  );
  expect(PAGE_INDEX_DIMENSION).toBe(1024);
  expect(SUGGESTED_QUERIES).toContain("vector memory");
});

test("local index ranks the expected records and is deterministic", () => {
  const index = buildPageIndex(records);
  const first = searchPageIndex(index, "provenance");
  const second = searchPageIndex(index, "provenance");
  expect(second).toEqual(first);
  expect(first[0]?.doc.title).toBe("WDBX");

  expect(searchPageIndex(index, "native macOS editor")[0]?.doc.title).toBe("String");
  expect(searchPageIndex(index, "agent orchestration").map((result) => result.doc.title)).toContain("Abbey");
  expect(searchPageIndex(index, "GPU simulation")[0]?.doc.title).toBe(
    "Cell-State Adaptive Problem Solver",
  );
  expect(searchPageIndex(index, "hardening and validation")[0]?.doc.target).toBe("#services");
  expect(searchPageIndex(index, "   ")).toEqual([]);
  expect(searchPageIndex(index, "zzzz-nonexistent-term")).toEqual([]);
});

test("query scores stay normalized and results respect the limit", () => {
  const index = buildPageIndex(records);
  const results = searchPageIndex(index, "rust memory tools", 3);
  expect(results.length).toBeLessThanOrEqual(3);
  for (const result of results) {
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(1);
  }
});
