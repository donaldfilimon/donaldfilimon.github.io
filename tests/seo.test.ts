import { expect, test } from "bun:test";

import { site } from "../content/site";
import { buildStructuredData } from "../lib/structured-data";

test("structured data exposes a connected Person, ProfilePage, and WebSite graph", () => {
  const data = buildStructuredData() as {
    "@context": string;
    "@graph": Array<Record<string, unknown>>;
  };
  expect(data["@context"]).toBe("https://schema.org");

  const types = data["@graph"].map((node) => node["@type"]);
  expect(types).toEqual(["WebSite", "ProfilePage", "Person", "ItemList"]);

  const person = data["@graph"].find((node) => node["@type"] === "Person")!;
  const profile = data["@graph"].find((node) => node["@type"] === "ProfilePage")!;
  const systems = data["@graph"].find((node) => node["@type"] === "ItemList")!;

  expect(person["@id"]).toBe(`${site.url}#person`);
  expect(profile["mainEntity"]).toEqual({ "@id": person["@id"] });
  expect(person["sameAs"]).toContain(site.quesar);
  expect(Array.isArray(person["hasOfferCatalog"])).toBe(false);
  expect(
    (person["hasOfferCatalog"] as { itemListElement: unknown[] }).itemListElement,
  ).toHaveLength(3);
  expect(systems["numberOfItems"]).toBe(8);
  expect((systems["itemListElement"] as unknown[]).length).toBe(8);
});
