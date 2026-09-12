#!/usr/bin/env node
// Structural checks for this skill: frontmatter, line budgets, one-level-deep links that resolve,
// a Contents list on long references, no provider names, no leftover placeholders. Run after every edit.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];
const lines = (p) => readFileSync(p, "utf8").split("\n");

// frontmatter
const skill = readFileSync(join(root, "SKILL.md"), "utf8");
const fm = skill.match(/^---\n([\s\S]*?)\n---\n/);
if (!fm) problems.push("SKILL.md: missing frontmatter");
else {
  const name = fm[1].match(/^name:\s*(.+)$/m)?.[1]?.trim();
  const desc = fm[1].match(/^description:\s*(.+)$/m)?.[1]?.trim();
  if (!name || !/^[a-z0-9-]{1,64}$/.test(name)) problems.push(`SKILL.md: invalid name "${name}"`);
  if (!desc) problems.push("SKILL.md: missing description");
  else if (desc.length > 1024) problems.push(`SKILL.md: description ${desc.length} chars (max 1024)`);
  else if (/\b(I|you) can\b/i.test(desc)) problems.push("SKILL.md: description must be third person");
  if (/<[a-z]+>/i.test(fm[1])) problems.push("SKILL.md: XML tags in frontmatter");
}

// budgets
const skillLines = lines(join(root, "SKILL.md")).length;
if (skillLines > 200) problems.push(`SKILL.md: ${skillLines} lines (budget 200)`);
const refDir = join(root, "references");
for (const f of readdirSync(refDir).filter((f) => f.endsWith(".md"))) {
  const p = join(refDir, f),
    n = lines(p).length,
    text = readFileSync(p, "utf8");
  if (n > 250) problems.push(`references/${f}: ${n} lines (budget 250)`);
  if (n > 100 && !/^## Contents/m.test(text)) problems.push(`references/${f}: long file without a Contents list`);
  if (!skill.includes(`references/${f}`))
    problems.push(`references/${f}: not linked from SKILL.md (references must be one level deep)`);
}

// links resolve (markdown links to local paths in SKILL.md and references)
const mdFiles = [
  join(root, "SKILL.md"),
  ...readdirSync(refDir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => join(refDir, f)),
];
for (const file of mdFiles) {
  const text = readFileSync(file, "utf8");
  for (const m of text.matchAll(/\]\((?!https?:|#)([^)]+)\)/g)) {
    const target = resolve(dirname(file), m[1]);
    if (!existsSync(target)) problems.push(`${file.replace(root + "/", "")}: broken link ${m[1]}`);
  }
  for (const m of text.matchAll(/`(assets|scripts|evals)\/[^`\s]+`/g)) {
    if (m[0].includes("*")) continue; // glob mentions such as scripts/check-*.mjs
    const target = join(root, m[0].slice(1, -1).split(/[ [:]/)[0]);
    if (!existsSync(target)) problems.push(`${file.replace(root + "/", "")}: missing path ${m[0]}`);
  }
  if (
    /\b(Claude|Codex|GPT|Sonnet|Opus|Anthropic|OpenAI)\b/.test(text) &&
    !/skill-creator|platform\.claude\.com|CLAUDE\.md|\.claude\/|\.codex\//.test(text)
  ) {
    problems.push(`${file.replace(root + "/", "")}: provider name found; keep the skill provider-neutral`);
  }
  if (/\bTODO\b|\bTBD\b|lorem ipsum|placeholder for/i.test(text))
    problems.push(`${file.replace(root + "/", "")}: leftover placeholder`);
}

// scripts and assets present and syntactically valid
for (const s of ["check-package.mjs", "check-editor-contract.mjs", "check-async-style.mjs", "validate-skill.mjs"]) {
  if (!existsSync(join(root, "scripts", s))) problems.push(`scripts/${s} missing`);
}
for (const a of [
  "assets/node/package.json",
  "assets/test/helpers/node-red.js",
  "assets/repo/AGENTS.md",
  "evals/scenarios.md",
  "references/lessons-log.md",
]) {
  if (!existsSync(join(root, a))) problems.push(`${a} missing`);
}
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
for (const f of walk(join(root, "assets")).filter((f) => /\.(json)$/.test(f))) {
  try {
    JSON.parse(readFileSync(f, "utf8"));
  } catch (e) {
    problems.push(`${f.replace(root + "/", "")}: invalid JSON (${e.message})`);
  }
}

if (problems.length) {
  console.log(problems.map((p) => `FAIL ${p}`).join("\n"));
  process.exit(1);
}
console.log(
  `OK: SKILL.md ${skillLines} lines, ${readdirSync(refDir).length} references, links resolve, budgets respected`,
);
