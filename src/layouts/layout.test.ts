import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const layout = readFileSync(new URL("./Layout.astro", import.meta.url), "utf8");

it("loads no resource over the page's own protocol, which can be plain HTTP", () => {
  expect(layout.match(/\b(?:src|href)="\/\/[^"]*"/g)).toBeNull();
});
