// CRM team customization: every artifact path a skill names sits under `.crm/`.
// Flags a path that went back to the repo root, so run it after editing a skill
// and after merging upstream:
//   node scripts/check-crm-paths.mjs
// Node built-ins only, so it runs without `npm install`.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const buckets = ["engineering", "productivity", "in-progress"];
const skipped = [
  // `teach` names files in its own workspace, wherever /teach ran.
  "skills/productivity/teach",
  // An example brief whose subject is the knowledge base, not a path to follow.
  "skills/engineering/triage/AGENT-BRIEF.md",
];

// A per-context `src/<context>/docs/adr/` stays beside its code, so only a
// bare `docs/adr` is an error.
const tokens = [
  ["docs/adr", /(?<!\.crm\/)(?<!\/)docs\/adr/g],
  ["docs/agents", /(?<!\.crm\/)docs\/agents/g],
  [".scratch/", /(?<!\.crm\/)\.scratch\//g],
  [".out-of-scope/", /(?<!\.crm\/)\.out-of-scope\//g],
];
// A line that only names the glossary is fine. One that reads, creates or
// places it must say where.
const glossary = /GLOSSARY(-MAP)?\.md/;
const locates = /\b(create|read|scan|exists|live|lives|root|from)\b/i;

function unprefixed(line) {
  // A tree diagram splits one path across rows; read those by eye.
  if (/^\s*[│├└]/.test(line)) return [];
  const found = tokens.filter(([, re]) => re.test(line)).map(([name]) => name);
  if (glossary.test(line) && locates.test(line) && !line.includes(".crm/")) {
    found.push("GLOSSARY.md");
  }
  return found;
}

// Self-check: the guard must flag a bare root path and pass a relocated one.
for (const [line, flagged] of [
  ["ADRs live in `docs/adr/`", true],
  ["ADRs live in `.crm/docs/adr/`", false],
  ["also check `src/<context>/docs/adr/`", false],
  ["issues under `.scratch/<feature>/`", true],
  ["issues under `.crm/.scratch/<feature>/`", false],
  ["One `GLOSSARY.md` at the repo root", true],
  ["If no `GLOSSARY.md` exists, create one", true],
  ["update `GLOSSARY.md` right there", false],
  ["│   └── docs/adr/", false],
]) {
  if (Boolean(unprefixed(line).length) !== flagged) {
    console.error(`self-check failed on: ${line}`);
    process.exit(1);
  }
}

function* files(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else yield path;
  }
}

const failures = [];
let scanned = 0;
for (const bucket of buckets) {
  for (const file of files(join(root, "skills", bucket))) {
    const where = relative(root, file).split(sep).join("/");
    if (skipped.some((path) => where === path || where.startsWith(`${path}/`)))
      continue;
    scanned += 1;
    readFileSync(file, "utf8")
      .split("\n")
      .forEach((line, index) => {
        for (const token of unprefixed(line)) {
          failures.push(
            `${where}:${index + 1}: \`${token}\` is not under .crm/: ${line.trim()}`,
          );
        }
      });
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  console.error(
    `\n${failures.length} artifact path(s) outside .crm/. Prefix each with \`.crm/\`.`,
  );
  process.exit(1);
}
console.log(`All artifact paths sit under .crm/ (${scanned} files scanned).`);
