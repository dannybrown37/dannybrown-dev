import { describe, expect, it } from "vitest";
import { bedRepos, unlistedRepos } from "./garden-repos";

const bed = (title: string): string =>
  `<g class="bed" data-plants="pumpkin #5b8f3c" opacity="0"><title>${title}</title></g>`;

describe("bedRepos", () => {
  it.each([
    ["no beds", "<svg><title>Sundial</title></svg>", []],
    ["one bed", bed("dotfiles\n7 sessions\n+1/-0 lines"), ["dotfiles"]],
    [
      "several beds, in order",
      bed("tarn\n3 sessions") + bed("gtd\n1 session"),
      ["tarn", "gtd"],
    ],
    ["a path-shaped repo", bed("/tmp/cl/chief\n1 session"), ["/tmp/cl/chief"]],
    ["an escaped name", bed("a&amp;b\n1 session"), ["a&b"]],
    [
      "a non-bed title",
      '<g class="flower"><title>notion-books: 9 calls</title></g>',
      [],
    ],
  ])("%s", (_label: string, svg: string, expected: string[]) => {
    expect(bedRepos(svg)).toEqual(expected);
  });
});

describe("unlistedRepos", () => {
  const publicRepos = ["dotfiles", "ccgarden", "dannybrown-dev"];

  it.each([
    ["all public", ["dotfiles", "ccgarden"], []],
    ["a private repo", ["dotfiles", "tarn"], ["tarn"]],
    ["another owner's repo", ["maad-goat-site"], ["maad-goat-site"]],
    ["a bare directory", ["projects", "holidaze"], ["projects", "holidaze"]],
    ["a path", ["/tmp/cl/chief"], ["/tmp/cl/chief"]],
    ["case differs from GitHub", ["DotFiles"], ["DotFiles"]],
    ["duplicates", ["tarn", "tarn"], ["tarn"]],
  ])("%s", (_label: string, repos: string[], expected: string[]) => {
    expect(unlistedRepos(repos, publicRepos)).toEqual(expected);
  });

  it("drops everything when the allowlist is empty", () => {
    expect(unlistedRepos(["dotfiles"], [])).toEqual(["dotfiles"]);
  });
});
