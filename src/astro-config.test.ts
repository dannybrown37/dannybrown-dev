import type { AstroUserConfig } from "astro";
import type { Element, Root } from "hast";
import { describe, expect, it, vi } from "vitest";

vi.mock("@astrojs/sitemap", () => ({
  default: (options: unknown) => ({ name: "sitemap", options }),
}));
const { default: config } = (await import("../astro.config.mjs")) as {
  default: AstroUserConfig;
};

describe("sitemap", () => {
  const { options } = config.integrations![0] as unknown as {
    options: { filter(page: string): boolean };
  };

  it.each([
    ["https://dannybrown.dev/", true],
    ["https://dannybrown.dev/blog/a-post/", true],
    ["https://dannybrown.dev/og/blog/a-post.png", false],
    ["https://dannybrown.dev/about/", false],
  ])("%s listed: %s", (page: string, listed: boolean) => {
    expect(options.filter(page)).toBe(listed);
  });
});

describe("links in posts", () => {
  type Transform = (tree: Root) => void;
  const [plugin, options] = (
    config.markdown!.rehypePlugins as unknown as [
      [(options: unknown) => Transform, unknown],
    ]
  )[0];

  const rendered = (properties: Element["properties"]): Element => {
    const link: Element = {
      type: "element",
      tagName: "a",
      properties,
      children: [{ type: "text", value: "there" }],
    };
    plugin(options)({ type: "root", children: [link] });
    return link;
  };

  it("open elsewhere in a new tab, and say so to screen readers", () => {
    const link = rendered({ href: "https://example.com/" });
    expect(link.properties).toMatchObject({
      target: "_blank",
      rel: ["noopener", "noreferrer"],
    });
    expect(JSON.stringify(link.children)).toContain("(opens in new tab)");
  });

  it.each([
    [{ href: "https://dannybrown.dev/blog" }],
    [{ href: "/projects" }],
    [{ href: "#main" }],
    [{ id: "anchor" }],
  ])("stay in this tab for %j", (properties: Element["properties"]) => {
    const link = rendered({ ...properties });
    expect(link.properties).toEqual(properties);
    expect(link.children).toHaveLength(1);
  });
});
