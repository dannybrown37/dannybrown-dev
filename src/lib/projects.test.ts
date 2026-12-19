import { describe, expect, it } from "vitest";
import {
  featuredProjects,
  groupProjects,
  type Project,
  projects,
} from "./projects";

const stub = (name: string, featured?: boolean): Project => ({
  name,
  description: name,
  url: `https://example.com/${name}`,
  tech: [],
  ...(featured ? { featured } : {}),
});

describe("featuredProjects", () => {
  it("keeps only the featured ones, in source order", () => {
    const all = [stub("a", true), stub("b"), stub("c", true)];
    expect(featuredProjects(all).map((project) => project.name)).toEqual([
      "a",
      "c",
    ]);
  });

  it("returns nothing when none are featured", () => {
    expect(featuredProjects([stub("a"), stub("b")])).toEqual([]);
  });
});

describe("groupProjects", () => {
  it("leads with the first project, then splits live sites from tools", () => {
    const live = (name: string): Project => ({ ...stub(name), live: true });
    const { flagship, groups } = groupProjects([
      live("a"),
      stub("b"),
      live("c"),
      stub("d"),
    ]);
    expect(flagship.name).toBe("a");
    expect(
      groups.map(({ title, projects }) => [title, projects.map((p) => p.name)]),
    ).toEqual([
      ["Live sites", ["c"]],
      ["Tools & packages", ["b", "d"]],
    ]);
  });

  it("shows every project exactly once", () => {
    const { flagship, groups } = groupProjects();
    const shown = [flagship, ...groups.flatMap((group) => group.projects)];
    expect(shown).toHaveLength(projects.length);
    expect(new Set(shown)).toEqual(new Set(projects));
  });
});

describe("projects data", () => {
  // The home page shows the featured set and links out to the rest, so a
  // fourth flag silently makes that section taller than a phone screen again.
  it("features exactly three", () => {
    expect(featuredProjects()).toHaveLength(3);
  });

  it.each(projects)(
    "$name has a unique name and an https url",
    ({ name, url }) => {
      expect(projects.filter((project) => project.name === name)).toHaveLength(
        1,
      );
      expect(url).toMatch(/^https:\/\//);
    },
  );
});
