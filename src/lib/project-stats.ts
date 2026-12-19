import { z } from "astro/zod";

const STATS_URL =
  "https://raw.githubusercontent.com/dannybrown37/dannybrown37/main/data.json";
const COVERAGE_BAR = 85;
const LIGHTHOUSE_BAR = 95;

const count = z.number().int().nonnegative().nullable().default(null);
const score = z.number().min(0).max(100);

const projectSchema = z.object({
  title: z.string(),
  url: z.string().regex(/^https:\/\//),
  private: z.boolean().default(false),
  tests: count,
  e2e: count,
  coverage: score.nullable().default(null),
  ci: z.boolean().nullable().default(null),
  release: z.string().nullable().default(null),
  plugin: z
    .object({ skills: count, eval_cases: count })
    .nullable()
    .default(null),
  quality: z
    .object({ strict: z.boolean().nullable(), deps: count })
    .nullable()
    .default(null),
  lighthouse: z
    .object({ performance: score, accessibility: score, best_practices: score })
    .nullable()
    .default(null),
});

const profileSchema = z.object({
  built: z.iso.date(),
  projects: z.array(projectSchema),
});

export type ProjectStats = z.infer<typeof projectSchema>;
export type ProfileStats = z.infer<typeof profileSchema>;
export type Lighthouse = NonNullable<ProjectStats["lighthouse"]>;

export interface Fact {
  value: string;
  label: string;
}

export function parseProfileStats(raw: unknown): ProfileStats {
  return profileSchema.parse(raw);
}

/**
 * Null when the stats can't be read: a GitHub hiccup must not block publishing a blog post.
 * The weekly rebuild exists only to refresh them, so there it throws and the live page stays.
 */
export async function loadProfileStats(
  fetcher: (url: string, init?: RequestInit) => Promise<Response> = fetch,
): Promise<ProfileStats | null> {
  try {
    const response = await fetcher(STATS_URL, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return parseProfileStats(await response.json());
  } catch (error) {
    if (process.env.GITHUB_EVENT_NAME === "schedule") throw error;
    console.warn(`project stats: skipped (${error})`);
    return null;
  }
}

export function statsFor(
  name: string,
  profile: ProfileStats | null,
): ProjectStats | undefined {
  return profile?.projects.find(
    ({ title }) => title.toLowerCase() === name.toLowerCase(),
  );
}

const format = (value: number): string => value.toLocaleString("en-US");

export function projectFacts(stats: ProjectStats, live: boolean): Fact[] {
  const { release, plugin, tests } = stats;
  const facts: Fact[] = [];
  if (!live && release) facts.push({ value: release, label: "latest release" });
  if (plugin?.skills)
    facts.push({ value: format(plugin.skills), label: "skills" });
  if (plugin?.eval_cases)
    facts.push({ value: format(plugin.eval_cases), label: "eval cases" });
  if (tests) facts.push({ value: format(tests), label: "tests" });
  return facts;
}

const clearsCoverage = ({ coverage }: ProjectStats): boolean =>
  (coverage ?? 0) >= COVERAGE_BAR;

export function qualityNotes(stats: ProjectStats): string[] {
  const { ci, quality, coverage } = stats;
  const deps = quality?.deps ?? null;
  return [
    ci && "CI passing",
    quality?.strict && "strict types",
    clearsCoverage(stats) && `${Math.floor(coverage ?? 0)}% coverage`,
    deps !== null && `${deps} ${deps === 1 ? "dep" : "deps"}`,
  ].filter((note): note is string => Boolean(note));
}

export function sourceUrl(stats: ProjectStats): string | undefined {
  const isPublicRepo =
    !stats.private && stats.url.startsWith("https://github.com/");
  return isPublicRepo ? stats.url : undefined;
}

/** Lighthouse's own bands. */
export function scoreBand(score: number): "good" | "average" | "poor" {
  if (score >= 90) return "good";
  return score >= 50 ? "average" : "poor";
}

export function headlineFacts(all: ProjectStats[]): Fact[] {
  const tests = all.reduce(
    (sum, project) => sum + (project.tests ?? 0) + (project.e2e ?? 0),
    0,
  );
  const scored = all.flatMap(({ lighthouse }) => lighthouse ?? []);
  const top = scored.filter((scores) =>
    Object.values(scores).every((value) => value >= LIGHTHOUSE_BAR),
  );
  const covered = all.filter(clearsCoverage);
  return [
    { value: format(tests), label: "automated tests" },
    {
      value: `${top.length} of ${scored.length}`,
      label: `live sites at ${LIGHTHOUSE_BAR}+ on all Lighthouse scores`,
    },
    {
      value: `${covered.length} of ${all.length}`,
      label: `projects at ${COVERAGE_BAR}%+ test coverage`,
    },
  ];
}
