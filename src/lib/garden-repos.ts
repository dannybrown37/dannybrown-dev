const BED_TITLE = /<g class="bed"[^>]*><title>([^\n<]*)/g;

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&#39;": "'",
};

function unescapeXml(text: string): string {
  return text.replace(/&(?:amp|lt|gt|quot|apos|#39);/g, (e) => ENTITIES[e]);
}

/** Repo names that the garden plot draws as beds, in render order. */
export function bedRepos(svg: string): string[] {
  return [...svg.matchAll(BED_TITLE)].map((m) => unescapeXml(m[1]));
}

/** Repos not on the public allowlist; exact match, so anything unconfirmed is hidden. */
export function unlistedRepos(
  repos: string[],
  publicRepos: string[],
): string[] {
  const allowed = new Set(publicRepos);
  return [...new Set(repos.filter((repo) => !allowed.has(repo)))];
}
