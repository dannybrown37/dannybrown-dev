import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const SRC = join(import.meta.dirname, "..");
const pages = readdirSync(SRC, { recursive: true, encoding: "utf8" }).filter(
  (file) => file.endsWith(".astro"),
);

// The accent and muted tokens clear WCAG AA (4.5:1) on paper with little to
// spare, so an opacity modifier like text-accent/80 drops them below it.
it.each(pages)("%s keeps text colors at full strength", (file: string) => {
  const source = readFileSync(join(SRC, file), "utf8");
  expect(source.match(/\btext-(ink|muted|accent)(-dk)?\/\d+/g) ?? []).toEqual(
    [],
  );
});
