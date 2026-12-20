import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const disk = vi.hoisted(() => new Map<string, { text: string; mtime: Date }>());
const execFileSync = vi.hoisted(() => vi.fn());
vi.mock("node:os", () => ({ homedir: () => "/home/someone" }));
vi.mock("node:fs", async (original) => ({
  ...(await original<object>()),
  existsSync: (path: string) => disk.has(path),
  statSync: (path: string) => disk.get(path),
  readFileSync: (path: string) => disk.get(path)?.text,
  writeFileSync: (path: string, text: string) =>
    disk.set(path, { text, mtime: new Date() }),
}));
vi.mock("node:child_process", () => ({ execFileSync }));

const SOURCE = "/home/someone/.claude/ccgarden-plot.svg";
const TARGET = join(import.meta.dirname, "..", "public", "ccgarden-plot.svg");
const FRESH = '<svg><path d="M1.23456 2"/></svg>';
const argv = process.argv;
const ran = (): string[] => execFileSync.mock.calls.map(([command]) => command);

async function sync(...args: string[]): Promise<void> {
  process.argv = ["node", "sync-ccgarden.mjs", ...args];
  vi.resetModules();
  await import("./sync-ccgarden.mjs");
}

beforeEach(() => {
  disk.clear();
  vi.useFakeTimers({ now: new Date(2026, 7, 2, 12), toFake: ["Date"] });
  execFileSync.mockReset().mockImplementation((command: string) => {
    if (command === "ccgarden")
      disk.set(SOURCE, { text: FRESH, mtime: new Date() });
  });
  vi.spyOn(console, "log").mockImplementation(() => {});
});
afterEach(() => {
  process.argv = argv;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("sync-ccgarden", () => {
  const garden = (mtime: Date): void =>
    void disk.set(TARGET, { text: "old", mtime });

  it.each([
    ["there is no garden yet", (): void => {}, []],
    ["it is from yesterday", (): void => garden(new Date(2026, 7, 1, 23)), []],
    ["forced", (): void => garden(new Date(2026, 7, 2, 1)), ["--force"]],
  ])(
    "regrows, rounds and stages the garden when %s",
    async (_label, plant, args) => {
      plant();
      await sync(...args);
      expect(disk.get(TARGET)?.text).toMatch(
        /^<svg><path d="M1\.2\d? 2"\/><\/svg>$/,
      );
      expect(execFileSync).toHaveBeenLastCalledWith("git", ["add", TARGET]);
    },
  );

  it("grows at most once a day", async () => {
    garden(new Date(2026, 7, 2, 1));
    await sync();
    expect(ran()).toEqual([]);
    expect(disk.get(TARGET)?.text).toBe("old");
  });

  it("keeps the old garden, and doesn't block the commit, without ccgarden", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    garden(new Date(2026, 7, 1));
    execFileSync.mockImplementation(() => {
      throw new Error("ENOENT");
    });
    await sync();
    expect(ran()).toEqual(["ccgarden"]);
    expect(disk.get(TARGET)?.text).toBe("old");
    expect(warn).toHaveBeenCalledWith("ccgarden: skipped (ENOENT)");
  });
});
