import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  headlineFacts,
  loadProfileStats,
  type ProjectStats,
  parseProfileStats,
  projectFacts,
  qualityNotes,
  scoreBand,
  sourceUrl,
  statsFor,
} from "./project-stats";

const stats = (overrides: Partial<ProjectStats> = {}): ProjectStats => ({
  title: "deluge.quest",
  url: "https://github.com/dannybrown37/deluge-quest",
  private: false,
  tests: 1319,
  e2e: null,
  coverage: 96.2,
  ci: true,
  release: "v0.3.1",
  plugin: null,
  quality: { strict: true, deps: 8 },
  lighthouse: { performance: 100, accessibility: 96, best_practices: 100 },
  ...overrides,
});

const respond = (body: unknown, status = 200) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status }));

describe("parseProfileStats", () => {
  it("drops fields the site does not use", () => {
    const parsed = parseProfileStats({
      built: "2026-12-19",
      projects: [{ ...stats(), languages: { Python: 1 } }],
    });
    expect(parsed).toEqual({ built: "2026-12-19", projects: [stats()] });
  });

  it("accepts a project with only a title and url", () => {
    const { projects } = parseProfileStats({
      built: "2026-12-19",
      projects: [{ title: "x", url: "https://example.com" }],
    });
    expect(projects[0]).toMatchObject({ tests: null, lighthouse: null });
  });

  it.each([
    ["no projects", { built: "2026-12-19" }],
    ["bad date", { built: "soon", projects: [] }],
    [
      "script url",
      {
        built: "2026-12-19",
        projects: [{ title: "x", url: "javascript:alert(1)" }],
      },
    ],
    [
      "score over 100",
      {
        built: "2026-12-19",
        projects: [
          stats({
            lighthouse: {
              performance: 101,
              accessibility: 1,
              best_practices: 1,
            },
          }),
        ],
      },
    ],
  ])("rejects %s", (_, raw) => {
    expect(() => parseProfileStats(raw)).toThrow();
  });
});

describe("loadProfileStats", () => {
  // The weekly CI run sets this to "schedule" for the whole suite, where loadProfileStats throws instead.
  beforeEach(() => vi.stubEnv("GITHUB_EVENT_NAME", "push"));
  afterEach(() => vi.unstubAllEnvs());

  it("returns the parsed stats", async () => {
    const body = { built: "2026-12-19", projects: [stats()] };
    expect(await loadProfileStats(respond(body))).toEqual(body);
  });

  it.each([
    ["an error status", respond({}, 500)],
    ["a malformed body", respond({ nope: true })],
    [
      "a network failure",
      vi.fn(async () => {
        throw new Error("offline");
      }),
    ],
  ])("warns and returns null on %s", async (_, fetcher) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await loadProfileStats(fetcher)).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });
});

describe("loadProfileStats on the weekly refresh", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("throws, so a failed download can't replace the live page", async () => {
    vi.stubEnv("GITHUB_EVENT_NAME", "schedule");
    await expect(loadProfileStats(respond({}, 500))).rejects.toThrow(
      "HTTP 500",
    );
  });
});

describe("statsFor", () => {
  const profile = {
    built: "2026-12-19",
    projects: [stats(), stats({ title: "tarn" })],
  };

  it.each([
    ["Tarn", "tarn"],
    ["deluge.quest", "deluge.quest"],
  ])("matches %s whatever its case", (name, title) => {
    expect(statsFor(name, profile)?.title).toBe(title);
  });

  it("is undefined for an unknown project or missing stats", () => {
    expect(statsFor("cube-vision", profile)).toBeUndefined();
    expect(statsFor("Tarn", null)).toBeUndefined();
  });
});

describe("projectFacts", () => {
  it.each([
    ["a live site: tests only", stats(), true, [["1,319", "tests"]]],
    [
      "a tool: release, then tests",
      stats({ lighthouse: null }),
      false,
      [
        ["v0.3.1", "latest release"],
        ["1,319", "tests"],
      ],
    ],
    [
      "a plugin: skills and eval cases too",
      stats({
        lighthouse: null,
        release: null,
        plugin: { skills: 36, eval_cases: 90 },
      }),
      false,
      [
        ["36", "skills"],
        ["90", "eval cases"],
        ["1,319", "tests"],
      ],
    ],
    ["nothing known", stats({ tests: null }), true, []],
  ])("%s", (_, project, live, expected) => {
    expect(
      projectFacts(project, live).map(({ value, label }) => [value, label]),
    ).toEqual(expected);
  });
});

describe("qualityNotes", () => {
  it.each([
    [stats(), ["CI passing", "strict types", "96% coverage", "8 deps"]],
    [stats({ coverage: 84.9 }), ["CI passing", "strict types", "8 deps"]],
    [
      stats({ ci: false, quality: { strict: false, deps: 1 } }),
      ["96% coverage", "1 dep"],
    ],
    [stats({ ci: null, coverage: null, quality: null }), []],
  ])("case %#", (project, expected) => {
    expect(qualityNotes(project)).toEqual(expected);
  });
});

describe("sourceUrl", () => {
  it.each([
    ["public repo", stats(), "https://github.com/dannybrown37/deluge-quest"],
    ["private repo", stats({ private: true }), undefined],
    ["not GitHub", stats({ url: "https://deluge.quest" }), undefined],
  ])("%s", (_, project, expected) => {
    expect(sourceUrl(project)).toBe(expected);
  });
});

describe("scoreBand", () => {
  it.each([
    [100, "good"],
    [90, "good"],
    [89, "average"],
    [50, "average"],
    [49, "poor"],
  ] as const)("%i is %s", (score, band) => {
    expect(scoreBand(score)).toBe(band);
  });
});

describe("headlineFacts", () => {
  it("totals tests and counts what clears each bar", () => {
    const facts = headlineFacts([
      stats({ e2e: 81 }),
      stats({
        tests: 100,
        coverage: 50,
        lighthouse: {
          performance: 94,
          accessibility: 100,
          best_practices: 100,
        },
      }),
      stats({ tests: null, lighthouse: null }),
    ]);
    expect(facts.map(({ value }) => value)).toEqual([
      "1,500",
      "1 of 2",
      "2 of 3",
    ]);
  });
});
