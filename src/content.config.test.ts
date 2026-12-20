import { describe, expect, it, vi } from "vitest";

vi.mock("astro:content", async () => ({
  defineCollection: (collection: unknown) => collection,
  z: (await import("astro/zod")).z,
}));
const { collections } = await import("./content.config");

type Parsed = {
  success: boolean;
  data?: Record<string, unknown>;
  error?: { issues: { path: PropertyKey[] }[] };
};
const parse = (data: unknown): Parsed =>
  (
    collections.blog.schema as unknown as { safeParse(d: unknown): Parsed }
  ).safeParse(data);

const post = { title: "T", description: "D", pubDate: "2026-08-01" };

describe("blog schema", () => {
  it("reads dates as UTC days and defaults tags to none", () => {
    expect(parse({ ...post, updatedDate: "2026-08-02" }).data).toEqual({
      title: "T",
      description: "D",
      pubDate: new Date("2026-08-01T00:00:00Z"),
      updatedDate: new Date("2026-08-02T00:00:00Z"),
      tags: [],
    });
  });

  it.each([
    ["title", { ...post, title: undefined }],
    ["description", { ...post, description: undefined }],
    ["pubDate", { ...post, pubDate: "someday" }],
    ["updatedDate", { ...post, updatedDate: "later" }],
    ["tags", { ...post, tags: "aws" }],
  ])("rejects a bad %s", (field: string, data: unknown) => {
    const result = parse(data);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path[0]).toBe(field);
  });
});
