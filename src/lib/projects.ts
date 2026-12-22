export interface Project {
  name: string;
  description: string;
  url: string;
  tech: string[];
  /** Links to a running site rather than to source. */
  live?: boolean;
  /** Only for projects installable from a public index — not `git+https://…` fallbacks. */
  install?: string;
  /** SPDX id of the repo's LICENSE file. Omit when the repo has none. */
  license?: string;
  /** Shown on the home page. The rest live on /projects. */
  featured?: boolean;
  /** One-line stand-in for `description` where the card has to fit a phone screen. */
  blurb?: string;
}

export const projects: Project[] = [
  {
    name: "Tarn",
    description:
      "A local-first notes app and GTD system in one. Plain Markdown files in a folder you own, a SQLite index beside them, and the best-loved features of Tana, Heptabase, Obsidian, Notion, and Airtable, each labelled with its source. Self-hosted, with Gmail, Apple Health, Plaid, and habit-tracking integrations.",
    url: "https://tarn.dannybrown.dev/#/today",
    blurb:
      "Local-first notes + GTD: the best of Tana, Obsidian, Notion, and Airtable, no subscription.",
    tech: [
      "React",
      "Node",
      "SQLite",
      "Oracle Cloud",
      "Cloudflare",
      "TypeScript",
    ],
    live: true,
    featured: true,
  },
  {
    name: "hamilhamilhamil",
    description:
      "CamelCamelCamel for Broadway: daily price and discount history from the TKTS board. Python scraper on a GitHub Actions cron, Next.js frontend on Vercel, Postgres in between.",
    url: "https://hamilhamilhamil.com",
    blurb:
      "CamelCamelCamel for Broadway: daily price and discount history from the TKTS board.",
    tech: ["TypeScript", "Next.js", "PostgreSQL", "GitHub Actions", "Python"],
    live: true,
    featured: true,
  },
  {
    name: "deluge.quest",
    description:
      "Browser-based tools for the Synthstrom Deluge music workstation. Manage SD cards, analyze songs, preview tracks, build kits, generate patches, convert scores. All client-side, no upload, no server.",
    url: "https://deluge.quest",
    blurb:
      "Browser-based tools for the Synthstrom Deluge. All client-side, no server.",
    tech: ["Astro", "Svelte", "Pyodide", "Web Audio", "Python"],
    live: true,
    license: "GPL-3.0",
    featured: true,
  },
  {
    name: "Music Shader",
    description:
      "A browser music visualizer that hears kicks, snares, and hi-hats separately, follows timbre, melody, key, and section changes, and drives GLSL scenes with all of it. Drop in a song, then export frame-exact MP4s.",
    url: "https://shader.dannybrown.dev",
    blurb:
      "Drop in a song; GLSL scenes react to its drums, melody, and timbre.",
    tech: ["WebGL2", "GLSL", "Web Audio", "Vite", "TypeScript"],
    live: true,
    license: "MIT",
  },
  {
    name: "cube-vision",
    description:
      "My first OCR app: scan a Magic: The Gathering cube from a phone camera by card name or set code + collector number, match each card to its Scryfall printing, and browse it as a priced gallery sorted by section, with proxies and foils tracked separately.",
    url: "https://www.dannybrown.dev/blog/2026-11-04-replacing-paid-tools-and-learning-new-skills-an-insanely-productive-month#my-first-ocr-app",
    blurb: "Phone-camera OCR that catalogs an MTG cube via Scryfall.",
    tech: ["Tesseract.js", "React", "Node", "Scryfall API", "TypeScript"],
  },
  {
    name: "Master Kit",
    description:
      "A keyboard-first browser app for learning audio mastering on your own finished songs. Live spectrum, draggable EQ, multiband compression, auto-master with explanations, ear-training drills, and on-screen explainers for every control.",
    url: "https://master.dannybrown.dev",
    blurb: "Learn to master your own songs, keyboard-first, with explainers.",
    tech: ["Web Audio", "Vite", "TypeScript"],
    live: true,
    license: "MIT",
  },
  {
    name: "git-a-grip",
    description:
      "A curated collection of pre-commit hooks plus a CLI for global pre-commit management.",
    url: "https://github.com/dannybrown37/git-a-grip",
    tech: ["Pre-Commit", "Commitizen", "Ruff", "ESLint", "Bash", "Python"],
    blurb:
      "A curated collection of pre-commit hooks plus a CLI for global pre-commit management.",
    install:
      "# .pre-commit-config.yaml:\nrepos:\n  - repo: https://github.com/dannybrown37/git-a-grip\n    rev: v0.y.z\n    hooks:\n      - id: choose-your-hooks\n\n# For pre-commit tooling:\nuv tool install git-a-grip",
    license: "MIT",
  },
  {
    name: "skill-tree",
    description:
      "A shared home for reusable Claude Code/Copilot skills, including the tooling behind each skill. Portable across repos and machines, packaged as a single installable plugin.",
    url: "https://github.com/dannybrown37/skill-tree",
    blurb: "Reusable agentic LLM skills, packaged as one installable plugin.",
    tech: ["Claude Code", "Copilot", "Bash", "Python"],
    install: `/plugin marketplace add dannybrown37/skill-tree\n/plugin install skill-tree@skill-tree\n`,
    license: "MIT",
  },
  {
    name: "gfunk",
    blurb: "Nuthin' but a G-Suite Thang",
    description:
      "Nuthin' but a G-Suite thang: TUI, CLI, and MCP tools for managing Google Workspace resources, with a '90s west-coast hiphop flavor.",
    url: "https://github.com/dannybrown37/gfunk",
    tech: ["Textual", "Python", "Google Workspace API", "MCP Server"],
    install: "uv tool install gfunk",
    license: "MIT",
  },
  {
    name: "ccgarden",
    description:
      "Grows a tree from your Claude Code session history: each item represents a statistic. The tree on my home page is one of them.",
    url: "https://github.com/dannybrown37/ccgarden",
    tech: ["SVG", "SMIL", "SQLite", "Claude Code", "Python"],
    install: "uv tool install ccgarden",
    license: "MIT",
  },
  {
    name: "MAAD GOAT Pizza Website",
    description:
      "Website for MAAD GOAT, a pop-up pizzeria & catering operation in the Florida panhandle area. CMS-managed menu and content, deployed to Cloudflare Workers.",
    url: "https://maadgoat.com",
    blurb:
      "Website for MAAD GOAT, a pop-up pizzeria & catering in Pensacola, FL.",
    tech: ["Astro", "Keystatic", "Cloudflare Workers", "TypeScript"],
    live: true,
  },
  {
    name: "idiom",
    description:
      "My UI library: plain HTML and CSS elements that read only theme tokens, with several themes to switch between. The site shows every element live with its code and a copy button.",
    url: "https://idiom.dannybrown.dev",
    blurb: "Plain HTML/CSS elements driven by theme tokens, with live themes.",
    tech: ["Astro", "CSS", "HTML", "Vitest", "TypeScript"],
    live: true,
    license: "MIT",
  },
  {
    name: "The Letter Station",
    description:
      "A phone-first learning game: stores, states, letters, snacks, restaurants, and videos. Plain HTML and JS, no build, no dependencies, installable to the home screen.",
    url: "https://dannybrown37.github.io/the-letter-station/",
    blurb: "Phone-first learning game in plain HTML/JS.",
    tech: ["HTML", "CSS", "JavaScript", "PWA", "GitHub Pages"],
    live: true,
    license: "MIT",
  },
  {
    name: "dotfiles",
    description:
      "Shell config and global dev tooling. And also the sandbox where most of my projects start.",
    url: "https://github.com/dannybrown37/dotfiles",
    tech: [
      "Bash",
      "Neovim",
      "TMUX",
      "WSL",
      "AutoHotKey",
      "Pre-Commit",
      "Python",
    ],
  },
  {
    name: "dannybrown.dev",
    description: "This site.",
    url: "https://www.dannybrown.dev",
    tech: ["Astro", "Tailwind", "TypeScript"],
    live: true,
    license: "MIT",
  },
  {
    name: "gtd",
    description:
      "A TUI, CLI, API, and self-hosted PWA for personal productivity built around Getting Things Done. Capture to an inbox, triage into projects with contexts and next actions, auto-reschedule recurring items, and run reviews grouped by Area of Focus. Archived: superseded by Tarn.",
    url: "https://github.com/dannybrown37/gtd",
    tech: [
      "Textual",
      "Vanilla JS",
      "Flask",
      "Tailscale",
      "Oracle Cloud",
      "Python",
    ],
    blurb:
      "Getting Things Done as a TUI, CLI, API, and self-hosted PWA: capture, triage, review.",
    install: "uv tool install gtd-tui",
    license: "MIT",
  },
];

export function featuredProjects(all: Project[] = projects): Project[] {
  return all.filter((project) => project.featured);
}

export interface ProjectGroup {
  title: string;
  projects: Project[];
}

export function groupProjects(all: Project[] = projects): {
  flagship: Project;
  groups: ProjectGroup[];
} {
  const [flagship, ...rest] = all;
  return {
    flagship,
    groups: [
      { title: "Live sites", projects: rest.filter(({ live }) => live) },
      { title: "Tools & packages", projects: rest.filter(({ live }) => !live) },
    ],
  };
}
