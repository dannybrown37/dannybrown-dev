import { EventEmitter } from "node:events";
import { basename, dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const disk = vi.hoisted(() => new Map<string, string>());
const spawn = vi.hoisted(() => vi.fn());
const question = vi.hoisted(() => vi.fn());
const close = vi.hoisted(() => vi.fn());
vi.mock("node:fs", async (original) => ({
  ...(await original<object>()),
  existsSync: (path: string) => disk.has(path),
  writeFileSync: (path: string, text: string) => disk.set(path, text),
}));
vi.mock("node:child_process", () => ({ spawn }));
vi.mock("node:readline/promises", () => ({
  createInterface: () => ({ question, close }),
}));

const BLOG = join(import.meta.dirname, "..", "src", "content", "blog");
const argv = process.argv;
let editor: EventEmitter;
let errors: string[];

class Exit extends Error {}

async function blog(...args: string[]): Promise<void> {
  process.argv = ["node", "new-post.mjs", ...args];
  vi.resetModules();
  await import("./new-post.mjs");
}

beforeEach(() => {
  disk.clear();
  errors = [];
  editor = new EventEmitter();
  spawn.mockReset().mockReturnValue(editor);
  question.mockReset();
  close.mockReset();
  vi.useFakeTimers({ now: new Date("2026-08-01T23:30:00Z"), toFake: ["Date"] });
  vi.stubEnv("VSCODE_IPC_HOOK_CLI", "");
  vi.stubEnv("VISUAL", "");
  vi.stubEnv("EDITOR", "nano");
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation((m) => errors.push(m));
  vi.spyOn(process, "exit").mockImplementation((code) => {
    throw new Exit(`exit ${code}`);
  });
});
afterEach(() => {
  process.argv = argv;
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("npm run blog", () => {
  it.each([
    [
      "words of a title",
      ["My", "First", "Post"],
      "2026-08-01-my-first-post.md",
    ],
    ["--slug", ["My Post", "--slug", "short"], "2026-08-01-short.md"],
  ])("creates the post from %s", async (_label, args, file) => {
    await blog("--no-open", ...args);
    const [[path, text]] = [...disk];
    expect([dirname(path), basename(path)]).toEqual([BLOG, file]);
    expect(text).toContain(
      `title: "${args.filter((a) => a !== "--slug" && a !== "short").join(" ")}"`,
    );
    expect(text).toContain("pubDate: 2026-08-01\n");
    expect(spawn).not.toHaveBeenCalled();
  });

  it("asks for a title when there is none", async () => {
    question.mockResolvedValue("  Asked For ");
    await blog("--no-open");
    expect([...disk.keys()].map((p) => basename(p))).toEqual([
      "2026-08-01-asked-for.md",
    ]);
    expect(close).toHaveBeenCalled();
  });

  it.each([
    ["no title", [], "A title is required."],
    ["a title with no letters", ["!!!"], "pass one explicitly with --slug"],
  ])("writes nothing for %s", async (_label, args, why) => {
    question.mockResolvedValue("");
    await expect(blog(...args)).rejects.toThrow("exit 1");
    expect(errors.join()).toContain(why);
    expect(disk.size).toBe(0);
  });

  it("never overwrites a post", async () => {
    const path = join(BLOG, "2026-08-01-taken.md");
    disk.set(path, "my words");
    await expect(blog("Taken")).rejects.toThrow("exit 1");
    expect(errors.join()).toContain("already exists");
    expect(disk.get(path)).toBe("my words");
  });

  it.each([
    ["VS Code inside its terminal", { VSCODE_IPC_HOOK_CLI: "/sock" }, "code"],
    ["$VISUAL before $EDITOR", { VISUAL: "emacs" }, "emacs"],
    ["$EDITOR", {}, "nano"],
    ["vi when nothing is set", { EDITOR: "" }, "vi"],
  ])("opens the post in %s", async (_label, env, command) => {
    for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
    await blog("Open Me");
    expect(spawn).toHaveBeenCalledWith(command, [...disk.keys()], {
      stdio: "inherit",
    });
  });

  it("says where the post is when the editor won't start", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await blog("Open Me");
    editor.emit("error", new Error("ENOENT"));
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining([...disk.keys()][0]),
    );
  });
});
