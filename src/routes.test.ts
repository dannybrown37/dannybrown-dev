// Not beside the routes: Astro would publish a test inside src/pages as a page.
import type { APIContext } from "astro";
import { describe, expect, it, vi } from "vitest";

const posts = [
  {
    id: "2026-01-02-older",
    data: {
      title: "Older & <wiser>",
      description: "First",
      pubDate: new Date("2026-01-02"),
      tags: ["aws", "cli"],
    },
  },
  {
    id: "2026-08-01-v1.2-notes",
    data: {
      title: "Newer",
      description: "Second",
      pubDate: new Date("2026-08-01"),
      tags: [],
    },
  },
];
vi.mock("astro:content", () => ({ getCollection: async () => [...posts] }));

const rss = await import("./pages/rss.xml");
const og = await import("./pages/og/[...route]");

describe("/rss.xml", () => {
  const feed = async (): Promise<string> => {
    const context = { site: new URL("https://example.com") } as APIContext;
    return (await rss.GET(context)).text();
  };
  const all = (xml: string, tag: string): string[] =>
    [...xml.matchAll(new RegExp(`<${tag}[^>]*>(.*?)</${tag}>`, "g"))].map(
      (m) => m[1],
    );

  it("lists posts newest first, linked to their pages", async () => {
    const xml = await feed();
    const items = xml.split("<item>").slice(1);
    expect(items.map((item) => all(item, "link")[0])).toEqual([
      "https://example.com/blog/2026-08-01-v1.2-notes/",
      "https://example.com/blog/2026-01-02-older/",
    ]);
    expect(all(items[1], "pubDate")).toEqual(["Fri, 02 Jan 2026 00:00:00 GMT"]);
    expect(all(items[1], "category")).toEqual(["aws", "cli"]);
  });

  it("escapes markup in a title", async () => {
    expect(all(await feed(), "title")).toContain("Older &amp; &lt;wiser&gt;");
  });
});

describe("/og", () => {
  type Path = { params: { route: string }; props: Record<string, unknown> };
  const paths = async (): Promise<Path[]> =>
    (await og.getStaticPaths({
      routePattern: "/og/[...route]",
    } as never)) as unknown as Path[];

  it("has a card for the site and each post, dots in the id included", async () => {
    expect((await paths()).map((p) => p.params.route).sort()).toEqual([
      "blog/2026-01-02-older.png",
      "blog/2026-08-01-v1.2-notes.png",
      "site.png",
    ]);
  });

  it("draws a 1200x630 PNG, different for each page", async () => {
    const cards = await Promise.all(
      (await paths()).map(async (path) => {
        const response = await og.GET(path as unknown as APIContext);
        return Buffer.from(await response.arrayBuffer());
      }),
    );
    for (const png of cards) {
      expect(png.subarray(1, 4).toString()).toBe("PNG");
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    }
    expect(new Set(cards.map((png) => png.toString("base64"))).size).toBe(3);
  }, 30_000);
});
