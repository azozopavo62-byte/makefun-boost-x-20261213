// Boost X posts entry validator.
// Reads POSTS.json next to this file, validates that it contains 1-4
// x.com status URLs from a single account, and prints them in order.
// Node.js standard library only; no network access; deterministic output.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// In the grader, the repository is mounted at /bot and results go to
// /output; locally MAKEFUN_BOT_DIR / MAKEFUN_OUTPUT_DIR stand in for them.
const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? here;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data: unknown = JSON.parse(raw);

if (typeof data !== "object" || data === null || !("posts" in data)) {
  throw new Error("POSTS.json must be an object with a posts array");
}

const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("posts must be an array of 1 to 4 URLs");
}

const pattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
const ids = new Set<string>();

for (const post of posts) {
  if (typeof post !== "string") {
    throw new Error("each post must be a string URL");
  }
  const match = pattern.exec(post);
  if (match === null) {
    throw new Error(`invalid post URL: ${post}`);
  }
  handles.add(match[2].toLowerCase());
  ids.add(match[3]);
}

if (handles.size !== 1) {
  throw new Error("all posts must belong to the same account");
}
if (ids.size !== posts.length) {
  throw new Error("post URLs must be distinct");
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(join(botDir, "POSTS.json"), join(outputDir, "POSTS.json"));

console.log(`account: @${[...handles][0]}`);
console.log(`posts: ${posts.length}`);
for (const post of posts) {
  console.log(post);
}
console.log("ok");
