#!/usr/bin/env node
// Structural checks for this skill. Run after every edit. The supported subset is small and explicit.
// - Frontmatter: literal pattern checks only. A name pattern, a description of at most 1024 chars,
//   the phrases "I can" and "you can", and XML-like tags. It does not parse YAML or judge grammar.
// - Budgets: SKILL.md under 200 physical lines, each reference under 250.
// - Markdown links: one regex, after the script removes fenced blocks (``` and ~~~, up to 3 spaces of indent) and inline code spans.
//   Each local link must resolve to a regular file, and a #fragment must match a heading of that file.
//   SKILL.md must link to every reference.
// - agents/openai.yaml: the script checks only for "interface:", an indented "display_name:" line,
//   and an indented "short_description:" line. It strips one pair of quotes around the value of
//   short_description and requires 25 to 64 characters.
// - Text: literal pattern checks for provider names and leftover placeholders. A file that holds an
//   allowlisted path (for example ".claude/") skips the provider check.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const refDir = join(root, "references");
const problems = [];
const rel = (p) => p.replace(root + "/", "");
const read = (p) => readFileSync(p, "utf8");
const physicalLines = (t) => t.split("\n").length - (t.endsWith("\n") ? 1 : 0);
const stripFences = (t) => t.replace(/^ {0,3}(```|~~~)[^\n]*\n[\s\S]*?^ {0,3}\1[ \t]*$/gm, "");
const stripCode = (t) => stripFences(t).replace(/`[^`\n]*`/g, "");
const slug = (h) => h.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/ /g, "-");
const anchors = (file) =>
  new Set([...stripFences(read(file)).matchAll(/^#{1,6}\s+(.+?)\s*$/gm)].map((m) => slug(m[1].replace(/`/g, ""))));
const linksOf = (t) => [...stripCode(t).matchAll(/(?<!!)\[[^\]]*\]\(\s*<?([^)\s>]+)>?[^)]*\)/g)].map((m) => m[1]);

// frontmatter
const skillPath = join(root, "SKILL.md");
const skill = read(skillPath);
const fm = skill.match(/^---\n([\s\S]*?)\n---\n/);
if (!fm) problems.push("SKILL.md has no frontmatter");
else {
  const name = fm[1].match(/^name:\s*(.+)$/m)?.[1]?.trim();
  const desc = fm[1].match(/^description:\s*(.+)$/m)?.[1]?.trim();
  if (!name || !/^[a-z0-9-]{1,64}$/.test(name)) problems.push(`SKILL.md has an invalid name "${name}"`);
  if (!desc) problems.push("SKILL.md has no description");
  else if (desc.length > 1024) problems.push(`SKILL.md description has ${desc.length} chars (max 1024)`);
  else if (/\b(I|you) can\b/i.test(desc)) problems.push("SKILL.md description must use the third person");
  if (/<\/?[a-z][a-z0-9-]*(\s[^>]*)?\/?>/i.test(fm[1])) problems.push("SKILL.md frontmatter contains XML tags");
}

// budgets and links
const skillLines = physicalLines(skill);
if (skillLines >= 200) problems.push(`SKILL.md has ${skillLines} lines (must be under 200)`);
const refs = readdirSync(refDir).filter((f) => f.endsWith(".md"));
const skillLinks = linksOf(skill);
for (const f of refs) {
  const text = read(join(refDir, f));
  const n = physicalLines(text);
  if (n >= 250) problems.push(`references/${f} has ${n} lines (must be under 250)`);
  if (n > 100 && !/^## Contents/m.test(text)) problems.push(`references/${f} is long and has no Contents list`);
  if (!skillLinks.some((l) => l.split("#")[0] === `references/${f}`))
    problems.push(`SKILL.md does not link to references/${f}`);
}
for (const file of [skillPath, ...refs.map((f) => join(refDir, f))]) {
  const text = read(file);
  for (const link of linksOf(text)) {
    if (/^(https?:|mailto:)/.test(link)) continue;
    const [path, frag] = link.split("#");
    const target = path ? resolve(dirname(file), path) : file;
    if (!existsSync(target) || !statSync(target).isFile()) problems.push(`${rel(file)} has a broken link ${link}`);
    else if (frag && target.endsWith(".md") && !anchors(target).has(frag))
      problems.push(`${rel(file)} links to a missing heading ${link}`);
  }
  if (
    /\b(Claude|Codex|GPT|Sonnet|Opus|Anthropic|OpenAI)\b/.test(text) &&
    !/skill-creator|platform\.claude\.com|CLAUDE\.md|\.claude\/|\.codex\//.test(text)
  )
    problems.push(`${rel(file)} names a provider. Keep the skill provider-neutral`);
  if (/\bTODO\b|\bTBD\b|lorem ipsum|placeholder for/i.test(text))
    problems.push(`${rel(file)} has a leftover placeholder`);
}

// agents/openai.yaml
const yamlPath = join(root, "agents/openai.yaml");
if (!existsSync(yamlPath)) problems.push("agents/openai.yaml is missing");
else {
  const y = read(yamlPath);
  const field = (k) => y.match(new RegExp(`^[ \\t]+${k}:[ \\t]*(.*?)[ \\t]*$`, "m"))?.[1];
  if (!/^interface:[ \t]*$/m.test(y)) problems.push('agents/openai.yaml has no "interface:" line');
  if (!field("display_name")) problems.push("agents/openai.yaml has no display_name under interface");
  const sd = field("short_description")?.replace(/^(["'])(.*)\1$/, "$2");
  if (!sd) problems.push("agents/openai.yaml has no short_description under interface");
  else if (sd.length < 25 || sd.length > 64)
    problems.push(`agents/openai.yaml short_description has ${sd.length} chars (25 to 64)`);
}

for (const a of ["references/lessons-log.md", "scripts/validate-skill.mjs"])
  if (!existsSync(join(root, a))) problems.push(`${a} is missing`);

if (problems.length) {
  console.log(problems.map((p) => `FAIL ${p}`).join("\n"));
  process.exit(1);
}
console.log(`OK: SKILL.md ${skillLines} lines, ${refs.length} references, links resolve, budgets hold`);
